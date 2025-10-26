-- RESET TOTAL DE LA BASE DE DATOS (DOMINIO APP)
-- Ejecuta todo este script de una sola vez en el SQL Editor de Supabase.
-- No toca los esquemas/objetos internos como auth, storage, etc.

BEGIN;

-- 1) LIMPIEZA: DROP de vistas y tablas de dominio
DROP VIEW IF EXISTS public.user_public_profile CASCADE;

DROP TABLE IF EXISTS public.forum_posts CASCADE;
DROP TABLE IF EXISTS public.urban_data CASCADE;
DROP TABLE IF EXISTS public.hotspots CASCADE;
DROP TABLE IF EXISTS public.missions_progress CASCADE;
DROP TABLE IF EXISTS public.missions CASCADE;
DROP TABLE IF EXISTS public.rewards_history CASCADE;
DROP TABLE IF EXISTS public.rewards_shop CASCADE;
DROP TABLE IF EXISTS public.referrals CASCADE;
DROP TABLE IF EXISTS public.leaderboard CASCADE;
DROP TABLE IF EXISTS public.sustainability CASCADE;
DROP TABLE IF EXISTS public.commercial_activity CASCADE;
DROP TABLE IF EXISTS public.mobility_patterns CASCADE;
DROP TABLE IF EXISTS public.user_profile CASCADE;

-- 2) EXTENSIONES ÚTILES (opcionales)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 3) TABLAS PRINCIPALES
CREATE TABLE public.user_profile (
  usuario_id uuid PRIMARY KEY,
  nickname text DEFAULT 'Usuario',
  tipo text,
  edad int,
  genero text,
  ciudad text,
  intereses jsonb DEFAULT '[]',
  lifestyle jsonb DEFAULT '{}',
  consumo jsonb DEFAULT '{}',
  tecnologia jsonb DEFAULT '{}'
);

