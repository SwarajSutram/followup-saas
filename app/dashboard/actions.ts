'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addClient(formData: FormData) {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const clientName = formData.get('clientName') as string
  const clientEmail = formData.get('clientEmail') as string
  const lastContactedDate = formData.get('lastContactedDate') as string
  const followUpDays = parseInt(formData.get('followUpDays') as string)

  if (!clientName || !clientEmail || !lastContactedDate || !followUpDays) {
    return { error: 'All fields are required' }
  }

  const { error } = await supabase
    .from('clients')
    .insert({
      user_id: user.id,
      client_name: clientName,
      client_email: clientEmail,
      last_contacted_date: lastContactedDate,
      follow_up_days: followUpDays,
    })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function getClients() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { data: [], error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return { data: [], error: error.message }
  }

  return { data: data || [], error: null }
}

