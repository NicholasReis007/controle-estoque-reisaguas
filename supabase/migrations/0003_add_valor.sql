alter table produtos
  add column valor numeric(10, 2) not null default 0 check (valor >= 0);

alter table venda_itens
  add column valor_unitario numeric(10, 2) not null default 0 check (valor_unitario >= 0);

-- Recria registrar_venda para gravar o valor unitario (snapshot do preco no momento da venda).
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
    insert into venda_itens (venda_id, produto_id, produto_nome, quantidade, valor_unitario)
    values (
      v_venda_id,
      (v_item->>'produto_id')::uuid,
      v_item->>'produto_nome',
      (v_item->>'quantidade')::int,
      (v_item->>'valor_unitario')::numeric
    );

    update produtos
    set quantidade = quantidade - (v_item->>'quantidade')::int
    where id = (v_item->>'produto_id')::uuid;
  end loop;

  return v_venda_id;
end;
$$;

-- Recria editar_venda para gravar o valor unitario nos itens substituidos.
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
    insert into venda_itens (venda_id, produto_id, produto_nome, quantidade, valor_unitario)
    values (
      p_venda_id,
      (v_item_novo->>'produto_id')::uuid,
      v_item_novo->>'produto_nome',
      (v_item_novo->>'quantidade')::int,
      (v_item_novo->>'valor_unitario')::numeric
    );

    update produtos
    set quantidade = quantidade - (v_item_novo->>'quantidade')::int
    where id = (v_item_novo->>'produto_id')::uuid;
  end loop;
end;
$$;
