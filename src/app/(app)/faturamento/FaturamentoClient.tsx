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

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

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
  const [mostrarItens, setMostrarItens] = useState(false)
  const [periodoItens, setPeriodoItens] = useState<string>('ano')
  const [buscaPaga, setBuscaPaga] = useState('')
  const [mesPaga, setMesPaga] = useState<string>('todos')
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

  const itensPorProduto = useMemo(() => {
    const base =
      periodoItens === 'ano'
        ? doAnoSelecionado
        : doAnoSelecionado.filter((f) => mes(f.data_pagamento) === Number(periodoItens))
    const porProduto = new Map<string, number>()
    for (const f of base) {
      for (const it of f.faturamento_itens ?? []) {
        porProduto.set(it.produto_nome, (porProduto.get(it.produto_nome) ?? 0) + it.quantidade)
      }
    }
    return Array.from(porProduto, ([nome, quantidade]) => ({ nome, quantidade })).sort(
      (a, b) => b.quantidade - a.quantidade
    )
  }, [doAnoSelecionado, periodoItens])

  const pagasFiltradas = useMemo(() => {
    const b = buscaPaga.trim().toLowerCase()
    return doAnoSelecionado.filter((f) => {
      const combinaBusca = !b || f.comprador.toLowerCase().includes(b)
      const combinaMes = mesPaga === 'todos' || mes(f.data_pagamento) === Number(mesPaga)
      return combinaBusca && combinaMes
    })
  }, [doAnoSelecionado, buscaPaga, mesPaga])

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
          <p className="text-sm text-[var(--text-secondary)]">Faturamento do mês</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--brand)]">
            {formatarMoeda(totalEsteMes)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gridline)] bg-gradient-to-b from-[var(--gold-soft)] to-[var(--background)] p-4">
          <p className="text-sm text-[var(--text-secondary)]">Faturamento do ano</p>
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

      <section className="rounded-xl border border-[var(--gridline)] bg-[var(--surface)]">
        <button
          onClick={() => setMostrarItens((v) => !v)}
          aria-expanded={mostrarItens}
          className="flex w-full items-center justify-between gap-2 p-4 text-left"
        >
          <span className="flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-[var(--brand)]" />
            <span className="text-sm font-semibold">Quantidade vendida por produto</span>
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            {mostrarItens ? 'ocultar ▲' : 'mostrar ▼'}
          </span>
        </button>
        {mostrarItens && (
          <div className="overflow-x-auto border-t border-[var(--gridline)] p-4">
            <div className="mb-3 flex items-center gap-2">
              <label className="text-sm text-[var(--text-secondary)]">Período:</label>
              <select
                value={periodoItens}
                onChange={(e) => setPeriodoItens(e.target.value)}
                className="rounded border border-[var(--baseline)] px-2 py-1 text-sm"
              >
                <option value="ano">Ano todo ({anoSelecionado})</option>
                {MESES.map((nome, i) => (
                  <option key={i} value={i}>{nome} de {anoSelecionado}</option>
                ))}
              </select>
            </div>
            {itensPorProduto.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">Nenhum item vendido neste período.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--gridline)] text-[var(--text-muted)]">
                    <th className="py-2 pr-2 font-normal">Produto</th>
                    <th className="py-2 pl-2 text-right font-normal">Qtd. vendida</th>
                  </tr>
                </thead>
                <tbody>
                  {itensPorProduto.map((item) => (
                    <tr key={item.nome} className="border-b border-[var(--gridline)]">
                      <td className="py-2 pr-2">{item.nome}</td>
                      <td className="py-2 pl-2 text-right tabular-nums">{item.quantidade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      <section className="overflow-x-auto">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-medium text-[var(--text-secondary)]">
            Vendas pagas em {anoSelecionado}
          </h2>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <input
              type="search"
              placeholder="Buscar comprador..."
              value={buscaPaga}
              onChange={(e) => setBuscaPaga(e.target.value)}
              className="min-w-40 rounded border border-[var(--baseline)] bg-[var(--background)] px-3 py-1.5 text-sm"
            />
            <select
              value={mesPaga}
              onChange={(e) => setMesPaga(e.target.value)}
              className="rounded border border-[var(--baseline)] px-2 py-1.5 text-sm"
            >
              <option value="todos">Todos os meses</option>
              {MESES.map((nome, i) => (
                <option key={i} value={i}>{nome}</option>
              ))}
            </select>
          </div>
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--gridline)] text-[var(--text-muted)]">
              <th className="py-2 pr-2 font-normal">Data</th>
              <th className="py-2 pr-2 font-normal">Comprador</th>
              <th className="py-2 pl-2 text-right font-normal">Valor</th>
            </tr>
          </thead>
          <tbody>
            {pagasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-center text-[var(--text-muted)]">
                  Nenhuma venda paga encontrada.
                </td>
              </tr>
            ) : (
              pagasFiltradas.map((f) => (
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
