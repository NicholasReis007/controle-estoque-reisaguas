import Link from 'next/link'
import { LogoutButton } from './LogoutButton'

export function NavBar() {
  return (
    <header className="border-b border-[var(--gridline)]">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <span className="font-semibold">ReisÁguas</span>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/estoque" className="text-[var(--text-secondary)] hover:text-[var(--foreground)]">
            Estoque
          </Link>
          <Link href="/entregas" className="text-[var(--text-secondary)] hover:text-[var(--foreground)]">
            Entregas
          </Link>
          <Link href="/vendas" className="text-[var(--text-secondary)] hover:text-[var(--foreground)]">
            Vendas
          </Link>
          <LogoutButton />
        </nav>
      </div>
    </header>
  )
}
