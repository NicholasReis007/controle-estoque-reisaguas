export type VendaItem = {
  id: string
  venda_id: string
  produto_id: string | null
  produto_nome: string
  quantidade: number
  valor_unitario: number
}

export type Venda = {
  id: string
  comprador: string
  data_venda: string
  created_at: string
  updated_at: string
  venda_itens: VendaItem[]
}

export type VendaItemInput = {
  produto_id: string
  produto_nome: string
  quantidade: number
  valor_unitario: number
}
