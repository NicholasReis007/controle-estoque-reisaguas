import { createClient } from '@/utils/supabase/server'
import { VendasClient } from './VendasClient'

export default async function VendasPage() {
  const supabase = await createClient()

  const [{ data: vendas, error: vendasError }, { data: produtos, error: produtosError }] =
    await Promise.all([
      supabase
        .from('vendas')
        .select('*, venda_itens(*)')
        .order('data_venda', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase.from('produtos').select('*').order('nome'),
    ])

  const error = vendasError ?? produtosError

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-semibold">Vendas</h1>
      {error ? (
        <p className="mt-4 text-sm text-red-600">
          Não foi possível carregar os dados: {error.message}
        </p>
      ) : (
        <VendasClient vendasIniciais={vendas ?? []} produtos={produtos ?? []} />
      )}
    </main>
  )
}
