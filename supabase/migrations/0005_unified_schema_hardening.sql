-- 0005: Unified schema hardening, UUID normalization, RLS fixes, public view compatibility

-- Ensure required tables exist (aligns with 0002 definitions)
create table if not exists public.user_profile (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  tipo text,
  edad int,
  genero text,
  nickname text,
  ciudad text,
  intereses text[],
  lifestyle jsonb,
  consumo jsonb,
  tecnologia jsonb,
  is_public boolean default true not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_user_profile_ciudad on public.user_profile(ciudad);

create table if not exists public.mobility_patterns (
  id bigserial primary key,
  usuario_id uuid references auth.users(id) on delete cascade,
  fecha date not null,
  distancia_km numeric,
  tiempo_transito_min int,
  modo_top text,
  trayectoria text,
  lugares_frecuentes text[],
  created_at timestamptz default now()
);
create index if not exists idx_mobility_usuario_fecha on public.mobility_patterns(usuario_id, fecha desc);

create table if not exists public.commercial_activity (
  id bigserial primary key,
  usuario_id uuid references auth.users(id) on delete cascade,
  semana_start date not null,
  total numeric,
  categorias_top text[],
  lugares_donde_mas_gasta text[],
  created_at timestamptz default now()
);
create index if not exists idx_commercial_usuario_semana on public.commercial_activity(usuario_id, semana_start desc);

create table if not exists public.sustainability (
  id bigserial primary key,
  usuario_id uuid references auth.users(id) on delete cascade,
  mes_start date not null,
  indice_sostenibilidad_general numeric,
  huella_total_mes numeric,
  agua_consumida_m3 numeric,
  created_at timestamptz default now()
);
create index if not exists idx_sustainability_usuario_mes on public.sustainability(usuario_id, mes_start desc);

create table if not exists public.leaderboard (
  usuario_id uuid primary key references auth.users(id) on delete cascade,
  puntos int not null default 0,
  nivel int not null default 0
);

create table if not exists public.rewards_shop (
  id int primary key,
  nombre text not null,
  precio numeric
);
create index if not exists idx_rewards_shop_precio on public.rewards_shop(precio);

create table if not exists public.rewards_history (
  id bigserial primary key,
  usuario_id uuid not null references auth.users(id) on delete cascade,
  reward_id int not null references public.rewards_shop(id) on delete restrict,
  estado text not null default 'pendiente',
  fecha timestamptz not null default now()
);

-- Normalize column types to UUID where necessary (idempotent with exception guards)
-- user_profile
do $$ begin
  alter table public.user_profile alter column usuario_id type uuid using usuario_id::uuid;
exception when others then null; end $$;
-- mobility_patterns
do $$ begin
  alter table public.mobility_patterns alter column usuario_id type uuid using usuario_id::uuid;
exception when others then null; end $$;
-- commercial_activity
do $$ begin
  alter table public.commercial_activity alter column usuario_id type uuid using usuario_id::uuid;
exception when others then null; end $$;
-- sustainability
do $$ begin
  alter table public.sustainability alter column usuario_id type uuid using usuario_id::uuid;
exception when others then null; end $$;
-- rewards_history
do $$ begin
  alter table public.rewards_history alter column usuario_id type uuid using usuario_id::uuid;
exception when others then null; end $$;
-- leaderboard: drop/re-add PK if necessary, then normalize type
alter table public.leaderboard drop constraint if exists leaderboard_pkey;
do $$ begin
  alter table public.leaderboard alter column usuario_id type uuid using usuario_id::uuid;
exception when others then null; end $$;
do $$ begin
  alter table public.leaderboard add primary key (usuario_id);
exception when others then null; end $$;

-- Ensure FK constraints to auth.users
do $$ begin
  alter table public.user_profile drop constraint if exists user_profile_usuario_id_fkey;
  alter table public.user_profile add foreign key (usuario_id) references auth.users(id) on delete cascade;
exception when others then null; end $$;
do $$ begin
  alter table public.mobility_patterns drop constraint if exists mobility_patterns_usuario_id_fkey;
  alter table public.mobility_patterns add foreign key (usuario_id) references auth.users(id) on delete cascade;
exception when others then null; end $$;
do $$ begin
  alter table public.commercial_activity drop constraint if exists commercial_activity_usuario_id_fkey;
  alter table public.commercial_activity add foreign key (usuario_id) references auth.users(id) on delete cascade;
exception when others then null; end $$;
do $$ begin
  alter table public.sustainability drop constraint if exists sustainability_usuario_id_fkey;
  alter table public.sustainability add foreign key (usuario_id) references auth.users(id) on delete cascade;
exception when others then null; end $$;
do $$ begin
  alter table public.leaderboard drop constraint if exists leaderboard_usuario_id_fkey;
  alter table public.leaderboard add foreign key (usuario_id) references auth.users(id) on delete cascade;
exception when others then null; end $$;

do $$ begin
  alter table public.rewards_shop add column if not exists precio numeric;
exception when others then null; end $$;

-- RLS: enable and recreate owner policies; add public-read policies for view compatibility
alter table public.user_profile enable row level security;
alter table public.mobility_patterns enable row level security;
alter table public.commercial_activity enable row level security;
alter table public.sustainability enable row level security;
alter table public.rewards_history enable row level security;

-- user_profile policies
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
-- public read policy to support public view
drop policy if exists user_profile_select_public on public.user_profile;
create policy user_profile_select_public on public.user_profile
  for select using (is_public = true);

-- mobility_patterns policies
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
-- public read policy tied to user_profile.is_public for view
drop policy if exists mobility_select_public on public.mobility_patterns;
create policy mobility_select_public on public.mobility_patterns
  for select using (
    exists (
      select 1 from public.user_profile up
      where up.usuario_id = mobility_patterns.usuario_id
        and up.is_public = true
    )
  );

-- commercial_activity policies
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

-- sustainability policies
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

-- rewards_history policies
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

-- Public view (align with 0002) and grants
create or replace view public.user_public_profile as
select
  up.usuario_id,
  up.nickname,
  up.ciudad,
  up.intereses,
  lb.nivel,
  lb.ranking,
  m.modo_top as movilidad_top
from public.user_profile up
left join (
  select usuario_id, puntos, nivel,
         rank() over (order by puntos desc) as ranking
  from public.leaderboard
) lb on lb.usuario_id = up.usuario_id
left join lateral (
  select modo_top
  from public.mobility_patterns mp
  where mp.usuario_id = up.usuario_id
  order by mp.fecha desc
  limit 1
) m on true
where up.is_public = true;

grant select on public.user_public_profile to anon, authenticated;