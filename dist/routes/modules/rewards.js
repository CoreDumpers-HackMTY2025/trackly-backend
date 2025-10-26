"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = rewardsRoutes;
const supabase_1 = require("../../plugins/supabase");
const validation_1 = require("../../utils/validation");
async function rewardsRoutes(app) {
    // Catálogo visible sin auth
    app.get('/shop', async (_req, reply) => {
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const { data, error } = await supabase_1.supabase.from('rewards_shop').select('*').order('precio', { ascending: true });
        if (error)
            return reply.status(500).send({ error: error.message });
        return { data };
    });
    // Canje de recompensa (requiere auth)
    app.post('/redeem', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const parsed = validation_1.RewardRedeemSchema.safeParse(req.body);
        if (!parsed.success)
            return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
        const payload = { ...parsed.data, usuario_id, fecha: new Date().toISOString(), estado: 'pendiente' };
        const { data, error } = await supabase_1.supabase.from('rewards_history').insert(payload).select('*');
        if (error)
            return reply.status(500).send({ error: error.message });
        return { data };
    });
    // Historial de canjes (requiere auth)
    app.get('/history', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const parsed = validation_1.RewardsHistoryQuerySchema.safeParse(req.query);
        if (!parsed.success)
            return reply.status(400).send({ error: 'Query inválida', details: parsed.error.flatten() });
        let query = supabase_1.supabase.from('rewards_history').select('*').eq('usuario_id', usuario_id);
        if (parsed.data.estado)
            query = query.eq('estado', parsed.data.estado);
        const { data, error } = await query.order('fecha', { ascending: false });
        if (error)
            return reply.status(500).send({ error: error.message });
        return { data };
    });
}
