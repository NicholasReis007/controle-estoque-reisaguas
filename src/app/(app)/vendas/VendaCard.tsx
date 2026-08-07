'use client'

import type { Venda } from '@/types/venda'
import { formatarMoeda } from '@/lib/format'

function formatarData(data: string) {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

type VendaCardProps = {
  venda: Venda
  onEditar: () => void
  onPagar: () => void
  onCancelar: () => void
  processando: boolean
}

export function VendaCard({ venda, onEditar, onPagar, onCancelar, processando }: VendaCardProps) {
  const total = venda.venda_itens.reduce(
    (soma, item) => soma + item.quantidade * item.valor_unitario,
    0
  )

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[var(--gridline)] bg-[#fdf6e3] p-4 dark:bg-[#2a2510]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{venda.comprador}</p>
          <p className="text-xs text-[var(--text-muted)]">{formatarData(venda.data_venda)}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#eda100] px-2 py-0.5 text-xs font-medium text-black">
          Pendente
        </span>
      </div>

      <ul className="space-y-1 text-sm text-[var(--text-secondary)]">
        {venda.venda_itens.map((item) => (
          <li key={item.id} className="flex justify-between gap-2">
            <span className="truncate">{item.produto_nome}</span>
            <span className="shrink-0 tabular-nums">x{item.quantidade}</span>
          </li>
        ))}
      </ul>

      <p className="text-right text-sm font-semibold tabular-nums">{formatarMoeda(total)}</p>

      <div className="mt-auto flex flex-wrap gap-3 pt-1 text-sm">
        <button
          onClick={onEditar}
          disabled={processando}
          className="text-[var(--text-secondary)] hover:text-[var(--foreground)] disabled:opacity-50"
        >
          Editar
        </button>
        <button
          onClick={onPagar}
          disabled={processando}
          className="text-green-700 hover:text-green-800 disabled:opacity-50 dark:text-green-500"
        >
          Marcar como pago
        </button>
        <button
          onClick={onCancelar}
          disabled={processando}
          className="text-red-600 hover:text-red-700 disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
