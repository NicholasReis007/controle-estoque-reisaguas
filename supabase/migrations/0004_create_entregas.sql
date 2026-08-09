create table entregas (
  id uuid primary key default gen_random_uuid(),
  comprador text not null,
  data_entrega date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table entregas enable row level security;

create policy "Authenticated users can manage entregas"
  on entregas
  for all
  to authenticated
  using (true)
  with check (true);

create trigger entregas_set_updated_at
before update on entregas
for each row
execute function set_updated_at();

create table entrega_itens (
  id uuid primary key default gen_random_uuid(),
  entrega_id uuid not null references entregas(id) on delete cascade,
  produto_id uuid references produtos(id) on delete set null,
  produto_nome text not null,
  quantidade integer not null check (quantidade > 0),
  valor_unitario numeric(10, 2) not null default 0 check (valor_unitario >= 0)
);

alter table entrega_itens enable row level security;

create policy "Authenticated users can manage entrega_itens"
  on entrega_itens
  for all
  to authenticated
  using (true)
  with check (true);

-- Registra uma entrega nova (pendente). NAO abate estoque -- isso so acontece na conclusao.
create or replace function registrar_entrega(
  p_comprador text,
  p_data_entrega date,
  p_itens jsonb
)
returns uuid
language plpgsql
as $$
declare
  v_entrega_id uuid;
  v_item jsonb;
begin
  insert into entregas (comprador, data_entrega)
  values (p_comprador, p_data_entrega)
  returning id into v_entrega_id;

  for v_item in select * from jsonb_array_elements(p_itens)
  loop
    insert into entrega_itens (entrega_id, produto_id, produto_nome, quantidade, valor_unitario)
    values (
      v_entrega_id,
      (v_item->>'produto_id')::uuid,
      v_item->>'produto_nome',
      (v_item->>'quantidade')::int,
      (v_item->>'valor_unitario')::numeric
    );
  end loop;

  return v_entrega_id;
end;
$$;

-- Edita uma entrega pendente (substitui a lista de itens). NAO mexe no estoque.
create or replace function editar_entrega(
  p_entrega_id uuid,
  p_comprador text,
  p_data_entrega date,
  p_itens jsonb
)
returns void
language plpgsql
as $$
declare
  v_item jsonb;
begin
  update entregas
  set comprador = p_comprador,
      data_entrega = p_data_entrega
  where id = p_entrega_id;

  delete from entrega_itens where entrega_id = p_entrega_id;

  for v_item in select * from jsonb_array_elements(p_itens)
  loop
    insert into entrega_itens (entrega_id, produto_id, produto_nome, quantidade, valor_unitario)
    values (
      p_entrega_id,
      (v_item->>'produto_id')::uuid,
      v_item->>'produto_nome',
      (v_item->>'quantidade')::int,
      (v_item->>'valor_unitario')::numeric
    );
  end loop;
end;
$$;

-- Conclui uma entrega: abate o estoque, cria uma venda pendente (data de hoje)
-- com os mesmos itens e remove a entrega. Tudo de forma atomica.
create or replace function concluir_entrega(p_entrega_id uuid)
returns uuid
language plpgsql
as $$
declare
  v_comprador text;
  v_venda_id uuid;
  v_item record;
begin
  select comprador into v_comprador from entregas where id = p_entrega_id;
  if v_comprador is null then
    raise exception 'Entrega nao encontrada';
  end if;

  insert into vendas (comprador, data_venda)
  values (v_comprador, current_date)
  returning id into v_venda_id;

  for v_item in
    select produto_id, produto_nome, quantidade, valor_unitario
    from entrega_itens where entrega_id = p_entrega_id
  loop
    insert into venda_itens (venda_id, produto_id, produto_nome, quantidade, valor_unitario)
    values (v_venda_id, v_item.produto_id, v_item.produto_nome, v_item.quantidade, v_item.valor_unitario);

    update produtos
    set quantidade = quantidade - v_item.quantidade
    where id = v_item.produto_id;
  end loop;

  delete from entregas where id = p_entrega_id;

  return v_venda_id;
end;
$$;