CREATE TABLE public.mobility_patterns (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  fecha timestamptz NOT NULL DEFAULT now(),
  trayectoria text,
  distancia_km numeric,
  tiempo_transito_min int,
  movilidad_top text,
  CONSTRAINT fk_mobility_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_mobility_usuario_fecha ON public.mobility_patterns(usuario_id, fecha DESC);

CREATE TABLE public.commercial_activity (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  semana_start date NOT NULL DEFAULT (date_trunc('week', now())::date),
  total numeric,
  categorias_top jsonb DEFAULT '[]',
  lugares_donde_mas_gasta jsonb DEFAULT '[]',
  CONSTRAINT fk_commercial_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_commercial_usuario_semana ON public.commercial_activity(usuario_id, semana_start DESC);

CREATE TABLE public.sustainability (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  mes_start date NOT NULL DEFAULT (date_trunc('month', now())::date),
  indice_sostenibilidad_general numeric,
  huella_total_mes numeric,
  agua_consumida_m3 numeric,
  CONSTRAINT fk_sustain_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sustain_usuario_mes ON public.sustainability(usuario_id, mes_start DESC);

CREATE TABLE public.leaderboard (
  usuario_id uuid PRIMARY KEY,
  puntos int NOT NULL DEFAULT 0,
  nivel int NOT NULL DEFAULT 0,
  CONSTRAINT fk_leader_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);

CREATE TABLE public.rewards_shop (
  id bigserial PRIMARY KEY,
  nombre text NOT NULL,
  descripcion text,
  precio numeric NOT NULL,
  activo boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_rewards_shop_activo_precio ON public.rewards_shop(activo, precio);

CREATE TABLE public.rewards_history (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  reward_id int NOT NULL REFERENCES public.rewards_shop(id) ON DELETE RESTRICT,
  fecha timestamptz NOT NULL DEFAULT now(),
  estado text NOT NULL DEFAULT 'pendiente',
  CONSTRAINT fk_rewards_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_rewards_history_usuario_fecha ON public.rewards_history(usuario_id, fecha DESC);

CREATE TABLE public.missions (
  id bigserial PRIMARY KEY,
  tipo text NOT NULL,
  titulo text NOT NULL,
  requisito text,
  recompensa int NOT NULL,
  activa boolean NOT NULL DEFAULT true
);

CREATE TABLE public.missions_progress (
  usuario_id uuid NOT NULL,
  mission_id int NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  progreso text NOT NULL,
  fecha timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, mission_id),
  CONSTRAINT fk_mission_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);

CREATE TABLE public.hotspots (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  lat numeric NOT NULL,
  lng numeric NOT NULL,
  tipo text NOT NULL,
  fecha timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_hotspot_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_hotspots_fecha ON public.hotspots(fecha DESC);

CREATE TABLE public.urban_data (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  tipo text NOT NULL,
  valor jsonb NOT NULL,
  zona text,
  fecha timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_urban_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_urban_tipo_fecha ON public.urban_data(tipo, fecha DESC);

CREATE TABLE public.forum_posts (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  contenido text NOT NULL,
  fecha timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_forum_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_forum_usuario_fecha ON public.forum_posts(usuario_id, fecha DESC);

CREATE TABLE public.referrals (
  id bigserial PRIMARY KEY,
  usuario_id uuid NOT NULL,
  referido_id text,
  fecha timestamptz NOT NULL DEFAULT now(),
  estado text NOT NULL DEFAULT 'pendiente',
  CONSTRAINT fk_referral_user FOREIGN KEY (usuario_id) REFERENCES public.user_profile(usuario_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_referrals_usuario_fecha ON public.referrals(usuario_id, fecha DESC);

-- 4) VISTA PÚBLICA (solo campos no sensibles)
WITH last_mob AS (
  SELECT DISTINCT ON (usuario_id) usuario_id, movilidad_top
  FROM public.mobility_patterns
  ORDER BY usuario_id, fecha DESC
), ranks AS (
  SELECT usuario_id, puntos, nivel, row_number() OVER (ORDER BY puntos DESC NULLS LAST) AS ranking
  FROM public.leaderboard
)
CREATE OR REPLACE VIEW public.user_public_profile AS
SELECT up.usuario_id,
       up.nickname,
       COALESCE(r.nivel, 0) AS nivel,
       r.ranking,
       up.ciudad,
       up.intereses,
       lm.movilidad_top
FROM public.user_profile up
LEFT JOIN ranks r ON r.usuario_id = up.usuario_id
LEFT JOIN last_mob lm ON lm.usuario_id = up.usuario_id;

-- 5) RLS: Habilitar y crear políticas
ALTER TABLE public.user_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mobility_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commercial_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sustainability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards_shop ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotspots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.urban_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

-- USER PROFILE
DROP POLICY IF EXISTS user_profile_public_read_for_view ON public.user_profile;
DROP POLICY IF EXISTS user_profile_select_owner ON public.user_profile;
DROP POLICY IF EXISTS user_profile_insert_owner ON public.user_profile;
DROP POLICY IF EXISTS user_profile_update_owner ON public.user_profile;
CREATE POLICY user_profile_public_read_for_view ON public.user_profile FOR SELECT USING (true);
CREATE POLICY user_profile_select_owner ON public.user_profile FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY user_profile_insert_owner ON public.user_profile FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());
CREATE POLICY user_profile_update_owner ON public.user_profile FOR UPDATE TO authenticated USING (usuario_id = auth.uid());

-- MOBILITY PATTERNS
DROP POLICY IF EXISTS mobility_public_read_for_view ON public.mobility_patterns;
DROP POLICY IF EXISTS mobility_select_owner ON public.mobility_patterns;
DROP POLICY IF EXISTS mobility_insert_owner ON public.mobility_patterns;
CREATE POLICY mobility_public_read_for_view ON public.mobility_patterns FOR SELECT USING (true);
CREATE POLICY mobility_select_owner ON public.mobility_patterns FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY mobility_insert_owner ON public.mobility_patterns FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- COMMERCIAL ACTIVITY
DROP POLICY IF EXISTS commercial_select_owner ON public.commercial_activity;
DROP POLICY IF EXISTS commercial_insert_owner ON public.commercial_activity;
CREATE POLICY commercial_select_owner ON public.commercial_activity FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY commercial_insert_owner ON public.commercial_activity FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- SUSTAINABILITY
DROP POLICY IF EXISTS sustainability_select_owner ON public.sustainability;
DROP POLICY IF EXISTS sustainability_insert_owner ON public.sustainability;
CREATE POLICY sustainability_select_owner ON public.sustainability FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY sustainability_insert_owner ON public.sustainability FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- LEADERBOARD (lectura pública, escritura por dueño)
DROP POLICY IF EXISTS leaderboard_public_read ON public.leaderboard;
DROP POLICY IF EXISTS leaderboard_upsert_owner ON public.leaderboard;
CREATE POLICY leaderboard_public_read ON public.leaderboard FOR SELECT USING (true);
CREATE POLICY leaderboard_upsert_owner ON public.leaderboard FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());
CREATE POLICY leaderboard_update_owner ON public.leaderboard FOR UPDATE TO authenticated USING (usuario_id = auth.uid());

-- REWARDS SHOP (lectura pública)
DROP POLICY IF EXISTS rewards_shop_public_read ON public.rewards_shop;
CREATE POLICY rewards_shop_public_read ON public.rewards_shop FOR SELECT USING (true);

-- REWARDS HISTORY (dueño)
DROP POLICY IF EXISTS rewards_history_select_owner ON public.rewards_history;
DROP POLICY IF EXISTS rewards_history_insert_owner ON public.rewards_history;
CREATE POLICY rewards_history_select_owner ON public.rewards_history FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY rewards_history_insert_owner ON public.rewards_history FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- MISSIONS (lectura pública solo activas)
DROP POLICY IF EXISTS missions_public_read_active_only ON public.missions;
CREATE POLICY missions_public_read_active_only ON public.missions FOR SELECT USING (activa = true);

-- MISSIONS PROGRESS (dueño)
DROP POLICY IF EXISTS missions_progress_select_owner ON public.missions_progress;
DROP POLICY IF EXISTS missions_progress_upsert_owner ON public.missions_progress;
CREATE POLICY missions_progress_select_owner ON public.missions_progress FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY missions_progress_upsert_owner ON public.missions_progress FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());
CREATE POLICY missions_progress_update_owner ON public.missions_progress FOR UPDATE TO authenticated USING (usuario_id = auth.uid());

-- HOTSPOTS (lectura pública, escritura por dueño)
DROP POLICY IF EXISTS hotspots_public_read ON public.hotspots;
DROP POLICY IF EXISTS hotspots_insert_owner ON public.hotspots;
CREATE POLICY hotspots_public_read ON public.hotspots FOR SELECT USING (true);
CREATE POLICY hotspots_insert_owner ON public.hotspots FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- URBAN DATA (lectura autenticada global, escritura por dueño)
DROP POLICY IF EXISTS urban_data_select_auth ON public.urban_data;
DROP POLICY IF EXISTS urban_data_insert_owner ON public.urban_data;
CREATE POLICY urban_data_select_auth ON public.urban_data FOR SELECT TO authenticated USING (true);
CREATE POLICY urban_data_insert_owner ON public.urban_data FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- FORUM POSTS (dueño)
DROP POLICY IF EXISTS forum_select_owner ON public.forum_posts;
DROP POLICY IF EXISTS forum_insert_owner ON public.forum_posts;
CREATE POLICY forum_select_owner ON public.forum_posts FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY forum_insert_owner ON public.forum_posts FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- REFERRALS (dueño)
DROP POLICY IF EXISTS referrals_select_owner ON public.referrals;
DROP POLICY IF EXISTS referrals_insert_owner ON public.referrals;
CREATE POLICY referrals_select_owner ON public.referrals FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY referrals_insert_owner ON public.referrals FOR INSERT TO authenticated WITH CHECK (usuario_id = auth.uid());

-- 6) PRIVILEGIOS
GRANT SELECT ON public.user_public_profile TO anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- 7) SEED: Datos mínimos coherentes con endpoints
-- Tomamos hasta 30 usuarios de auth.users
WITH u AS (
  SELECT id AS usuario_id, COALESCE(raw_user_meta_data->>'nickname', 'Usuario') AS nickname
  FROM auth.users
  ORDER BY created_at
  LIMIT 30
)
INSERT INTO public.user_profile(usuario_id, nickname, tipo, edad, genero, ciudad, intereses)
SELECT usuario_id,
       nickname,
       'Padre', 30 + (row_number() OVER () % 15),
       CASE WHEN (row_number() OVER () % 2) = 0 THEN 'Masculino' ELSE 'Femenino' END,
       'CiudadX',
       '[]'::jsonb
FROM u
ON CONFLICT (usuario_id) DO NOTHING;

-- Leaderboard inicial
INSERT INTO public.leaderboard(usuario_id, puntos, nivel)
SELECT usuario_id,
       (row_number() OVER () * 10),
       floor((row_number() OVER () * 10) / 100)
FROM u
ON CONFLICT (usuario_id) DO UPDATE SET puntos = EXCLUDED.puntos, nivel = EXCLUDED.nivel;

-- Catálogo de recompensas
INSERT INTO public.rewards_shop(nombre, descripcion, precio, activo) VALUES
  ('Descuento en café', '10% descuento', 50, true),
  ('Cupon supermercado', 'Cupón MXN 100', 100, true),
  ('Membresía gimnasio 1 semana', 'Acceso ilimitado', 200, true),
  ('Tarjeta transporte 1 día', 'Recarga diaria', 75, true),
  ('Kit ecológico', 'Botella + bolsa reutilizable', 150, true)
ON CONFLICT DO NOTHING;

-- Historial de recompensas (2 por usuario)
INSERT INTO public.rewards_history(usuario_id, reward_id, estado)
SELECT usuario_id, (1 + (row_number() OVER () % 5)), 'pendiente'
FROM u;
INSERT INTO public.rewards_history(usuario_id, reward_id, estado)
SELECT usuario_id, (1 + ((row_number() OVER () + 1) % 5)), 'aprobado'
FROM u;

-- Movilidad: último registro
INSERT INTO public.mobility_patterns(usuario_id, trayectoria, distancia_km, tiempo_transito_min, movilidad_top)
SELECT usuario_id, 'Casa → Trabajo → Casa', 12.5, 90, 'Bicicleta'
FROM u;

-- Comercial: última semana
INSERT INTO public.commercial_activity(usuario_id, total, categorias_top, lugares_donde_mas_gasta)
SELECT usuario_id, 870,
       '["Alimentos","Transporte"]'::jsonb,
       '["Supermercado","Restaurantes"]'::jsonb
FROM u;

-- Sostenibilidad: último mes
INSERT INTO public.sustainability(usuario_id, indice_sostenibilidad_general, huella_total_mes, agua_consumida_m3)
SELECT usuario_id, 0.62, 128, 6.7
FROM u;

-- Hotspots: uno por usuario
INSERT INTO public.hotspots(usuario_id, lat, lng, tipo)
SELECT usuario_id, 19.4326 + (row_number() OVER () * 0.001), -99.1332, 'punto'
FROM u;

-- Urban data: 2 por usuario
INSERT INTO public.urban_data(usuario_id, tipo, valor, zona)
SELECT usuario_id, 'ruido', '{"db":65}'::jsonb, 'Centro'
FROM u;
INSERT INTO public.urban_data(usuario_id, tipo, valor, zona)
SELECT usuario_id, 'trafico', '{"nivel":"medio"}'::jsonb, 'Centro'
FROM u;

-- Foro: 1 post por usuario
INSERT INTO public.forum_posts(usuario_id, contenido)
SELECT usuario_id, 'Hola comunidad!'
FROM u;

-- Misiones: 3 disponibles
INSERT INTO public.missions(tipo, titulo, requisito, recompensa, activa) VALUES
  ('movilidad', 'Usa bicicleta 3 días', 'Registra viajes', 20, true),
  ('consumo', 'Compra eco-amigable', 'Ticket verificado', 30, true),
  ('comunidad', 'Publica un consejo', 'Post en foro', 15, true)
ON CONFLICT DO NOTHING;

COMMIT;