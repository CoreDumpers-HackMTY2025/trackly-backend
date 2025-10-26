"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const sensible_1 = __importDefault(require("@fastify/sensible"));
const env_1 = require("./config/env");
const routes_1 = __importDefault(require("./routes"));
const socket_io_1 = require("socket.io");
const app = (0, fastify_1.default)({ logger: true });
app.register(cors_1.default, { origin: true });
app.register(sensible_1.default);
// Healthcheck básico
app.get('/health', async () => ({ status: 'ok', version: 'v1' }));
// Registrar todas las rutas bajo /api
app.register(routes_1.default, { prefix: '/api' });
const start = async () => {
    try {
        await app.listen({ port: env_1.env.port, host: '0.0.0.0' });
        const io = new socket_io_1.Server(app.server, { cors: { origin: '*' } });
        io.on('connection', (socket) => {
            app.log.info(`WebSocket conectado: ${socket.id}`);
            socket.on('ping', () => socket.emit('pong'));
        });
        console.log(`Servidor corriendo en http://localhost:${env_1.env.port}`);
    }
    catch (err) {
        app.log.error(err);
        process.exit(1);
    }
};
start();
