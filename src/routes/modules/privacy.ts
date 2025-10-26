import { FastifyInstance } from 'fastify';

export default async function privacyRoutes(app: FastifyInstance) {
  app.get('/policy', async () => ({ data: 'Política de privacidad (stub)' }));
  app.put('/update', async () => ({ status: 'ok' }));
  app.get('/download', async () => ({ status: 'ok' }));
}