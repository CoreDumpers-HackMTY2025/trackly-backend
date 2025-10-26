"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = forumRoutes;
const supabase_1 = require("../../plugins/supabase");
const validation_1 = require("../../utils/validation");
async function forumRoutes(app) {
    // Publicar post en el foro (requiere auth)
    app.post('/posts', async (req, reply) => {
        const usuario_id = req.user?.id;
        if (!usuario_id)
            return reply.status(401).send({ error: 'No autorizado' });
        if (!supabase_1.supabase)
            return reply.status(501).send({ error: 'Supabase no configurado' });
        const parsed = validation_1.ForumPostSchema.safeParse(req.body);
        if (!parsed.success)
            return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
        const payload = { ...parsed.data, usuario_id, fecha: new Date().toISOString() };
        const { data, error } = await supabase_1.supabase.from('forum_posts').insert(payload).select('*');
        if (error)
            return reply.status(500).send({ error: error.message });
        return { data };
    });
    // Chat de soporte (stub por ahora)
    app.post('/chat/support', async () => ({ status: 'ok' }));
}
