'use client'

import { useState } from 'react'
import type { Produto } from '@/types/produto'

export function EstoqueBarChart({ produtos }: { produtos: Produto[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  if (produtos.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        Nenhum produto para exibir no gráfico.
      </p>
    )
  }

  const ordenados = [...produtos].sort((a, b) => b.quantidade - a.quantidade)
  const max = Math.max(1, ...ordenados.map((p) => p.quantidade))

  return (
    <div className="space-y-3" role="img" aria-label="Gráfico de barras com a quantidade de cada produto em estoque">
      {ordenados.map((produto) => {
        const largura = Math.max((produto.quantidade / max) * 100, produto.quantidade > 0 ? 2 : 0)
        const isHovered = hoveredId === produto.id

        return (
          <div
            key={produto.id}
            className="flex items-center gap-3"
            onMouseEnter={() => setHoveredId(produto.id)}
            onMouseLeave={() => setHoveredId((id) => (id === produto.id ? null : id))}
            onFocus={() => setHoveredId(produto.id)}
            onBlur={() => setHoveredId((id) => (id === produto.id ? null : id))}
            tabIndex={0}
          >
            <span className="w-24 shrink-0 truncate text-sm text-[var(--text-secondary)] sm:w-36">
              {produto.nome}
            </span>
            <div className="relative flex flex-1 items-center border-b border-[var(--baseline)]">
              <div
                className="h-4 rounded-r-[4px] bg-[var(--chart-bar)] transition-[width]"
                style={{ width: `${largura}%` }}
              />
              {isHovered && (
                <div className="pointer-events-none absolute left-0 bottom-full z-10 mb-1 rounded bg-[var(--foreground)] px-2 py-1 text-xs whitespace-nowrap text-[var(--background)]">
                  {produto.nome} — {produto.quantidade} un. ({produto.categoria})
                </div>
              )}
            </div>
            <span className="w-10 shrink-0 text-right text-sm tabular-nums text-[var(--text-secondary)]">
              {produto.quantidade}
            </span>
          </div>
        )
      })}
    </div>
  )
}
