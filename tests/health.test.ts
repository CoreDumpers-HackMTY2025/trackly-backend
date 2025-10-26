import request from 'supertest';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';

describe('Health endpoint', () => {
  it('responde en /health', async () => {
    const app = Fastify();
    app.register(cors);
    app.register(sensible);
    app.get('/health', async () => ({ status: 'ok', version: 'v1' }));

    await app.ready();
    const res = await request(app.server).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');

    await app.close();
  });
});