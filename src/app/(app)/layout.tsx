import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { NavBar } from './_components/NavBar'
import { SessionWarmup } from './_components/SessionWarmup'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen">
      <SessionWarmup />
      <NavBar />
      {children}
    </div>
  )
}
