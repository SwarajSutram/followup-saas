import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-6 p-8">
        <h1 className="text-xl font-medium">Welcome</h1>
        <div className="flex flex-col gap-3">
          <a href="/login" className="w-full border border-black px-4 py-2 text-center text-sm">
            Login
          </a>
          <a href="/signup" className="w-full border border-black px-4 py-2 text-center text-sm">
            Sign up
          </a>
        </div>
      </div>
    </div>
  )
}
