# Controle Distribuidora ReisÁguas

Documento de premissas do projeto — definido em entrevista com o dono do produto em 06/08/2026.
Serve como referência para orientar o desenvolvimento do app.

## 1. Visão geral

App web para **controle de estoque** e **gestão de vendas** de uma distribuidora de pequeno porte (ReisÁguas). Deve funcionar bem em qualquer dispositivo — computador ou celular — independente do tamanho de tela (design responsivo).

Uso único (apenas o dono/administrador acessa), protegido por login, com dados hospedados na nuvem.

## 2. Módulos do app

O app tem dois módulos principais, integrados entre si:

### 2.1 Estoque

- Cadastro de produtos com: **nome, quantidade e categoria**.
- Visualização das quantidades por meio de **gráfico de barras** (um item por barra) — não haverá alertas automáticos de estoque baixo, o controle visual pelo gráfico é suficiente.
- A quantidade de cada produto é **abatida automaticamente** sempre que uma venda é registrada (ver seção 2.2), refletindo em tempo real no gráfico.
- Busca e filtro de produtos (por nome e/ou categoria).

### 2.2 Quadro de vendas ("quadro de notas")

Cada venda é representada como um post-it/cartão no quadro, contendo:

- Nome do comprador
- Data da venda
- Itens vendidos (**uma venda pode ter vários produtos/itens diferentes**, cada um com sua quantidade)
- Status: **pendente**

Regras de funcionamento:

- Ao **registrar** a venda (mesmo com status pendente), o estoque dos itens envolvidos já é **abatido imediatamente**.
- Quando o cliente **efetua o pagamento**, o post-it correspondente é **removido/excluído do quadro** — não é mantido histórico de vendas pagas.
- Não haverá notas/tarefas genéricas soltas — o quadro é dedicado exclusivamente ao controle de vendas.
- Busca e filtro de vendas (por nome do comprador e/ou data).

## 3. Usuários e acesso

- Uso único (um único usuário/dono do negócio).
- Ainda assim, terá **tela de login (email/senha)**, já que os dados ficam na nuvem e acessíveis pela internet.
- Multiusuário com permissões diferenciadas não é necessário nesta fase.

## 4. Requisitos técnicos

- **Frontend/hospedagem**: Vercel.
- **Backend/banco de dados/autenticação**: Supabase.
- Stack recomendado: **Next.js + React**, por ser responsivo por padrão e ter ótima integração com Vercel e Supabase.
- **Sem necessidade de funcionamento offline** — o app sempre depende de conexão com a internet.
- **Responsividade obrigatória**: interface deve se adaptar bem a qualquer tamanho de tela (desktop, tablet, celular), com abordagem mobile-first recomendada dado o uso provável em loja/balcão.

## 5. Estilo visual

- Ainda em aberto — o dono pediu sugestão.
- Recomendação inicial: visual **minimalista e clean**, com uso pontual de cor para status (ex: pendente em destaque) e para diferenciar categorias no gráfico, priorizando clareza em telas pequenas.
- A decidir/refinar antes ou durante o design das telas.

## 6. Prioridade de desenvolvimento (MVP)

1. **Módulo de Estoque** primeiro: cadastro/edição de produtos, quantidade, categoria, gráfico de barras e busca/filtro.
2. **Módulo de Vendas** em seguida: registro de vendas com múltiplos itens, comprador, data, status pendente, abatimento automático do estoque e remoção ao confirmar pagamento.

## 7. Fora de escopo (por enquanto)

- Alertas automáticos de estoque baixo.
- Histórico/relatório de vendas pagas.
- Notas ou tarefas gerais sem relação com vendas.
- Múltiplos usuários com permissões diferentes.
- Funcionamento offline.

## 8. Pontos em aberto para decidir depois

- Estilo visual definitivo (cores, tipografia, se os post-its terão cores diferentes por status/urgência).
- Se, no futuro, será necessário algum tipo de relatório/histórico de vendas (mesmo que hoje a decisão seja apagar ao concluir o pagamento).
- Categorias de produtos: se serão fixas/predefinidas ou cadastradas livremente pelo usuário.
