'use client'

import { useEffect, useState } from 'react'
import { formatarMoeda } from '@/lib/format'

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

export function FaturamentoChart({ dadosMensais }: { dadosMensais: number[] }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const [animado, setAnimado] = useState(false)

  useEffect(() => {
    const t = requestAnimationFrame(() => setAnimado(true))
    return () => cancelAnimationFrame(t)
  }, [])

  const max = Math.max(1, ...dadosMensais)

  return (
    <div className="space-y-2.5" role="img" aria-label="Gráfico de faturamento por mês">
      {dadosMensais.map((valor, index) => {
        const largura = Math.max((valor / max) * 100, valor > 0 ? 3 : 0)
        const isHovered = hovered === index

        return (
          <div
            key={index}
            className="flex items-center gap-3"
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered((i) => (i === index ? null : i))}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered((i) => (i === index ? null : i))}
            tabIndex={0}
          >
            <span className="w-8 shrink-0 text-sm text-[var(--text-secondary)]">{MESES[index]}</span>
            <div className="relative flex flex-1 items-center">
              <div className="h-6 w-full overflow-hidden rounded-md bg-[var(--brand-soft)]">
                <div
                  className="h-full rounded-md transition-[width,filter] duration-700 ease-out"
                  style={{
                    width: animado ? `${largura}%` : '0%',
                    transitionDelay: `${index * 45}ms`,
                    background: 'linear-gradient(90deg, var(--chart-bar), var(--chart-bar-top))',
                    filter: isHovered ? 'brightness(1.08)' : 'none',
                  }}
                />
              </div>
              {isHovered && valor > 0 && (
                <div className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 rounded-md bg-[var(--foreground)] px-2 py-1 text-xs whitespace-nowrap text-[var(--background)] shadow-md">
                  {MESES[index]}: {formatarMoeda(valor)}
                </div>
              )}
            </div>
            <span className="w-24 shrink-0 text-right text-sm tabular-nums text-[var(--text-secondary)]">
              {valor > 0 ? formatarMoeda(valor) : '—'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
