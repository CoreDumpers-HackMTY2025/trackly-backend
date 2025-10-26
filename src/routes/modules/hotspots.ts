import { FastifyInstance } from 'fastify';
import { supabase } from '../../plugins/supabase';
import { HotspotSchema } from '../../utils/validation';

export default async function hotspotsRoutes(app: FastifyInstance) {
  // Registrar escaneo/redescubrimiento de hotspot
  app.post('/scan', async (req, reply) => {
    const usuario_id = req.user?.id;
    if (!usuario_id) return reply.status(401).send({ error: 'No autorizado' });
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = HotspotSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
    const payload = { ...parsed.data, usuario_id, fecha: parsed.data.fecha ?? new Date().toISOString() };
    const { data, error } = await supabase.from('hotspots').insert(payload).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  // Añadir nuevo punto comunitario
  app.post('/add', async (req, reply) => {
    const usuario_id = req.user?.id;
    if (!usuario_id) return reply.status(401).send({ error: 'No autorizado' });
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = HotspotSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
    const payload = { ...parsed.data, usuario_id, fecha: parsed.data.fecha ?? new Date().toISOString() };
    const { data, error } = await supabase.from('hotspots').insert(payload).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  // Listado global/mapa de hotspots
  app.get('/list', async (_req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const { data, error } = await supabase.from('hotspots').select('*').order('fecha', { ascending: false }).limit(500);
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });
}