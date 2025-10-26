-- Supabase migration: perfiles y lecturas unificadas de usuario

-- 1) Tabla de perfil de usuario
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

-- 2) Patrones de movilidad (agregado por fecha)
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

-- 3) Actividad comercial (agregado por semana)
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

-- 4) Sostenibilidad (agregado por mes)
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

-- 5) Vista pública (campos no sensibles) para comunidad/leaderboard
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

-- 6) RLS: habilitar y políticas por propietario
alter table public.user_profile enable row level security;
alter table public.mobility_patterns enable row level security;
alter table public.commercial_activity enable row level security;
alter table public.sustainability enable row level security;

create policy if not exists user_profile_select_owner on public.user_profile
  for select using (auth.uid() = usuario_id);
create policy if not exists user_profile_insert_owner on public.user_profile
  for insert with check (auth.uid() = usuario_id);
create policy if not exists user_profile_update_owner on public.user_profile
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy if not exists user_profile_delete_owner on public.user_profile
  for delete using (auth.uid() = usuario_id);

create policy if not exists mobility_select_owner on public.mobility_patterns
  for select using (auth.uid() = usuario_id);
create policy if not exists mobility_insert_owner on public.mobility_patterns
  for insert with check (auth.uid() = usuario_id);
create policy if not exists mobility_update_owner on public.mobility_patterns
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy if not exists mobility_delete_owner on public.mobility_patterns
  for delete using (auth.uid() = usuario_id);

create policy if not exists commercial_select_owner on public.commercial_activity
  for select using (auth.uid() = usuario_id);
create policy if not exists commercial_insert_owner on public.commercial_activity
  for insert with check (auth.uid() = usuario_id);
create policy if not exists commercial_update_owner on public.commercial_activity
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy if not exists commercial_delete_owner on public.commercial_activity
  for delete using (auth.uid() = usuario_id);

create policy if not exists sustainability_select_owner on public.sustainability
  for select using (auth.uid() = usuario_id);
create policy if not exists sustainability_insert_owner on public.sustainability
  for insert with check (auth.uid() = usuario_id);
create policy if not exists sustainability_update_owner on public.sustainability
  for update using (auth.uid() = usuario_id) with check (auth.uid() = usuario_id);
create policy if not exists sustainability_delete_owner on public.sustainability
  for delete using (auth.uid() = usuario_id);

-- 7) Permisos de lectura de la vista pública
grant select on public.user_public_profile to anon, authenticated;