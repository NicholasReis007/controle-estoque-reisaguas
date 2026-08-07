create table produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  quantidade integer not null default 0 check (quantidade >= 0),
  categoria text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table produtos enable row level security;

create policy "Authenticated users can manage produtos"
  on produtos
  for all
  to authenticated
  using (true)
  with check (true);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger produtos_set_updated_at
before update on produtos
for each row
execute function set_updated_at();
