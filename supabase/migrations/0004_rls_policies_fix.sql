-- Corrección de políticas RLS: eliminar IF NOT EXISTS y recrear idempotente

-- user_profile
alter table public.user_profile enable row level security;
drop policy if exists user_profile_select_owner on public.user_profile;
create policy user_profile_select_owner on public.user_profile
  for select using (auth.uid() = usuario_id);
drop policy if exists user_profile_insert_owner on public.user_profile;
create policy user_profile_insert_owner on public.user_profile
  for insert with check (auth.uid() = usuario_id);
drop policy if exists user_profile_update_owner on public.user_profile;
create policy user_profile_update_owner on public.user_profile
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
drop policy if exists user_profile_delete_owner on public.user_profile;
create policy user_profile_delete_owner on public.user_profile
  for delete using (auth.uid() = usuario_id);

-- mobility_patterns
alter table public.mobility_patterns enable row level security;
drop policy if exists mobility_select_owner on public.mobility_patterns;
create policy mobility_select_owner on public.mobility_patterns
  for select using (auth.uid() = usuario_id);
drop policy if exists mobility_insert_owner on public.mobility_patterns;
create policy mobility_insert_owner on public.mobility_patterns
  for insert with check (auth.uid() = usuario_id);
drop policy if exists mobility_update_owner on public.mobility_patterns;
create policy mobility_update_owner on public.mobility_patterns
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
drop policy if exists mobility_delete_owner on public.mobility_patterns;
create policy mobility_delete_owner on public.mobility_patterns
  for delete using (auth.uid() = usuario_id);

-- commercial_activity
alter table public.commercial_activity enable row level security;
drop policy if exists commercial_select_owner on public.commercial_activity;
create policy commercial_select_owner on public.commercial_activity
  for select using (auth.uid() = usuario_id);
drop policy if exists commercial_insert_owner on public.commercial_activity;
create policy commercial_insert_owner on public.commercial_activity
  for insert with check (auth.uid() = usuario_id);
drop policy if exists commercial_update_owner on public.commercial_activity;
create policy commercial_update_owner on public.commercial_activity
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
drop policy if exists commercial_delete_owner on public.commercial_activity;
create policy commercial_delete_owner on public.commercial_activity
  for delete using (auth.uid() = usuario_id);

-- sustainability
alter table public.sustainability enable row level security;
drop policy if exists sustainability_select_owner on public.sustainability;
create policy sustainability_select_owner on public.sustainability
  for select using (auth.uid() = usuario_id);
drop policy if exists sustainability_insert_owner on public.sustainability;
create policy sustainability_insert_owner on public.sustainability
  for insert with check (auth.uid() = usuario_id);
drop policy if exists sustainability_update_owner on public.sustainability;
create policy sustainability_update_owner on public.sustainability
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
drop policy if exists sustainability_delete_owner on public.sustainability;
create policy sustainability_delete_owner on public.sustainability
  for delete using (auth.uid() = usuario_id);