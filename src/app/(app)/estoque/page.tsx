import { createClient } from '@/utils/supabase/server'
import { EstoqueClient } from './EstoqueClient'

export default async function EstoquePage() {
  const supabase = await createClient()
  const { data: produtos, error } = await supabase
    .from('produtos')
    .select('*')
    .order('nome')

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-semibold">Estoque</h1>
      {error ? (
        <p className="mt-4 text-sm text-red-600">
          Não foi possível carregar os produtos: {error.message}
        </p>
      ) : (
        <EstoqueClient produtosIniciais={produtos ?? []} />
      )}
    </main>
  )
}
