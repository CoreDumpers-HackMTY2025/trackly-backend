"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = userRoutes;
const supabase_1 = require("../../plugins/supabase");
async function userRoutes(app) {
    // 1) Perfil completo del usuario (LECTURA GLOBAL unificada)
    app.get('/full-profile', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        // Perfil base
        const { data: up, error: upErr } = await supabase_1.supabase
            .from('user_profile')
            .select('tipo,edad,genero,lifestyle,consumo,tecnologia')
            .eq('usuario_id', usuario_id)
            .maybeSingle();
        if (upErr)
            return reply.status(500).send({ error: upErr.message });
        // Movilidad (último registro)
        const { data: mobRows, error: mobErr } = await supabase_1.supabase
            .from('mobility_patterns')
            .select('trayectoria')
            .eq('usuario_id', usuario_id)
            .order('fecha', { ascending: false })
            .limit(1);
        if (mobErr)
            return reply.status(500).send({ error: mobErr.message });
        const movilidad = { trayectoria: mobRows?.[0]?.trayectoria ?? null };
        // Actividad comercial (última semana)
        const { data: comRows, error: comErr } = await supabase_1.supabase
            .from('commercial_activity')
            .select('lugares_donde_mas_gasta')
            .eq('usuario_id', usuario_id)
            .order('semana_start', { ascending: false })
            .limit(1);
        if (comErr)
            return reply.status(500).send({ error: comErr.message });
        const commercial_activity = { lugares_donde_mas_gasta: comRows?.[0]?.lugares_donde_mas_gasta ?? [] };
        // Sostenibilidad (último mes)
        const { data: susRows, error: susErr } = await supabase_1.supabase
            .from('sustainability')
            .select('indice_sostenibilidad_general')
            .eq('usuario_id', usuario_id)
            .order('mes_start', { ascending: false })
            .limit(1);
        if (susErr)
            return reply.status(500).send({ error: susErr.message });
        const sustainability = { indice_sostenibilidad_general: susRows?.[0]?.indice_sostenibilidad_general ?? null };
        const profile = {
            tipo: up?.tipo ?? null,
            edad: up?.edad ?? null,
            genero: up?.genero ?? null,
        };
        const lifestyle = up?.lifestyle ?? {};
        const consumo = up?.consumo ?? {};
        const tecnologia = up?.tecnologia ?? {};
        return {
            profile,
            lifestyle,
            consumo,
            tecnologia,
            movilidad,
            commercial_activity,
            sustainability,
        };
    });
    // 2) Dashboard resumido del usuario (optimizado para velocidad)
    app.get('/dashboard', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        // Nombre (nickname)
        const { data: prof, error: profErr } = await supabase_1.supabase
            .from('user_profile')
            .select('nickname')
            .eq('usuario_id', usuario_id)
            .maybeSingle();
        if (profErr)
            return reply.status(500).send({ error: profErr.message });
        const nombre = prof?.nickname ?? 'Usuario';
        // Movilidad del día (último)
        const { data: mobRows, error: mobErr } = await supabase_1.supabase
            .from('mobility_patterns')
            .select('distancia_km,tiempo_transito_min')
            .eq('usuario_id', usuario_id)
            .order('fecha', { ascending: false })
            .limit(1);
        if (mobErr)
            return reply.status(500).send({ error: mobErr.message });
        const movilidad_dia = {
            distancia_km: mobRows?.[0]?.distancia_km ?? 0,
            tiempo_transito_min: mobRows?.[0]?.tiempo_transito_min ?? 0,
        };
        // Compras de la semana (último)
        const { data: comRows, error: comErr } = await supabase_1.supabase
            .from('commercial_activity')
            .select('total,categorias_top')
            .eq('usuario_id', usuario_id)
            .order('semana_start', { ascending: false })
            .limit(1);
        if (comErr)
            return reply.status(500).send({ error: comErr.message });
        const compras_semana = {
            total: comRows?.[0]?.total ?? 0,
            categorias_top: comRows?.[0]?.categorias_top ?? [],
        };
        // Sostenibilidad (último mes)
        const { data: susRows, error: susErr } = await supabase_1.supabase
            .from('sustainability')
            .select('huella_total_mes,agua_consumida_m3')
            .eq('usuario_id', usuario_id)
            .order('mes_start', { ascending: false })
            .limit(1);
        if (susErr)
            return reply.status(500).send({ error: susErr.message });
        const sustentabilidad = {
            huella_total_mes: susRows?.[0]?.huella_total_mes ?? 0,
            agua_consumida_m3: susRows?.[0]?.agua_consumida_m3 ?? 0,
        };
        // Progreso (desde leaderboard)
        const { data: lbRow, error: lbErr } = await supabase_1.supabase
            .from('leaderboard')
            .select('puntos,nivel')
            .eq('usuario_id', usuario_id)
            .maybeSingle();
        if (lbErr)
            return reply.status(500).send({ error: lbErr.message });
        const porcentaje_progreso = lbRow?.puntos != null ? Math.min(100, Math.round(lbRow.puntos % 100)) : 0;
        // Recompensas recientes (nombres)
        const { data: histRows, error: histErr } = await supabase_1.supabase
            .from('rewards_history')
            .select('reward_id')
            .eq('usuario_id', usuario_id)
            .order('fecha', { ascending: false })
            .limit(5);
        if (histErr)
            return reply.status(500).send({ error: histErr.message });
        const ids = (histRows ?? []).map((r) => r.reward_id).filter((id) => id != null);
        let recompensas = [];
        if (ids.length > 0) {
            const { data: shopRows, error: shopErr } = await supabase_1.supabase
                .from('rewards_shop')
                .select('id,nombre')
                .in('id', ids);
            if (shopErr)
                return reply.status(500).send({ error: shopErr.message });
            const nameMap = new Map((shopRows ?? []).map((r) => [r.id, r.nombre]));
            recompensas = ids.map((id) => nameMap.get(id) ?? `Recompensa ${id}`);
        }
        return {
            nombre,
            porcentaje_progreso,
            movilidad_dia,
            compras_semana,
            sustentabilidad,
            recompensas,
        };
    });
    // 3) Vista pública del perfil (no sensible, útil para comunidad/leaderboard)
    app.get('/public-view', async (req, reply) => {
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const userId = req.query?.userId ?? req.user?.id;
        if (!userId)
            return reply.status(400).send({ error: 'userId es requerido' });
        const { data, error } = await supabase_1.supabase
            .from('user_public_profile')
            .select('usuario_id,nickname,nivel,ranking,ciudad,intereses,movilidad_top')
            .eq('usuario_id', userId)
            .maybeSingle();
        if (error)
            return reply.status(500).send({ error: error.message });
        if (!data)
            return reply.status(404).send({ error: 'Perfil no encontrado' });
        return {
            nickname: data.nickname,
            nivel: data.nivel ?? 0,
            ranking: data.ranking ?? null,
            ciudad: data.ciudad ?? null,
            intereses: data.intereses ?? [],
            movilidad_top: data.movilidad_top ?? null,
            ref: userId,
        };
    });
}
