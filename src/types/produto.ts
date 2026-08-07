export type Produto = {
  id: string
  nome: string
  quantidade: number
  categoria: string
  created_at: string
  updated_at: string
}

export type ProdutoInput = {
  nome: string
  quantidade: number
  categoria: string
}
