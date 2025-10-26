import { FastifyInstance } from 'fastify';
import { supabase } from '../../plugins/supabase';
import { UrbanDataSchema, UrbanDataQuerySchema } from '../../utils/validation';

export default async function dataRoutes(app: FastifyInstance) {
  // Subida/reporte de datos urbanos (requiere auth)
  app.post('/urban', async (req, reply) => {
    const usuario_id = req.user?.id;
    if (!usuario_id) return reply.status(401).send({ error: 'No autorizado' });
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = UrbanDataSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Payload inválido', details: parsed.error.flatten() });
    const payload = { ...parsed.data, usuario_id, fecha: parsed.data.fecha ?? new Date().toISOString() };
    const { data, error } = await supabase.from('urban_data').insert(payload).select('*');
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  // Consulta/descarga de datos urbanos con filtros (auth requerida)
  app.get('/urban', async (req, reply) => {
    const usuario_id = req.user?.id;
    if (!usuario_id) return reply.status(401).send({ error: 'No autorizado' });
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = UrbanDataQuerySchema.safeParse(req.query);
    if (!parsed.success) return reply.status(400).send({ error: 'Query inválida', details: parsed.error.flatten() });
    const { tipo, zona } = parsed.data;

    let query = supabase.from('urban_data').select('*');
    if (tipo) query = query.eq('tipo', tipo);
    if (zona) query = query.eq('zona', zona);

    const { data, error } = await query.order('fecha', { ascending: false }).limit(1000);
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });
}