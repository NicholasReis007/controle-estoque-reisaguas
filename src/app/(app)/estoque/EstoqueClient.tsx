'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import type { Produto } from '@/types/produto'
import { formatarMoeda } from '@/lib/format'
import { EstoqueBarChart } from './EstoqueBarChart'
import { ProdutoForm } from './ProdutoForm'

export function EstoqueClient({ produtosIniciais }: { produtosIniciais: Produto[] }) {
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('todas')
  const [produtoEditando, setProdutoEditando] = useState<Produto | null>(null)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [excluindoId, setExcluindoId] = useState<string | null>(null)

  const categorias = useMemo(
    () => Array.from(new Set(produtosIniciais.map((p) => p.categoria))).sort(),
    [produtosIniciais]
  )

  const produtosFiltrados = useMemo(() => {
    const buscaNormalizada = busca.trim().toLowerCase()
    return produtosIniciais.filter((p) => {
      const combinaBusca = !buscaNormalizada || p.nome.toLowerCase().includes(buscaNormalizada)
      const combinaCategoria = categoriaFiltro === 'todas' || p.categoria === categoriaFiltro
      return combinaBusca && combinaCategoria
    })
  }, [produtosIniciais, busca, categoriaFiltro])

  function fecharForm() {
    setMostrarForm(false)
    setProdutoEditando(null)
  }

  function aoSalvar() {
    fecharForm()
    router.refresh()
  }

  async function excluirProduto(produto: Produto) {
    if (!window.confirm(`Excluir "${produto.nome}" do estoque?`)) return

    setExcluindoId(produto.id)
    const supabase = createClient()
    await supabase.from('produtos').delete().eq('id', produto.id)
    setExcluindoId(null)
    router.refresh()
  }

  return (
    <div className="mt-4 space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          placeholder="Buscar por nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="flex-1 min-w-40 rounded border border-[var(--baseline)] bg-transparent px-3 py-2 text-sm"
        />
        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="rounded border border-[var(--baseline)] bg-transparent px-3 py-2 text-sm"
        >
          <option value="todas">Todas categorias</option>
          {categorias.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={() => setMostrarForm(true)}
          className="ml-auto rounded-lg bg-[var(--brand)] px-3 py-2 text-sm text-white transition-colors hover:bg-[var(--brand-hover)]"
        >
          + Novo produto
        </button>
      </div>

      <section className="relative overflow-hidden rounded-xl border border-[var(--gridline)] bg-[var(--surface)] p-4">
        <div className="mb-4 flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-[var(--gold)]" />
          <h2 className="text-sm font-semibold text-[var(--foreground)]">Quantidades em estoque</h2>
        </div>
        <EstoqueBarChart produtos={produtosFiltrados} />
      </section>

      <section className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--gridline)] text-[var(--text-muted)]">
              <th className="py-2 pr-2 font-normal">Nome</th>
              <th className="py-2 pr-2 font-normal">Categoria</th>
              <th className="py-2 pr-2 text-right font-normal">Qtd.</th>
              <th className="py-2 pr-2 text-right font-normal">Valor</th>
              <th className="py-2 pl-2 font-normal">Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-[var(--text-muted)]">
                  Nenhum produto encontrado.
                </td>
              </tr>
            ) : (
              produtosFiltrados.map((produto) => (
                <tr key={produto.id} className="border-b border-[var(--gridline)]">
                  <td className="py-2 pr-2">{produto.nome}</td>
                  <td className="py-2 pr-2 text-[var(--text-secondary)]">{produto.categoria}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{produto.quantidade}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{formatarMoeda(produto.valor)}</td>
                  <td className="py-2 pl-2">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setProdutoEditando(produto)}
                        className="text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => excluirProduto(produto)}
                        disabled={excluindoId === produto.id}
                        className="text-red-600 hover:text-red-700 disabled:opacity-50"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {(mostrarForm || produtoEditando) && (
        <ProdutoForm
          produto={produtoEditando ?? undefined}
          categoriasExistentes={categorias}
          onClose={fecharForm}
          onSaved={aoSalvar}
        />
      )}
    </div>
  )
}
