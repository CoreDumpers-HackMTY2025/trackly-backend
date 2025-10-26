import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

declare module 'fastify' {
  interface FastifyRequest {
    user?: User | null;
    token?: string | null;
  }
}

export function registerAuthHook(app: FastifyInstance) {
  app.addHook('preHandler', async (req) => {
    try {
      req.user = null;
      req.token = null;
      if (!supabase) return; // sin supabase, no autenticación
      const authHeader = req.headers['authorization'] || req.headers['Authorization'];
      if (!authHeader || Array.isArray(authHeader)) return;
      const prefix = 'Bearer ';
      if (!authHeader.startsWith(prefix)) return;
      const token = authHeader.slice(prefix.length).trim();
      if (!token) return;
      req.token = token;
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) {
        req.user = null;
        return;
      }
      req.user = data.user;
    } catch (_) {
      // no-op: autenticación best-effort
      req.user = null;
      req.token = null;
    }
  });
}

export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  if (!req.user) {
    return reply.status(401).send({ error: 'No autorizado' });
  }
}

export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  if (!req.user) {
    return reply.status(401).send({ error: 'No autorizado' });
  }
  const meta: any = (req.user as any).app_metadata ?? {};
  const userMeta: any = (req.user as any).user_metadata ?? {};
  const role: string | undefined = (req.user as any).role;
  const roles: string[] = [
    ...(Array.isArray(meta?.roles) ? meta.roles : meta?.role ? [meta.role] : []),
    ...(Array.isArray(userMeta?.roles) ? userMeta.roles : userMeta?.role ? [userMeta.role] : []),
    ...(role ? [role] : []),
  ];
  const isAdmin = roles.includes('admin');
  if (!isAdmin) {
    return reply.status(403).send({ error: 'Rol admin requerido' });
  }
}

export function getUserId(req: FastifyRequest): string | undefined {
  return req.user?.id;
}