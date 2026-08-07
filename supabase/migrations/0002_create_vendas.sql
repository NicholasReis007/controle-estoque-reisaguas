create table vendas (
  id uuid primary key default gen_random_uuid(),
  comprador text not null,
  data_venda date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table vendas enable row level security;

create policy "Authenticated users can manage vendas"
  on vendas
  for all
  to authenticated
  using (true)
  with check (true);

create trigger vendas_set_updated_at
before update on vendas
for each row
execute function set_updated_at();

create table venda_itens (
  id uuid primary key default gen_random_uuid(),
  venda_id uuid not null references vendas(id) on delete cascade,
  produto_id uuid references produtos(id) on delete set null,
  produto_nome text not null,
  quantidade integer not null check (quantidade > 0)
);

alter table venda_itens enable row level security;

create policy "Authenticated users can manage venda_itens"
  on venda_itens
  for all
  to authenticated
  using (true)
  with check (true);

-- Registra uma venda nova: cria o post-it e abate o estoque de cada item.
create or replace function registrar_venda(
  p_comprador text,
  p_data_venda date,
  p_itens jsonb
)
returns uuid
language plpgsql
as $$
declare
  v_venda_id uuid;
  v_item jsonb;
begin
  insert into vendas (comprador, data_venda)
  values (p_comprador, p_data_venda)
  returning id into v_venda_id;

  for v_item in select * from jsonb_array_elements(p_itens)
  loop
    insert into venda_itens (venda_id, produto_id, produto_nome, quantidade)
    values (
      v_venda_id,
      (v_item->>'produto_id')::uuid,
      v_item->>'produto_nome',
      (v_item->>'quantidade')::int
    );

    update produtos
    set quantidade = quantidade - (v_item->>'quantidade')::int
    where id = (v_item->>'produto_id')::uuid;
  end loop;

  return v_venda_id;
end;
$$;

-- Edita uma venda pendente: devolve o estoque dos itens antigos, substitui
-- a lista de itens e abate o estoque dos itens novos (a diferenca liquida
-- e o ajuste real no estoque).
create or replace function editar_venda(
  p_venda_id uuid,
  p_comprador text,
  p_data_venda date,
  p_itens jsonb
)
returns void
language plpgsql
as $$
declare
  v_item_antigo record;
  v_item_novo jsonb;
begin
  update vendas
  set comprador = p_comprador,
      data_venda = p_data_venda
  where id = p_venda_id;

  for v_item_antigo in
    select produto_id, quantidade from venda_itens where venda_id = p_venda_id
  loop
    update produtos
    set quantidade = quantidade + v_item_antigo.quantidade
    where id = v_item_antigo.produto_id;
  end loop;

  delete from venda_itens where venda_id = p_venda_id;

  for v_item_novo in select * from jsonb_array_elements(p_itens)
  loop
    insert into venda_itens (venda_id, produto_id, produto_nome, quantidade)
    values (
      p_venda_id,
      (v_item_novo->>'produto_id')::uuid,
      v_item_novo->>'produto_nome',
      (v_item_novo->>'quantidade')::int
    );

    update produtos
    set quantidade = quantidade - (v_item_novo->>'quantidade')::int
    where id = (v_item_novo->>'produto_id')::uuid;
  end loop;
end;
$$;

-- Cancela uma venda pendente: devolve o estoque de todos os itens e remove o post-it.
create or replace function cancelar_venda(p_venda_id uuid)
returns void
language plpgsql
as $$
declare
  v_item record;
begin
  for v_item in
    select produto_id, quantidade from venda_itens where venda_id = p_venda_id
  loop
    update produtos
    set quantidade = quantidade + v_item.quantidade
    where id = v_item.produto_id;
  end loop;

  delete from vendas where id = p_venda_id;
end;
$$;
