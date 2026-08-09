create table faturamentos (
  id uuid primary key default gen_random_uuid(),
  comprador text not null,
  data_pagamento date not null,
  valor_total numeric(10, 2) not null default 0 check (valor_total >= 0),
  created_at timestamptz not null default now()
);

alter table faturamentos enable row level security;

create policy "Authenticated users can manage faturamentos"
  on faturamentos
  for all
  to authenticated
  using (true)
  with check (true);

-- Confirma o pagamento de uma venda: registra o faturamento (valor total na
-- data do pagamento) e remove o post-it do quadro de vendas. Atomico.
-- O estoque ja foi abatido no registro da venda, entao aqui nao muda.
create or replace function pagar_venda(p_venda_id uuid)
returns void
language plpgsql
as $$
declare
  v_comprador text;
  v_total numeric;
begin
  select comprador into v_comprador from vendas where id = p_venda_id;
  if v_comprador is null then
    raise exception 'Venda nao encontrada';
  end if;

  select coalesce(sum(quantidade * valor_unitario), 0) into v_total
  from venda_itens where venda_id = p_venda_id;

  insert into faturamentos (comprador, data_pagamento, valor_total)
  values (v_comprador, current_date, v_total);

  delete from vendas where id = p_venda_id;
end;
$$;
