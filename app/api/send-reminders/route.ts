import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// Create a Supabase client with service role key for admin access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get today's date at midnight for comparison
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayString = today.toISOString().split('T')[0]

    // First, reset reminder_sent_date for clients where it's not today
    // This allows reminders to be sent again if the follow-up date changes
    await supabase
      .from('clients')
      .update({ reminder_sent_date: null })
      .neq('reminder_sent_date', todayString)

    // Fetch all clients that haven't received a reminder today
    const { data: clients, error: fetchError } = await supabase
      .from('clients')
      .select('*')
      .is('reminder_sent_date', null)

    if (fetchError) {
      console.error('Error fetching clients:', fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    if (!clients || clients.length === 0) {
      return NextResponse.json({ message: 'No clients found', sent: 0 })
    }

    const remindersToSend: Array<{
      client: any
      userEmail: string
    }> = []

    // Check each client to see if follow-up date matches today
    for (const client of clients) {
      const lastContacted = new Date(client.last_contacted_date)
      const followUpDate = new Date(lastContacted)
      followUpDate.setDate(followUpDate.getDate() + client.follow_up_days)
      followUpDate.setHours(0, 0, 0, 0)

      const followUpDateString = followUpDate.toISOString().split('T')[0]

      // If today matches the follow-up date, add to reminders list
      if (followUpDateString === todayString) {
        // Get user email using admin API
        const { data: userData, error: userError } = await supabase.auth.admin.getUserById(client.user_id)
        
        if (userError) {
          console.error(`Error fetching user ${client.user_id}:`, userError)
          continue
        }
        
        if (userData?.user?.email) {
          remindersToSend.push({
            client,
            userEmail: userData.user.email,
          })
        }
      }
    }

    // Send emails for clients that need reminders
    let sentCount = 0
    const errors: string[] = []

    for (const { client, userEmail } of remindersToSend) {
      try {
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          to: userEmail,
          subject: `Follow-up reminder: ${client.client_name}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>Follow-up Reminder</h2>
              <p>It's time to follow up with <strong>${client.client_name}</strong>.</p>
              <p><strong>Client Email:</strong> ${client.client_email}</p>
              <p><strong>Last Contacted:</strong> ${new Date(client.last_contacted_date).toLocaleDateString()}</p>
              <p><strong>Follow-up Days:</strong> ${client.follow_up_days}</p>
            </div>
          `,
        })

        // Mark reminder as sent today to avoid duplicates
        await supabase
          .from('clients')
          .update({ reminder_sent_date: todayString })
          .eq('id', client.id)

        sentCount++
      } catch (error: any) {
        console.error(`Error sending email for client ${client.id}:`, error)
        errors.push(`Client ${client.client_name}: ${error.message}`)
      }
    }

    return NextResponse.json({
      message: 'Reminders processed',
      sent: sentCount,
      total: remindersToSend.length,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error: any) {
    console.error('Error in send-reminders route:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

