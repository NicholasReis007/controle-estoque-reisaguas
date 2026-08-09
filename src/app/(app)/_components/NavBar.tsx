'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CrownIcon } from '@/components/CrownIcon'
import { LogoutButton } from './LogoutButton'

const links = [
  { href: '/estoque', label: 'Estoque' },
  { href: '/entregas', label: 'Entregas' },
  { href: '/vendas', label: 'Vendas' },
  { href: '/faturamento', label: 'Faturamento' },
]

export function NavBar() {
  const pathname = usePathname()

  return (
    <header className="border-b border-[var(--gridline)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/estoque" className="flex items-center gap-2">
          <CrownIcon className="h-5 w-5 text-[var(--gold)]" />
          <span className="text-lg font-semibold tracking-tight">
            Reis<span className="text-[var(--brand)]">Águas</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((link) => {
            const ativo = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 transition-colors ${
                  ativo
                    ? 'bg-[var(--brand-soft)] font-medium text-[var(--brand)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--foreground)]'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
          <span className="ml-1 border-l border-[var(--gridline)] pl-2">
            <LogoutButton />
          </span>
        </nav>
      </div>
    </header>
  )
}
