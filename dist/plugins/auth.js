"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAuthHook = registerAuthHook;
exports.requireAuth = requireAuth;
exports.requireAdmin = requireAdmin;
exports.getUserId = getUserId;
const supabase_1 = require("./supabase");
function registerAuthHook(app) {
    app.addHook('preHandler', async (req) => {
        try {
            req.user = null;
            req.token = null;
            if (!supabase_1.supabase)
                return; // sin supabase, no autenticación
            const authHeader = req.headers['authorization'] || req.headers['Authorization'];
            if (!authHeader || Array.isArray(authHeader))
                return;
            const prefix = 'Bearer ';
            if (!authHeader.startsWith(prefix))
                return;
            const token = authHeader.slice(prefix.length).trim();
            if (!token)
                return;
            req.token = token;
            const { data, error } = await supabase_1.supabase.auth.getUser(token);
            if (error || !data?.user) {
                req.user = null;
                return;
            }
            req.user = data.user;
        }
        catch (_) {
            // no-op: autenticación best-effort
            req.user = null;
            req.token = null;
        }
    });
}
async function requireAuth(req, reply) {
    if (!req.user) {
        return reply.status(401).send({ error: 'No autorizado' });
    }
}
async function requireAdmin(req, reply) {
    if (!req.user) {
        return reply.status(401).send({ error: 'No autorizado' });
    }
    const meta = req.user.app_metadata ?? {};
    const userMeta = req.user.user_metadata ?? {};
    const role = req.user.role;
    const roles = [
        ...(Array.isArray(meta?.roles) ? meta.roles : meta?.role ? [meta.role] : []),
        ...(Array.isArray(userMeta?.roles) ? userMeta.roles : userMeta?.role ? [userMeta.role] : []),
        ...(role ? [role] : []),
    ];
    const isAdmin = roles.includes('admin');
    if (!isAdmin) {
        return reply.status(403).send({ error: 'Rol admin requerido' });
    }
}
function getUserId(req) {
    return req.user?.id;
}
