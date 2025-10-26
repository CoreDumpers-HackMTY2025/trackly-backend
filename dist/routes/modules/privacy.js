"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = privacyRoutes;
async function privacyRoutes(app) {
    app.get('/policy', async () => ({ data: 'Política de privacidad (stub)' }));
    app.put('/update', async () => ({ status: 'ok' }));
    app.get('/download', async () => ({ status: 'ok' }));
}
