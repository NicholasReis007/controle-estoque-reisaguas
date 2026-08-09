create table faturamento_itens (
  id uuid primary key default gen_random_uuid(),
  faturamento_id uuid not null references faturamentos(id) on delete cascade,
  produto_nome text not null,
  quantidade integer not null check (quantidade > 0),
  valor_unitario numeric(10, 2) not null default 0 check (valor_unitario >= 0)
);

alter table faturamento_itens enable row level security;

create policy "Authenticated users can manage faturamento_itens"
  on faturamento_itens
  for all
  to authenticated
  using (true)
  with check (true);

-- Recria pagar_venda para tambem guardar um snapshot dos itens vendidos
-- (nome, quantidade e valor unitario) no faturamento.
create or replace function pagar_venda(p_venda_id uuid)
returns void
language plpgsql
as $$
declare
  v_comprador text;
  v_total numeric;
  v_faturamento_id uuid;
begin
  select comprador into v_comprador from vendas where id = p_venda_id;
  if v_comprador is null then
    raise exception 'Venda nao encontrada';
  end if;

  select coalesce(sum(quantidade * valor_unitario), 0) into v_total
  from venda_itens where venda_id = p_venda_id;

  insert into faturamentos (comprador, data_pagamento, valor_total)
  values (v_comprador, current_date, v_total)
  returning id into v_faturamento_id;

  insert into faturamento_itens (faturamento_id, produto_nome, quantidade, valor_unitario)
  select v_faturamento_id, produto_nome, quantidade, valor_unitario
  from venda_itens where venda_id = p_venda_id;

  delete from vendas where id = p_venda_id;
end;
$$;
