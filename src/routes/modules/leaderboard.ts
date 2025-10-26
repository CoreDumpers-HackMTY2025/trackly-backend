import { FastifyInstance } from 'fastify';
import { supabase } from '../../plugins/supabase';
import { LeaderboardFriendsQuerySchema } from '../../utils/validation';

export default async function leaderboardRoutes(app: FastifyInstance) {
  // Ranking global por puntos
  app.get('/global', async (_req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .order('puntos', { ascending: false })
      .limit(100);
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });

  // Ranking entre amigos (lista de IDs en query ?ids=1,2,3)
  app.get('/friends', async (req, reply) => {
    if (!supabase) return reply.status(501).send({ error: 'Supabase no configurado' });
    const parsed = LeaderboardFriendsQuerySchema.safeParse(req.query);
    if (!parsed.success) return reply.status(400).send({ error: 'Query inválida', details: parsed.error.flatten() });
    const ids = parsed.data.ids;

    if (!ids || ids.length === 0) {
      // Sin ids, devolvemos top 20 global
      const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .order('puntos', { ascending: false })
        .limit(20);
      if (error) return reply.status(500).send({ error: error.message });
      return { data };
    }

    const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .in('usuario_id', ids)
      .order('puntos', { ascending: false });
    if (error) return reply.status(500).send({ error: error.message });
    return { data };
  });
}