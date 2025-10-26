
# 📲 Documento de Requerimientos Backend/API + Panel Trackly v2025

---

## 1. Generalidades

- **Stack Backend:** Node.js (Express/Fastify + Supabase/PostgreSQL como DB principal)
- **API RESTful** para web/mobile + WebSocket/Socket.io para eventos en tiempo real.
- **Supabase Auth:** para registro y login integrado (mail/social)
- **Gamificación:** niveles, puntos, misiones, camino visual tipo Candy Crush
- **IoT/Data Collection:** integración con dispositivos, redes comunitarias y fuentes urbanas para recolectar y procesar datos.

---

## 2. Endpoints API Principales

### Autenticación y Usuarios
- `POST /auth/register` — Registro (correo, oauth, móvil)
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh`
- `GET/PUT /user/profile` — Consulta o edición de perfil y consentimientos granulares

### Gamificación: Niveles, Misiones y Camino
- `GET /missions/list` — Misiones activas (diarias, semanales, eventos)
- `POST /missions/complete` — Marcar misión completada, sumar puntos/nivel
- `GET /missions/progress`
- `POST /achievements/unlock` — Desbloquear logros/hitos
- `POST /streaks/update` — Actualizar racha diaria/semanal
- `GET /streaks/status`
- `GET /map/progress` — Camino visual (avance de usuario por nodos/mapas)
- `GET /map/compete` — Ver otros competidores/amigos en el mismo tramo

### Recolección IoT/Big Data Urban
- `POST /hotspots/scan` — Registrar/redescubrir hotspots & IoT
- `POST /hotspots/add` — Añadir nuevo punto comunitario
- `GET /hotspots/list` — Listado/mapa global
- `POST /data/urban` — Subida/reporte de datos urbanos desde app móvil/IoT
- `GET /data/urban` — Consulta/descarga (admins/reportes/usuarios avanzados)

### Recompensas, Tienda y Monetización
- `GET /rewards/shop` — Catálogo recompensas (cash, tarjetas, datos, premium)
- `POST /rewards/redeem` — Canjeo de puntos/monedas por premios
- `GET /rewards/history` — Historial de canjes y premios
- `POST /referral/invite` — Generar/invitar referidos
- `GET /referral/rewards` — Consulta/entrega de recompensas por referidos

### Comunidad y Rankings
- `GET /leaderboard/global` — Ranking global (puntos/nivel/logros)
- `GET /leaderboard/friends` — Ranking entre amigos/referidos/zona
- `POST /forum/posts` — Foro colaborativo, publicación/comentario
- `POST /chat/support` — Chat con soporte/admin

### Panel Admin (Seguridad y CRUD)
- `GET/POST/PUT/DELETE /admin/missions` — Gestión de misiones
- `GET/POST/PUT/DELETE /admin/events` — Gestión de eventos especiales
- `GET/POST/PUT/DELETE /admin/users` — Gestión y edición de usuarios, roles
- `GET/POST/PUT/DELETE /admin/rewards` — Catálogo de recompensas
- `PUT /admin/map` — Edición de nodos/mapa del camino Trackly
- `PUT /admin/leaderboard` — Moderación ranking y reportes

### Seguridad y Privacidad
- `GET /privacy/policy` — Consulta/edición aviso legal
- `PUT /privacy/update` — Configuración granular datos compartidos/privacidad
- `GET /privacy/download` — Descarga/borrado de datos personales

---

## 3. Esquema de Base de Datos Sugerido

users: id, email, nombre, avatar, nivel, puntos, tipo, premium, referidos, consentimientos
missions: id, tipo, título, requisito, recompensa, activa
missions_progress: usuario_id, misión_id, progreso, fecha
map_progress: usuario_id, nivel_actual, nodos_desbloqueados, posición
hotspots: id, lat, lng, tipo, usuario_id, fecha
urban_data: id, tipo, valor, usuario_id, zona, fecha
leaderboard: usuario_id, puntos, nivel
rewards_shop: id, nombre, tipo, costo, activa
rewards_history: usuario_id, reward_id, fecha
forum_posts: id, usuario_id, contenido, fecha
referrals: usuario_id, referido_id, fecha, recompensa
events: id, nombre, tipo, fechas, recompensa_especial

text

---

## 4. Archivos Clave del Panel Admin (Next.js + Supabase)

- `src/pages/dashboard/page.tsx` — Dashboard general KPIs usuarios
- `src/pages/users/page.tsx` — Gestion/crud usuarios y perfiles
- `src/pages/missions/page.tsx` — Administración de misiones y retos
- `src/pages/rewards/page.tsx` — Tienda digital y catálogo premios
- `src/pages/data/page.tsx` — Analytics urbanos, mapas, exportación datasets
- `src/pages/hotspots/page.tsx` — Control/mapa de hotspots IoT
- `src/pages/events/page.tsx` — Gestión eventos, colaboraciones, comunidad
- `src/pages/forum/page.tsx` — Moderación foro/tips
- `src/pages/layout.tsx` — Layout/navegación UI
- `src/globals.css` — Estilos visuales globales

---

## 5. Integración con Flutter (mobile)

- Consumir todos los endpoints REST y Websockets principales.
- Funcionalidad: Registro/login, misiones y camino visual, mapas y hotspots, tienda/recompensas, comunidad, notificaciones.
- Modular: separa widgets por panel, misiones, tienda y mapa.

---

## 6. Notas de Seguridad y Escalabilidad

- Autenticación JWT, roles de usuario (admin/normal).
- Testeos automáticos (Jest/Supertest).
- Escalabilidad vía Supabase Functions y WebSocket para gamificación/eventos.

---