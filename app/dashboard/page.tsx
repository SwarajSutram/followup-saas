import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from './logout-button'
import ClientForm from './client-form'
import { getClients } from './actions'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: clients } = await getClients()

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-medium">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-600">{user.email}</p>
          </div>
          <LogoutButton />
        </div>

        <ClientForm />

        <div>
          <h2 className="text-lg font-medium mb-4">Clients</h2>
          {clients.length === 0 ? (
            <p className="text-sm text-gray-600">No clients yet</p>
          ) : (
            <div className="space-y-3">
              {clients.map((client: any) => (
                <div key={client.id} className="border-b border-gray-200 pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{client.client_name}</p>
                      <p className="text-sm text-gray-600">{client.client_email}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Last contacted: {new Date(client.last_contacted_date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Follow-up in {client.follow_up_days} days
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

