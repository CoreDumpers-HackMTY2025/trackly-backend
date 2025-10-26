-- Seed de catálogo y perfiles demo para 30 usuarios existentes

-- 1) Catálogo de recompensas
insert into public.rewards_shop (id, nombre, precio) values
  (1, 'Descuento supermercado', 500),
  (2, 'Puntos taxi', 750),
  (3, 'Cupón cafetería', 300),
  (4, 'Mes gratis bici pública', 1200),
  (5, '2x1 cine', 900),
  (6, 'Suscripción gimnasio (semana)', 1500),
  (7, 'Créditos movilidad', 800),
  (8, 'Bonificación marketplace', 400),
  (9, 'Café gratis', 150),
  (10, 'Descuento ropa', 1000)
on conflict (id) do nothing;

-- 2) Base: tomar hasta 30 usuarios existentes
with base as (
  select id, row_number() over (order by created_at) as rn
  from auth.users
  order by created_at
  limit 30
)
-- 3) Leaderboard
insert into public.leaderboard (usuario_id, puntos, nivel)
select id,
       200 + ((rn * 97) % 5000),
       (rn % 20)
from base
on conflict (usuario_id) do update set puntos = excluded.puntos, nivel = excluded.nivel;

-- 4) Perfiles públicos
insert into public.user_profile (
  usuario_id, tipo, edad, genero, nickname, ciudad, intereses, lifestyle, consumo, tecnologia, is_public
)
select
  id,
  case when rn % 3 = 0 then 'eco' when rn % 3 = 1 then 'urbano' else 'mixto' end,
  18 + (rn % 43),
  case when rn % 2 = 0 then 'M' else 'F' end,
  'user_' || substr(id::text, 1, 6),
  case when rn % 5 = 0 then 'Barcelona' when rn % 5 = 1 then 'Madrid' when rn % 5 = 2 then 'Valencia' when rn % 5 = 3 then 'Sevilla' else 'Bilbao' end,
  case when rn % 4 = 0 then ARRAY['movilidad','sostenibilidad']
       when rn % 4 = 1 then ARRAY['tecnología','gaming']
       when rn % 4 = 2 then ARRAY['salud','deporte']
       else ARRAY['viajes','gastronomía'] end,
  jsonb_build_object('actividad', case when rn % 3 = 0 then 'alta' when rn % 3 = 1 then 'media' else 'baja' end),
  jsonb_build_object('preferencias', case when rn % 2 = 0 then 'local' else 'online' end),
  jsonb_build_object('uso_app', case when rn % 2 = 0 then 'diario' else 'semanal' end),
  true
from base
on conflict (usuario_id) do nothing;

-- 5) Movilidad: últimos 3 registros por usuario
insert into public.mobility_patterns (
  usuario_id, fecha, distancia_km, tiempo_transito_min, modo_top, trayectoria, lugares_frecuentes
)
select
  b.id,
  current_date - (i * 10),
  round(((b.rn * 1.5) + i * 2)::numeric, 2),
  20 + (b.rn % 40) + (i * 5),
  (ARRAY['bici','bus','metro','caminando','coche_compartido'])[1 + (b.rn + i) % 5],
  'A-B-C',
  ARRAY['oficina','supermercado','gimnasio']
from base b
cross join generate_series(0, 2) as i
on conflict do nothing;

-- 6) Actividad comercial: 4 semanas
insert into public.commercial_activity (
  usuario_id, semana_start, total, categorias_top, lugares_donde_mas_gasta
)
select
  b.id,
  current_date - (i * 7),
  round((50 + (b.rn % 100) + i * 10)::numeric, 2),
  ARRAY['supermercado','cafetería','ropa'],
  ARRAY['Mercado Central','Café Plaza','Boutique X']
from base b
cross join generate_series(0, 3) as i
on conflict do nothing;

-- 7) Sostenibilidad: 3 meses
insert into public.sustainability (
  usuario_id, mes_start, indice_sostenibilidad_general, huella_total_mes, agua_consumida_m3
)
select
  b.id,
  date_trunc('month', current_date) - (i * interval '1 month'),
  round((50 + (b.rn % 30) + i * 3)::numeric, 2),
  round((100 + (b.rn % 50) + i * 5)::numeric, 2),
  round((3 + (b.rn % 5) + i)::numeric, 2)
from base b
cross join generate_series(0, 2) as i
on conflict do nothing;

-- 8) Historial de recompensas: dos por usuario
insert into public.rewards_history (usuario_id, reward_id, estado)
select
  b.id,
  1 + ((b.rn * 3) % 10),
  case when b.rn % 2 = 0 then 'canjeado' else 'pendiente' end
from base b
union all
select
  b.id,
  1 + ((b.rn * 5) % 10),
  case when b.rn % 3 = 0 then 'pendiente' else 'canjeado' end
from base b;