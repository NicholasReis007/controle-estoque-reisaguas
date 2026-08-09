'use client'

import type { Entrega } from '@/types/entrega'
import { formatarMoeda } from '@/lib/format'

function formatarData(data: string) {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

function IconeCalendario({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

type EntregaCardProps = {
  entrega: Entrega
  onEditar: () => void
  onConcluir: () => void
  onCancelar: () => void
  processando: boolean
}

export function EntregaCard({ entrega, onEditar, onConcluir, onCancelar, processando }: EntregaCardProps) {
  const total = entrega.entrega_itens.reduce(
    (soma, item) => soma + item.quantidade * item.valor_unitario,
    0
  )
  const totalItens = entrega.entrega_itens.reduce((soma, item) => soma + item.quantidade, 0)

  return (
    <div className="relative flex flex-col gap-3 overflow-hidden rounded-xl border border-[var(--gridline)] bg-gradient-to-b from-[var(--brand-soft)] to-[var(--background)] p-4 shadow-sm transition-shadow hover:shadow-md">
      <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--brand)] to-[var(--chart-bar-top)]" />

      <div className="flex items-start justify-between gap-2 pt-1">
        <div className="min-w-0">
          <p className="truncate font-semibold">{entrega.comprador}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-muted)]">
            <IconeCalendario className="h-3.5 w-3.5" />
            {formatarData(entrega.data_entrega)}
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[var(--brand)]/40 bg-[var(--brand-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--brand)]">
          Pendente
        </span>
      </div>

      <ul className="space-y-1.5 border-t border-dashed border-[var(--gridline)] pt-3 text-sm">
        {entrega.entrega_itens.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-2">
            <span className="truncate text-[var(--text-secondary)]">{item.produto_nome}</span>
            <span className="shrink-0 rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-medium tabular-nums text-[var(--foreground)]">
              {item.quantidade}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-[var(--gridline)] pt-2.5">
        <span className="text-xs text-[var(--text-muted)]">{totalItens} itens · Total</span>
        <span className="rounded-full bg-[var(--brand-soft)] px-2.5 py-0.5 text-sm font-semibold tabular-nums text-[var(--brand)]">
          {formatarMoeda(total)}
        </span>
      </div>

      <div className="mt-auto flex flex-wrap gap-3 border-t border-[var(--gridline)] pt-2.5 text-sm">
        <button
          onClick={onEditar}
          disabled={processando}
          className="font-medium text-[var(--text-secondary)] hover:text-[var(--foreground)] disabled:opacity-50"
        >
          Editar
        </button>
        <button
          onClick={onConcluir}
          disabled={processando}
          className="font-medium text-green-700 hover:text-green-800 disabled:opacity-50 dark:text-green-500"
        >
          Marcar como realizada
        </button>
        <button
          onClick={onCancelar}
          disabled={processando}
          className="font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
