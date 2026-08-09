'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import type { Produto } from '@/types/produto'

type ProdutoFormProps = {
  produto?: Produto
  categoriasExistentes: string[]
  onClose: () => void
  onSaved: () => void
}

export function ProdutoForm({ produto, categoriasExistentes, onClose, onSaved }: ProdutoFormProps) {
  const [nome, setNome] = useState(produto?.nome ?? '')
  const [quantidade, setQuantidade] = useState(String(produto?.quantidade ?? 0))
  const [categoria, setCategoria] = useState(produto?.categoria ?? '')
  const [valor, setValor] = useState(String(produto?.valor ?? 0))
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const isEdicao = Boolean(produto)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const payload = {
      nome: nome.trim(),
      quantidade: Number(quantidade),
      categoria: categoria.trim(),
      valor: Number(valor),
    }

    const { error } = isEdicao
      ? await supabase.from('produtos').update(payload).eq('id', produto!.id)
      : await supabase.from('produtos').insert(payload)

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    onSaved()
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-lg bg-[var(--background)] p-6 shadow-lg"
      >
        <h2 className="text-lg font-semibold">
          {isEdicao ? 'Editar produto' : 'Novo produto'}
        </h2>

        <div className="space-y-1">
          <label htmlFor="nome" className="text-sm text-[var(--text-secondary)]">Nome</label>
          <input
            id="nome"
            type="text"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full rounded border border-[var(--baseline)] bg-transparent px-3 py-2"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="quantidade" className="text-sm text-[var(--text-secondary)]">Quantidade</label>
          <input
            id="quantidade"
            type="number"
            min={0}
            required
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            className="w-full rounded border border-[var(--baseline)] bg-transparent px-3 py-2"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="valor" className="text-sm text-[var(--text-secondary)]">Valor unitário (R$)</label>
          <input
            id="valor"
            type="number"
            min={0}
            step="0.01"
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="w-full rounded border border-[var(--baseline)] bg-transparent px-3 py-2"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="categoria" className="text-sm text-[var(--text-secondary)]">Categoria</label>
          <input
            id="categoria"
            type="text"
            required
            list="categorias-existentes"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full rounded border border-[var(--baseline)] bg-transparent px-3 py-2"
          />
          <datalist id="categorias-existentes">
            {categoriasExistentes.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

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
