"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const sensible_1 = __importDefault(require("@fastify/sensible"));
describe('Health endpoint', () => {
    it('responde en /health', async () => {
        const app = (0, fastify_1.default)();
        app.register(cors_1.default);
        app.register(sensible_1.default);
        app.get('/health', async () => ({ status: 'ok', version: 'v1' }));
        await app.ready();
        const res = await (0, supertest_1.default)(app.server).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        await app.close();
    });
});
