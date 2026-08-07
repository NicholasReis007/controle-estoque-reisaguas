export type Produto = {
  id: string
  nome: string
  quantidade: number
  categoria: string
  valor: number
  created_at: string
  updated_at: string
}

export type ProdutoInput = {
  nome: string
  quantidade: number
  categoria: string
  valor: number
}
