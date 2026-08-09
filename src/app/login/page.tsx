'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { CrownIcon } from '@/components/CrownIcon'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#3b82c4] via-[#1c548a] to-[#0c2c4a] p-4">
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-sm space-y-5 rounded-2xl border border-[var(--gridline)] bg-[var(--background)] p-7 shadow-xl shadow-[var(--brand)]/5"
      >
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-soft)]">
            <CrownIcon className="h-6 w-6 text-[var(--gold)]" />
          </span>
          <h1 className="text-xl font-semibold tracking-tight">
            Reis<span className="text-[var(--brand)]">Águas</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)]">Controle de estoque e vendas</p>
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm text-[var(--text-secondary)]">Email</label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            suppressHydrationWarning
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[var(--baseline)] bg-[var(--background)] px-3 py-2 outline-none transition-colors focus:border-[var(--brand)]"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-sm text-[var(--text-secondary)]">Senha</label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            suppressHydrationWarning
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[var(--baseline)] bg-[var(--background)] px-3 py-2 outline-none transition-colors focus:border-[var(--brand)]"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--brand)] px-3 py-2.5 font-medium text-white transition-colors hover:bg-[var(--brand-hover)] disabled:opacity-50"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </main>
  )
}
