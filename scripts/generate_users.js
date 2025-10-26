"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const supabase_js_1 = require("@supabase/supabase-js");
// Este script crea ~40 usuarios en Auth (confirmados) y
// genera datos coherentes en todas las tablas de dominio.
// Requiere SUPABASE_URL y SUPABASE_SERVICE_KEY en tu .env
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error('Falta SUPABASE_URL o SUPABASE_SERVICE_KEY en .env');
    process.exit(1);
}
const admin = (0, supabase_js_1.createClient)(SUPABASE_URL, SUPABASE_SERVICE_KEY);
function randPick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}
function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}
async function ensureCatalogs() {
    // Asegura catálogo de recompensas y misiones básicas
    const { data: rewards } = await admin.from('rewards_shop').select('id').limit(1);
    if (!rewards || rewards.length === 0) {
        await admin.from('rewards_shop').insert([
            { nombre: 'Descuento en café', descripcion: '10% descuento', precio: 50, activo: true },
            { nombre: 'Cupón supermercado', descripcion: 'Cupón MXN 100', precio: 100, activo: true },
            { nombre: 'Membresía gimnasio 1 semana', descripcion: 'Acceso ilimitado', precio: 200, activo: true },
            { nombre: 'Tarjeta transporte 1 día', descripcion: 'Recarga diaria', precio: 75, activo: true },
            { nombre: 'Kit ecológico', descripcion: 'Botella + bolsa reutilizable', precio: 150, activo: true },
        ]);
    }
    const { data: missions } = await admin.from('missions').select('id').limit(1);
    if (!missions || missions.length === 0) {
        await admin.from('missions').insert([
            { tipo: 'movilidad', titulo: 'Usa bicicleta 3 días', requisito: 'Registra viajes', recompensa: 20, activa: true },
            { tipo: 'consumo', titulo: 'Compra eco-amigable', requisito: 'Ticket verificado', recompensa: 30, activa: true },
            { tipo: 'comunidad', titulo: 'Publica un consejo', requisito: 'Post en foro', recompensa: 15, activa: true },
        ]);
    }
}
async function fetchRewardIds() {
    const { data, error } = await admin.from('rewards_shop').select('id');
    if (error)
        throw error;
    return (data ?? []).map((r) => r.id);
}
async function main() {
    console.log('Generando 40 usuarios de prueba + datos…');
    await ensureCatalogs();
    const rewardIds = await fetchRewardIds();
    if (rewardIds.length === 0) {
        throw new Error('No hay recompensas en rewards_shop');
    }
    const ciudades = ['Monterrey', 'CDMX', 'Guadalajara', 'Puebla', 'Querétaro'];
    const generos = ['Masculino', 'Femenino', 'Otro'];
    const interesesPool = [['fitness', 'movilidad'], ['eco', 'reciclaje'], ['tecnologia', 'gaming'], ['arte', 'comida'], ['viajes', 'fotografia']];
    const modos = ['Caminata', 'Bicicleta', 'Auto', 'Transporte'];
    const createdUserIds = [];
    for (let i = 1; i <= 40; i++) {
        const email = `demo.user${i}@example.com`;
        const password = 'Test1234!';
        const nickname = `Demo${i}`;
        const ciudad = randPick(ciudades);
        const genero = randPick(generos);
        const edad = randInt(18, 55);
        const intereses = randPick(interesesPool);
        // Crea usuario en Auth (confirmado)
        const { data: createRes, error: createErr } = await admin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                nickname,
                ciudad,
                genero,
            },
        });
        if (createErr) {
            console.warn(`No se pudo crear ${email}: ${createErr.message}. Intento obtener usuario existente…`);
            const { data: existing, error: fetchErr } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
            if (fetchErr)
                throw fetchErr;
            const found = existing?.users?.find((u) => u.email === email);
            if (!found)
                continue; // si no existe, continuar
            createdUserIds.push(found.id);
        }
        else if (createRes?.user?.id) {
            createdUserIds.push(createRes.user.id);
        }
        const uid = createdUserIds[createdUserIds.length - 1];
        if (!uid)
            continue;
        // Inserta perfil
        await admin.from('user_profile').upsert({
            usuario_id: uid,
            nickname,
            tipo: 'Ciudadano',
            edad,
            genero,
            ciudad,
            intereses: JSON.stringify(intereses),
        }, { onConflict: 'usuario_id' });
        // Leaderboard
        const puntos = i * 10 + randInt(0, 50);
        const nivel = Math.floor(puntos / 100);
        await admin.from('leaderboard').upsert({
            usuario_id: uid,
            puntos,
            nivel,
        }, { onConflict: 'usuario_id' });
        // Movilidad: 1 registro
        await admin.from('mobility_patterns').insert({
            usuario_id: uid,
            trayectoria: 'Casa → Trabajo → Casa',
            distancia_km: 8 + randInt(0, 10),
            tiempo_transito_min: 60 + randInt(0, 40),
            movilidad_top: randPick(modos),
        });
        // Comercial: semana
        await admin.from('commercial_activity').insert({
            usuario_id: uid,
            total: 500 + randInt(0, 600),
            categorias_top: JSON.stringify(['Alimentos', 'Transporte']),
            lugares_donde_mas_gasta: JSON.stringify(['Supermercado', 'Restaurantes']),
        });
        // Sostenibilidad: mes
        await admin.from('sustainability').insert({
            usuario_id: uid,
            indice_sostenibilidad_general: Number((0.4 + Math.random() * 0.5).toFixed(2)),
            huella_total_mes: 80 + randInt(0, 120),
            agua_consumida_m3: Number((3 + Math.random() * 6).toFixed(1)),
        });
        // Hotspot: 1 punto
        await admin.from('hotspots').insert({
            usuario_id: uid,
            lat: 19.4326 + (i * 0.0007),
            lng: -99.1332 + (i * 0.0003),
            tipo: 'punto',
        });
        // Datos urbanos: 2 registros
        await admin.from('urban_data').insert([
            { usuario_id: uid, tipo: 'ruido', valor: { db: 55 + randInt(0, 15) }, zona: 'Centro' },
            { usuario_id: uid, tipo: 'trafico', valor: { nivel: 'medio' }, zona: 'Centro' },
        ]);
        // Foro: 1 post
        await admin.from('forum_posts').insert({
            usuario_id: uid,
            contenido: '¡Hola comunidad! Me encanta moverme en bici 🚲',
        });
        // Progreso de misiones: 1-2 por usuario
        const { data: ms } = await admin.from('missions').select('id');
        const availableMissions = (ms ?? []).map((m) => m.id);
        if (availableMissions.length) {
            const m1 = randPick(availableMissions);
            await admin.from('missions_progress').upsert({
                usuario_id: uid,
                mission_id: m1,
                progreso: 'iniciado',
            }, { onConflict: 'usuario_id,mission_id' });
            if (Math.random() > 0.5) {
                const m2 = randPick(availableMissions);
                await admin.from('missions_progress').upsert({
                    usuario_id: uid,
                    mission_id: m2,
                    progreso: 'completado',
                }, { onConflict: 'usuario_id,mission_id' });
            }
        }
        // Recompensas: 2 entradas
        const r1 = randPick(rewardIds);
        const r2 = randPick(rewardIds);
        await admin.from('rewards_history').insert([
            { usuario_id: uid, reward_id: r1, estado: 'pendiente' },
            { usuario_id: uid, reward_id: r2, estado: 'aprobado' },
        ]);
        // Referido (opcional): enlazar con usuario previo
        if (createdUserIds.length > 1 && Math.random() > 0.6) {
            const referrer = randPick(createdUserIds.slice(0, -1));
            await admin.from('referrals').insert({ usuario_id: referrer, referido_id: uid, estado: 'pendiente' });
        }
        console.log(`✔ Usuario ${email} listo`);
    }
    console.log(`Listo: ${createdUserIds.length} usuarios generados.`);
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
