'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import type { Produto } from '@/types/produto'
import type { Venda } from '@/types/venda'
import { VendaCard } from './VendaCard'
import { VendaForm } from './VendaForm'

export function VendasClient({
  vendasIniciais,
  produtos,
}: {
  vendasIniciais: Venda[]
  produtos: Produto[]
}) {
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [dataFiltro, setDataFiltro] = useState('')
  const [vendaEditando, setVendaEditando] = useState<Venda | null>(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [processandoId, setProcessandoId] = useState<string | null>(null)

  const vendasFiltradas = useMemo(() => {
    const buscaNormalizada = busca.trim().toLowerCase()
    return vendasIniciais.filter((v) => {
      const combinaBusca = !buscaNormalizada || v.comprador.toLowerCase().includes(buscaNormalizada)
      const combinaData = !dataFiltro || v.data_venda === dataFiltro
      return combinaBusca && combinaData
    })
  }, [vendasIniciais, busca, dataFiltro])

  function fecharForm() {
    setMostrarForm(false)
    setVendaEditando(null)
  }

  function aoSalvar() {
    fecharForm()
    router.refresh()
  }

  async function pagarVenda(venda: Venda) {
    if (!window.confirm(`Confirmar pagamento de "${venda.comprador}"? A venda vai para o Faturamento.`)) return

    setProcessandoId(venda.id)
    const supabase = createClient()
    await supabase.rpc('pagar_venda', { p_venda_id: venda.id })
    setProcessandoId(null)
    router.refresh()
  }

  async function cancelarVenda(venda: Venda) {
    if (!window.confirm(`Cancelar a venda de "${venda.comprador}"? O estoque será devolvido.`)) return

    setProcessandoId(venda.id)
    const supabase = createClient()
    await supabase.rpc('cancelar_venda', { p_venda_id: venda.id })
    setProcessandoId(null)
    router.refresh()
  }

  return (
    <div className="mt-4 space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          placeholder="Buscar por comprador..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="flex-1 min-w-40 rounded border border-[var(--baseline)] bg-transparent px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={dataFiltro}
          onChange={(e) => setDataFiltro(e.target.value)}
          className="rounded border border-[var(--baseline)] bg-transparent px-3 py-2 text-sm"
        />
        {dataFiltro && (
          <button
            onClick={() => setDataFiltro('')}
            className="text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)]"
          >
            Limpar data
          </button>
        )}
        <button
          onClick={() => setMostrarForm(true)}
          disabled={produtos.length === 0}
          className="ml-auto rounded-lg bg-[var(--brand)] px-3 py-2 text-sm text-white transition-colors hover:bg-[var(--brand-hover)] disabled:opacity-50"
        >
          + Nova venda
        </button>
      </div>

      {produtos.length === 0 && (
        <p className="text-sm text-[var(--text-muted)]">
          Cadastre produtos no Estoque antes de registrar uma venda.
        </p>
      )}

      {vendasFiltradas.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">Nenhuma venda pendente.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vendasFiltradas.map((venda) => (
            <VendaCard
              key={venda.id}
              venda={venda}
              processando={processandoId === venda.id}
              onEditar={() => setVendaEditando(venda)}
              onPagar={() => pagarVenda(venda)}
              onCancelar={() => cancelarVenda(venda)}
            />
          ))}
        </div>
      )}

      {(mostrarForm || vendaEditando) && (
        <VendaForm
          venda={vendaEditando ?? undefined}
          produtos={produtos}
          onClose={fecharForm}
          onSaved={aoSalvar}
        />
      )}
    </div>
  )
}
