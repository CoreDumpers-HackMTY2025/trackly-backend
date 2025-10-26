"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = missionsRoutes;
const supabase_1 = require("../../plugins/supabase");
const validation_1 = require("../../utils/validation");
async function missionsRoutes(app) {
    // Listado de misiones activas
    app.get('/list', async (_req, reply) => {
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const { data, error } = await supabase_1.supabase.from('missions').select('*').eq('activa', true);
        if (error)
            return reply.status(500).send({ error: error.message });
        return { data };
    });
    // Marcar misión completada y sumar puntos (requiere auth)
    app.post('/complete', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const parsed = validation_1.MissionCompleteSchema.safeParse(req.body);
        if (!parsed.success)
            return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
        const { mission_id } = parsed.data;
        const { data: mission, error: mErr } = await supabase_1.supabase
            .from('missions')
            .select('id,recompensa')
            .eq('id', mission_id)
            .maybeSingle();
        if (mErr)
            return reply.status(500).send({ error: mErr.message });
        if (!mission)
            return reply.status(404).send({ error: 'Misión no encontrada' });
        const { error: mpErr } = await supabase_1.supabase.from('missions_progress').upsert({
            usuario_id,
            mission_id,
            progreso: 'completed',
            fecha: new Date().toISOString(),
        }, { onConflict: 'usuario_id,mission_id' });
        if (mpErr)
            return reply.status(500).send({ error: mpErr.message });
        const { data: lbRow, error: lbSelErr } = await supabase_1.supabase
            .from('leaderboard')
            .select('puntos,nivel')
            .eq('usuario_id', usuario_id)
            .maybeSingle();
        if (lbSelErr)
            return reply.status(500).send({ error: lbSelErr.message });
        const newPoints = (lbRow?.puntos ?? 0) + (mission?.recompensa ?? 0);
        const newLevel = Math.floor(newPoints / 100);
        const { error: lbUpErr } = await supabase_1.supabase
            .from('leaderboard')
            .upsert({ usuario_id, puntos: newPoints, nivel: newLevel }, { onConflict: 'usuario_id' });
        if (lbUpErr)
            return reply.status(500).send({ error: lbUpErr.message });
        return { status: 'ok', puntos: newPoints, nivel: newLevel };
    });
    // Progreso de misiones del usuario autenticado (requiere auth)
    app.get('/progress', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const { data, error } = await supabase_1.supabase
            .from('missions_progress')
            .select('*')
            .eq('usuario_id', usuario_id);
        if (error)
            return reply.status(500).send({ error: error.message });
        return { data };
    });
    // Endpoints adicionales aún en stub
    app.post('/achievements/unlock', async () => ({ status: 'ok' }));
    app.post('/streaks/update', async () => ({ status: 'ok' }));
    app.get('/streaks/status', async () => ({ data: {} }));
    app.get('/map/progress', async () => ({ data: {} }));
    app.get('/map/compete', async () => ({ data: [] }));
}
