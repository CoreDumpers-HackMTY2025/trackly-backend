import Fastify from 'fastify';
import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import { env } from './config/env';
import registerRoutes from './routes';
import { Server as IOServer } from 'socket.io';

const app = Fastify({ logger: true });

app.register(cors, { origin: true });
app.register(sensible);

// Healthcheck básico
app.get('/health', async () => ({ status: 'ok', version: 'v1' }));

// Registrar todas las rutas bajo /api
app.register(registerRoutes, { prefix: '/api' });

const start = async () => {
  try {
    await app.listen({ port: env.port, host: '0.0.0.0' });
    const io = new IOServer(app.server, { cors: { origin: '*' } });
    io.on('connection', (socket) => {
      app.log.info(`WebSocket conectado: ${socket.id}`);
      socket.on('ping', () => socket.emit('pong'));
    });
    console.log(`Servidor corriendo en http://localhost:${env.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();