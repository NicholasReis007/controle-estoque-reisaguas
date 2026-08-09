export type EntregaItem = {
  id: string
  entrega_id: string
  produto_id: string | null
  produto_nome: string
  quantidade: number
  valor_unitario: number
}

export type Entrega = {
  id: string
  comprador: string
  data_entrega: string
  created_at: string
  updated_at: string
  entrega_itens: EntregaItem[]
}

export type EntregaItemInput = {
  produto_id: string
  produto_nome: string
  quantidade: number
  valor_unitario: number
}
