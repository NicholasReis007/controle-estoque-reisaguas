'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import type { Faturamento } from '@/types/faturamento'
import { formatarMoeda } from '@/lib/format'
import { FaturamentoChart } from './FaturamentoChart'

function ano(data: string) {
  return Number(data.slice(0, 4))
}
function mes(data: string) {
  return Number(data.slice(5, 7)) - 1
}
function formatarData(data: string) {
  const [a, m, d] = data.split('-')
  return `${d}/${m}/${a}`
}

export function FaturamentoClient({ faturamentosIniciais }: { faturamentosIniciais: Faturamento[] }) {
  const agora = new Date()
  const anoAtual = agora.getFullYear()
  const mesAtual = agora.getMonth()

  const anosDisponiveis = useMemo(() => {
    const anos = new Set(faturamentosIniciais.map((f) => ano(f.data_pagamento)))
    anos.add(anoAtual)
    return Array.from(anos).sort((a, b) => b - a)
  }, [faturamentosIniciais, anoAtual])

  const [anoSelecionado, setAnoSelecionado] = useState(anoAtual)
  const [limpando, setLimpando] = useState(false)
  const router = useRouter()

  async function limparAno() {
    if (
      !window.confirm(
        `Apagar TODO o faturamento de ${anoSelecionado}? Esta ação é irreversível e o histórico será perdido.`
      )
    )
      return

    setLimpando(true)
    const supabase = createClient()
    await supabase
      .from('faturamentos')
      .delete()
      .gte('data_pagamento', `${anoSelecionado}-01-01`)
      .lte('data_pagamento', `${anoSelecionado}-12-31`)
    setLimpando(false)
    router.refresh()
  }

  const totalEsteMes = useMemo(
    () =>
      faturamentosIniciais
        .filter((f) => ano(f.data_pagamento) === anoAtual && mes(f.data_pagamento) === mesAtual)
        .reduce((s, f) => s + Number(f.valor_total), 0),
    [faturamentosIniciais, anoAtual, mesAtual]
  )

  const totalEsteAno = useMemo(
    () =>
      faturamentosIniciais
        .filter((f) => ano(f.data_pagamento) === anoAtual)
        .reduce((s, f) => s + Number(f.valor_total), 0),
    [faturamentosIniciais, anoAtual]
  )

  const doAnoSelecionado = useMemo(
    () =>
      faturamentosIniciais
        .filter((f) => ano(f.data_pagamento) === anoSelecionado)
        .sort((a, b) => b.data_pagamento.localeCompare(a.data_pagamento)),
    [faturamentosIniciais, anoSelecionado]
  )

  const totalAnoSelecionado = doAnoSelecionado.reduce((s, f) => s + Number(f.valor_total), 0)

  const dadosMensais = useMemo(() => {
    const meses = Array<number>(12).fill(0)
    for (const f of doAnoSelecionado) {
      meses[mes(f.data_pagamento)] += Number(f.valor_total)
    }
    return meses
  }, [doAnoSelecionado])

  if (faturamentosIniciais.length === 0) {
    return (
      <p className="mt-4 text-sm text-[var(--text-muted)]">
        Nenhum faturamento ainda. Confirme o pagamento de uma venda para ela aparecer aqui.
      </p>
    )
  }

  return (
    <div className="mt-4 space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--gridline)] bg-gradient-to-b from-[var(--brand-soft)] to-[var(--background)] p-4">
          <p className="text-sm text-[var(--text-secondary)]">Faturamento deste mês</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--brand)]">
            {formatarMoeda(totalEsteMes)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gridline)] bg-gradient-to-b from-[var(--gold-soft)] to-[var(--background)] p-4">
          <p className="text-sm text-[var(--text-secondary)]">Faturamento deste ano</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--gold-strong)]">
            {formatarMoeda(totalEsteAno)}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[var(--gridline)] bg-[var(--surface)] p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-[var(--gold)]" />
            <h2 className="text-sm font-semibold">Faturamento por mês</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm tabular-nums text-[var(--text-secondary)]">
              Total: {formatarMoeda(totalAnoSelecionado)}
            </span>
            <select
              value={anoSelecionado}
              onChange={(e) => setAnoSelecionado(Number(e.target.value))}
              className="rounded border border-[var(--baseline)] px-2 py-1 text-sm"
            >
              {anosDisponiveis.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>
        <FaturamentoChart dadosMensais={dadosMensais} />
      </section>

      <section className="overflow-x-auto">
        <h2 className="mb-3 text-sm font-medium text-[var(--text-secondary)]">
          Vendas pagas em {anoSelecionado}
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--gridline)] text-[var(--text-muted)]">
              <th className="py-2 pr-2 font-normal">Data</th>
              <th className="py-2 pr-2 font-normal">Comprador</th>
              <th className="py-2 pl-2 text-right font-normal">Valor</th>
            </tr>
          </thead>
          <tbody>
            {doAnoSelecionado.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-center text-[var(--text-muted)]">
                  Nenhuma venda paga neste ano.
                </td>
              </tr>
            ) : (
              doAnoSelecionado.map((f) => (
                <tr key={f.id} className="border-b border-[var(--gridline)]">
                  <td className="py-2 pr-2 tabular-nums">{formatarData(f.data_pagamento)}</td>
                  <td className="py-2 pr-2">{f.comprador}</td>
                  <td className="py-2 pl-2 text-right tabular-nums">{formatarMoeda(Number(f.valor_total))}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {doAnoSelecionado.length > 0 && (
        <div className="flex justify-end border-t border-[var(--gridline)] pt-4">
          <button
            onClick={limparAno}
            disabled={limpando}
            className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50 dark:border-red-900/60 dark:hover:bg-red-950/30"
          >
            {limpando ? 'Limpando...' : `Limpar faturamento de ${anoSelecionado}`}
          </button>
        </div>
      )}
    </div>
  )
}
