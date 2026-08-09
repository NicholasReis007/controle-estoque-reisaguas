'use client'

import { useEffect, useState } from 'react'
import type { Produto } from '@/types/produto'

export function EstoqueBarChart({ produtos }: { produtos: Produto[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [animado, setAnimado] = useState(false)

  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimado(true))
    return () => cancelAnimationFrame(t)
  }, [])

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
    <div
      className="space-y-2.5"
      role="img"
      aria-label="Gráfico de barras com a quantidade de cada produto em estoque"
    >
      {ordenados.map((produto, index) => {
        const largura = Math.max((produto.quantidade / max) * 100, produto.quantidade > 0 ? 3 : 0)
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
            <div className="relative flex flex-1 items-center">
              <div className="h-6 w-full overflow-hidden rounded-md bg-[var(--brand-soft)]">
                <div
                  className="h-full rounded-md transition-[width,filter] duration-700 ease-out"
                  style={{
                    width: animado ? `${largura}%` : '0%',
                    transitionDelay: `${index * 60}ms`,
                    background:
                      'linear-gradient(90deg, var(--chart-bar), var(--chart-bar-top))',
                    filter: isHovered ? 'brightness(1.08)' : 'none',
                    boxShadow: isHovered
                      ? '0 1px 6px color-mix(in srgb, var(--brand) 45%, transparent)'
                      : 'none',
                  }}
                />
              </div>
              {isHovered && (
                <div className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 rounded-md bg-[var(--foreground)] px-2 py-1 text-xs whitespace-nowrap text-[var(--background)] shadow-md">
                  {produto.nome} — {produto.quantidade} un. ({produto.categoria})
                </div>
              )}
            </div>
            <span className="w-10 shrink-0 text-right text-sm font-medium tabular-nums text-[var(--foreground)]">
              {produto.quantidade}
            </span>
          </div>
        )
      })}
    </div>
  )
}
