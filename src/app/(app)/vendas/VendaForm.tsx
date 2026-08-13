'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import type { Produto } from '@/types/produto'
import type { Venda } from '@/types/venda'
import { formatarMoeda } from '@/lib/format'

type ItemForm = {
  produtoId: string
  produtoNome: string
  quantidade: string
  valorUnitario: string
}

type VendaFormProps = {
  venda?: Venda
  produtos: Produto[]
  onClose: () => void
  onSaved: () => void
}

function hoje() {
  return new Date().toISOString().slice(0, 10)
}

function itemVazio(): ItemForm {
  return { produtoId: '', produtoNome: '', quantidade: '1', valorUnitario: '0' }
}

export function VendaForm({ venda, produtos, onClose, onSaved }: VendaFormProps) {
  const isEdicao = Boolean(venda)

  const [comprador, setComprador] = useState(venda?.comprador ?? '')
  const [dataVenda, setDataVenda] = useState(venda?.data_venda ?? hoje())
  const [itens, setItens] = useState<ItemForm[]>(
    venda?.venda_itens.length
      ? venda.venda_itens.map((item) => ({
          produtoId: item.produto_id ?? '',
          produtoNome: item.produto_nome,
          quantidade: String(item.quantidade),
          valorUnitario: String(item.valor_unitario),
        }))
      : [itemVazio()]
  )
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function atualizarItem(index: number, patch: Partial<ItemForm>) {
    setItens((atual) => atual.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  function adicionarItem() {
    setItens((atual) => [...atual, itemVazio()])
  }

  function removerItem(index: number) {
    setItens((atual) => atual.filter((_, i) => i !== index))
  }

  function selecionarProduto(index: number, produtoId: string) {
    const produto = produtos.find((p) => p.id === produtoId)
    atualizarItem(index, {
      produtoId,
      produtoNome: produto?.nome ?? '',
      valorUnitario: String(produto?.valor ?? 0),
    })
  }

  const total = itens.reduce(
    (soma, item) => soma + Number(item.quantidade || 0) * Number(item.valorUnitario || 0),
    0
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const itensValidos = itens.filter((item) => item.produtoId && Number(item.quantidade) > 0)
    if (itensValidos.length === 0) {
      setError('Adicione pelo menos um item com produto e quantidade.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const payloadItens = itensValidos.map((item) => ({
      produto_id: item.produtoId,
      produto_nome: item.produtoNome,
      quantidade: Number(item.quantidade),
      valor_unitario: Number(item.valorUnitario || 0),
    }))

    const { error } = isEdicao
      ? await supabase.rpc('editar_venda', {
          p_venda_id: venda!.id,
          p_comprador: comprador.trim(),
          p_data_venda: dataVenda,
          p_itens: payloadItens,
        })
      : await supabase.rpc('registrar_venda', {
          p_comprador: comprador.trim(),
          p_data_venda: dataVenda,
          p_itens: payloadItens,
        })

    if (error) {
      setError(
        error.message.includes('produtos_quantidade_check')
          ? 'Estoque insuficiente para um dos itens selecionados.'
          : error.message
      )
      setLoading(false)
      return
    }

    onSaved()
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-lg bg-[var(--background)] p-6 shadow-lg"
      >
        <h2 className="text-lg font-semibold">
          {isEdicao ? 'Editar venda' : 'Nova venda'}
        </h2>

        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-40 space-y-1">
            <label htmlFor="comprador" className="text-sm text-[var(--text-secondary)]">Comprador</label>
            <input
              id="comprador"
              type="text"
              required
              value={comprador}
              onChange={(e) => setComprador(e.target.value)}
              className="w-full rounded border border-[var(--baseline)] bg-transparent px-3 py-2"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="data" className="text-sm text-[var(--text-secondary)]">Data</label>
            <input
              id="data"
              type="date"
              required
              value={dataVenda}
              onChange={(e) => setDataVenda(e.target.value)}
              className="rounded border border-[var(--baseline)] bg-transparent px-3 py-2"
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-[var(--text-secondary)]">Itens</p>
          {itens.map((item, index) => {
            const subtotal = Number(item.quantidade || 0) * Number(item.valorUnitario || 0)
            return (
              <div key={index} className="rounded-lg border border-[var(--gridline)] p-3">
                <div className="flex items-center gap-2">
                  <select
                    value={item.produtoId}
                    onChange={(e) => selecionarProduto(index, e.target.value)}
                    className="flex-1 rounded border border-[var(--baseline)] px-2 py-2 text-sm"
                  >
                    <option value="" disabled>
                      {item.produtoNome || 'Selecione um produto'}
                    </option>
                    {produtos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.quantidade} em estoque)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removerItem(index)}
                    disabled={itens.length === 1}
                    className="text-red-600 hover:text-red-700 disabled:opacity-30"
                    aria-label="Remover item"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-2 flex items-end gap-3">
                  <div className="w-20">
                    <label className="mb-1 block text-xs text-[var(--text-muted)]">Quantidade</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={item.quantidade}
                      onChange={(e) => atualizarItem(index, { quantidade: e.target.value })}
                      className="w-full rounded border border-[var(--baseline)] bg-transparent px-2 py-2 text-sm"
                    />
                  </div>
                  <div className="w-28">
                    <label className="mb-1 block text-xs text-[var(--text-muted)]">Valor unit. (R$)</label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      required
                      value={item.valorUnitario}
                      onChange={(e) => atualizarItem(index, { valorUnitario: e.target.value })}
                      className="w-full rounded border border-[var(--baseline)] bg-transparent px-2 py-2 text-sm"
                    />
                  </div>
                  <p className="ml-auto pb-2 text-sm text-[var(--text-secondary)]">
                    <span className="tabular-nums">{formatarMoeda(subtotal)}</span>
                  </p>
                </div>
              </div>
            )
          })}
          <button
            type="button"
            onClick={adicionarItem}
            className="text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)]"
          >
            + Adicionar item
          </button>
        </div>

        <p className="text-right text-sm font-medium">
          Total: <span className="tabular-nums">{formatarMoeda(total)}</span>
        </p>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded px-3 py-2 text-sm text-[var(--text-secondary)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[var(--brand)] px-3 py-2 text-sm text-white transition-colors hover:bg-[var(--brand-hover)] disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  )
}
