import { createClient } from '@/utils/supabase/server'
import { FaturamentoClient } from './FaturamentoClient'

export default async function FaturamentoPage() {
  const supabase = await createClient()
  const { data: faturamentos, error } = await supabase
    .from('faturamentos')
    .select('*, faturamento_itens(*)')
    .order('data_pagamento', { ascending: false })
    .order('created_at', { ascending: false })

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-semibold">Faturamento</h1>
      {error ? (
        <p className="mt-4 text-sm text-red-600">
          Não foi possível carregar o faturamento: {error.message}
        </p>
      ) : (
        <FaturamentoClient faturamentosIniciais={faturamentos ?? []} />
      )}
    </main>
  )
}
