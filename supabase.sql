-- Execute no SQL Editor de um projeto Supabase seu.
-- Somente usuários autenticados podem acessar a própria linha.
begin;
create table if not exists public.nova_fase_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision >= 1),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 9000000),
  updated_at timestamptz not null default now()
);
alter table public.nova_fase_snapshots enable row level security;
revoke all on public.nova_fase_snapshots from anon, public, authenticated;
grant select, insert, update on public.nova_fase_snapshots to authenticated;
drop policy if exists nf_owner_select on public.nova_fase_snapshots;
drop policy if exists nf_owner_insert on public.nova_fase_snapshots;
drop policy if exists nf_owner_update on public.nova_fase_snapshots;
create policy nf_owner_select on public.nova_fase_snapshots for select to authenticated using ((select auth.uid()) = user_id);
create policy nf_owner_insert on public.nova_fase_snapshots for insert to authenticated with check ((select auth.uid()) = user_id);
create policy nf_owner_update on public.nova_fase_snapshots for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
-- Não desative RLS. Não crie políticas públicas para esta tabela.
