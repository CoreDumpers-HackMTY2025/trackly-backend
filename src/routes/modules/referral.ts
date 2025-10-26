import { FastifyInstance } from 'fastify';
import { supabase } from '../../plugins/supabase';
import { ReferralInviteSchema } from '../../utils/validation';

export default async function referralRoutes(app: FastifyInstance) {
  // Crear invitación de referido (requiere auth)
  app.post('/invite', async (req, reply) => {
    const usuario_id = req.user?.id;
    if (!usuario_id) return reply.status(401).send({ error: 'No autorizado' });
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = ReferralInviteSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
    const payload = { ...parsed.data, usuario_id, fecha: new Date().toISOString(), estado: 'pendiente' };
    const { data, error } = await supabase.from('referrals').insert(payload).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  // Listar invitaciones y recompensas del usuario autenticado (requiere auth)
  app.get('/rewards', async (req, reply) => {
    const usuario_id = req.user?.id;
    if (!usuario_id) return reply.status(401).send({ error: 'No autorizado' });
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });

    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('usuario_id', usuario_id)
      .order('fecha', { ascending: false })
      .limit(200);
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });
}