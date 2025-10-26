"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = authRoutes;
const supabase_1 = require("../../plugins/supabase");
async function authRoutes(app) {
    app.post('/register', async (req, reply) => {
        if (!supabase_1.supabase) {
            return reply.status(501).send({ error: 'Supabase no configurado' });
        }
        // TODO: Implementar registro real usando supabase.auth.admin
        return { message: 'stub register' };
    });
    app.post('/login', async (_req, _reply) => {
        // Normalmente el login se gestiona desde el cliente con Supabase Auth
        return { message: 'stub login' };
    });
    app.post('/logout', async () => ({ message: 'stub logout' }));
    app.post('/refresh', async () => ({ message: 'stub refresh' }));
    app.get('/profile', async () => ({ message: 'stub profile' }));
    app.put('/profile', async () => ({ message: 'stub profile update' }));
}
