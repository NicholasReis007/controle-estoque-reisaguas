'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import type { Produto } from '@/types/produto'
import type { Entrega } from '@/types/entrega'
import { EntregaCard } from './EntregaCard'
import { EntregaForm } from './EntregaForm'

export function EntregasClient({
  entregasIniciais,
  produtos,
}: {
  entregasIniciais: Entrega[]
  produtos: Produto[]
}) {
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [dataFiltro, setDataFiltro] = useState('')
  const [entregaEditando, setEntregaEditando] = useState<Entrega | null>(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [processandoId, setProcessandoId] = useState<string | null>(null)
  const [erroAcao, setErroAcao] = useState<string | null>(null)

  const entregasFiltradas = useMemo(() => {
    const buscaNormalizada = busca.trim().toLowerCase()
    return entregasIniciais.filter((e) => {
      const combinaBusca = !buscaNormalizada || e.comprador.toLowerCase().includes(buscaNormalizada)
      const combinaData = !dataFiltro || e.data_entrega === dataFiltro
      return combinaBusca && combinaData
    })
  }, [entregasIniciais, busca, dataFiltro])

  function fecharForm() {
    setMostrarForm(false)
    setEntregaEditando(null)
  }

  function aoSalvar() {
    fecharForm()
    router.refresh()
  }

  async function concluirEntrega(entrega: Entrega) {
    if (!window.confirm(`Marcar a entrega de "${entrega.comprador}" como realizada? Ela vai para o quadro de Vendas e o estoque será abatido.`)) return

    setErroAcao(null)
    setProcessandoId(entrega.id)
    const supabase = createClient()
    const { error } = await supabase.rpc('concluir_entrega', { p_entrega_id: entrega.id })
    setProcessandoId(null)

    if (error) {
      setErroAcao(
        error.message.includes('produtos_quantidade_check')
          ? `Estoque insuficiente para concluir a entrega de "${entrega.comprador}".`
          : error.message
      )
      return
    }

    router.refresh()
  }

  async function cancelarEntrega(entrega: Entrega) {
    if (!window.confirm(`Cancelar a entrega de "${entrega.comprador}"?`)) return

    setProcessandoId(entrega.id)
    const supabase = createClient()
    await supabase.from('entregas').delete().eq('id', entrega.id)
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
          + Nova entrega
        </button>
      </div>

      {produtos.length === 0 && (
        <p className="text-sm text-[var(--text-muted)]">
          Cadastre produtos no Estoque antes de registrar uma entrega.
        </p>
      )}

      {erroAcao && <p className="text-sm text-red-600">{erroAcao}</p>}

      {entregasFiltradas.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">Nenhuma entrega pendente.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entregasFiltradas.map((entrega) => (
            <EntregaCard
              key={entrega.id}
              entrega={entrega}
              processando={processandoId === entrega.id}
              onEditar={() => setEntregaEditando(entrega)}
              onConcluir={() => concluirEntrega(entrega)}
              onCancelar={() => cancelarEntrega(entrega)}
            />
          ))}
        </div>
      )}

      {(mostrarForm || entregaEditando) && (
        <EntregaForm
          entrega={entregaEditando ?? undefined}
          produtos={produtos}
          onClose={fecharForm}
          onSaved={aoSalvar}
        />
      )}
    </div>
  )
}
