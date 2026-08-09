import { createClient } from '@/utils/supabase/server'
import { EntregasClient } from './EntregasClient'

export default async function EntregasPage() {
  const supabase = await createClient()

  const [{ data: entregas, error: entregasError }, { data: produtos, error: produtosError }] =
    await Promise.all([
      supabase
        .from('entregas')
        .select('*, entrega_itens(*)')
        .order('data_entrega', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase.from('produtos').select('*').order('nome'),
    ])

  const error = entregasError ?? produtosError

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-semibold">Entregas</h1>
      {error ? (
        <p className="mt-4 text-sm text-red-600">
          Não foi possível carregar os dados: {error.message}
        </p>
      ) : (
        <EntregasClient entregasIniciais={entregas ?? []} produtos={produtos ?? []} />
      )}
    </main>
  )
}
