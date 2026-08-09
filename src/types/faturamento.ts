export type FaturamentoItem = {
  id: string
  faturamento_id: string
  produto_nome: string
  quantidade: number
  valor_unitario: number
}

export type Faturamento = {
  id: string
  comprador: string
  data_pagamento: string
  valor_total: number
  created_at: string
  faturamento_itens: FaturamentoItem[]
}
