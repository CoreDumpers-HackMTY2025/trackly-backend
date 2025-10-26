import { FastifyInstance } from 'fastify';
import { supabase } from '../../plugins/supabase';
import { MissionCreateSchema, MissionUpdateSchema } from '../../utils/validation';

export default async function adminRoutes(app: FastifyInstance) {
  // Misiones CRUD
  app.get('/missions', async (_req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const { data, error } = await supabase.from('missions').select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  app.post('/missions', async (req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = MissionCreateSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
    const { data, error } = await supabase.from('missions').insert(parsed.data).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  app.put('/missions', async (req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = MissionUpdateSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
    const { id, ...changes } = parsed.data;
    const { data, error } = await supabase.from('missions').update(changes).eq('id', id).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  app.delete('/missions', async (req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const idRaw = (req.query as any)?.id ?? (req.body as any)?.id;
    const id = Number(idRaw);
    if (!id || Number.isNaN(id)) return reply.status(400).send({ error: 'id es requerido' });
    const { data, error } = await supabase.from('missions').delete().eq('id', id).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  // Resto de endpoints Admin aún en stub
  app.get('/events', async () => ({ data: [] }));
  app.post('/events', async () => ({ status: 'ok' }));
  app.put('/events', async () => ({ status: 'ok' }));
  app.delete('/events', async () => ({ status: 'ok' }));

  app.get('/users', async () => ({ data: [] }));
  app.post('/users', async () => ({ status: 'ok' }));
  app.put('/users', async () => ({ status: 'ok' }));
  app.delete('/users', async () => ({ status: 'ok' }));

  app.get('/rewards', async () => ({ data: [] }));
  app.post('/rewards', async () => ({ status: 'ok' }));
  app.put('/rewards', async () => ({ status: 'ok' }));
  app.delete('/rewards', async () => ({ status: 'ok' }));

  app.put('/map', async () => ({ status: 'ok' }));
  app.put('/leaderboard', async () => ({ status: 'ok' }));
}