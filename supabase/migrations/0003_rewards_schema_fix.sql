-- Fix de esquema para recompensas: asegurar columna "precio" y tablas requeridas

-- 1) rewards_shop: crear si no existe y garantizar columna precio
create table if not exists public.rewards_shop (
  id int primary key,
  nombre text not null,
  precio numeric
);
-- Para tablas ya existentes sin la columna, añadirla idempotentemente
alter table public.rewards_shop add column if not exists precio numeric;
create index if not exists idx_rewards_shop_precio on public.rewards_shop(precio);

-- 2) rewards_history: crear si no existe y habilitar RLS por propietario
create table if not exists public.rewards_history (
  id bigserial primary key,
  usuario_id uuid not null references auth.users(id) on delete cascade,
  reward_id int not null references public.rewards_shop(id) on delete restrict,
  estado text not null default 'pendiente',
  fecha timestamptz not null default now()
);

alter table public.rewards_history enable row level security;
-- recrear políticas sin "IF NOT EXISTS"
drop policy if exists rewards_history_select_owner on public.rewards_history;
create policy rewards_history_select_owner on public.rewards_history
  for select using (auth.uid() = usuario_id);
drop policy if exists rewards_history_insert_owner on public.rewards_history;
create policy rewards_history_insert_owner on public.rewards_history
  for insert with check (auth.uid() = usuario_id);
drop policy if exists rewards_history_update_owner on public.rewards_history;
create policy rewards_history_update_owner on public.rewards_history
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
drop policy if exists rewards_history_delete_owner on public.rewards_history;
create policy rewards_history_delete_owner on public.rewards_history
  for delete using (auth.uid() = usuario_id);

create index if not exists idx_rewards_history_usuario_fecha on public.rewards_history(usuario_id, fecha desc);

-- 3) leaderboard: crear si no existe (usado por ranking y progreso)
create table if not exists public.leaderboard (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  puntos int not null default 0,
  nivel int not null default 0
);