"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoiAnalysisRequestSchema = exports.ForumPostSchema = exports.ReferralInviteSchema = exports.RewardsHistoryQuerySchema = exports.RewardRedeemSchema = exports.UrbanDataQuerySchema = exports.UrbanDataSchema = exports.HotspotSchema = exports.LeaderboardFriendsQuerySchema = exports.MissionCompleteSchema = exports.MissionUpdateSchema = exports.MissionCreateSchema = void 0;
const zod_1 = require("zod");
// Misiones
exports.MissionCreateSchema = zod_1.z.object({
    tipo: zod_1.z.string().min(1),
    titulo: zod_1.z.string().min(1),
    requisito: zod_1.z.string().optional(),
    recompensa: zod_1.z.number().nonnegative(),
    activa: zod_1.z.boolean().default(true),
});
exports.MissionUpdateSchema = zod_1.z.object({
    id: zod_1.z.number().int().positive(),
    tipo: zod_1.z.string().min(1).optional(),
    titulo: zod_1.z.string().min(1).optional(),
    requisito: zod_1.z.string().optional(),
    recompensa: zod_1.z.number().nonnegative().optional(),
    activa: zod_1.z.boolean().optional(),
});
exports.MissionCompleteSchema = zod_1.z.object({
    mission_id: zod_1.z.number().int().positive(),
});
// Leaderboard
exports.LeaderboardFriendsQuerySchema = zod_1.z.object({
    ids: zod_1.z.string().transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)).optional(),
});
// Hotspots
exports.HotspotSchema = zod_1.z.object({
    lat: zod_1.z.number(),
    lng: zod_1.z.number(),
    tipo: zod_1.z.string().min(1),
    fecha: zod_1.z.string().datetime().optional(),
});
// Urban Data
exports.UrbanDataSchema = zod_1.z.object({
    tipo: zod_1.z.string().min(1),
    valor: zod_1.z.union([zod_1.z.string(), zod_1.z.number(), zod_1.z.record(zod_1.z.string(), zod_1.z.any())]),
    zona: zod_1.z.string().optional(),
    fecha: zod_1.z.string().datetime().optional(),
});
exports.UrbanDataQuerySchema = zod_1.z.object({
    tipo: zod_1.z.string().optional(),
    zona: zod_1.z.string().optional(),
});
// Rewards
exports.RewardRedeemSchema = zod_1.z.object({
    reward_id: zod_1.z.number().int().positive(),
});
exports.RewardsHistoryQuerySchema = zod_1.z.object({});
// Referral
exports.ReferralInviteSchema = zod_1.z.object({
    referido_id: zod_1.z.union([zod_1.z.string().min(1), zod_1.z.number()]).optional(),
});
// Forum
exports.ForumPostSchema = zod_1.z.object({
    contenido: zod_1.z.string().min(1),
});
exports.RoiAnalysisRequestSchema = zod_1.z.object({
    segmentacion: zod_1.z.array(zod_1.z.string()).default([]),
    tipo_negocio: zod_1.z.array(zod_1.z.string()).default([]),
    preferencias_usuarios: zod_1.z.array(zod_1.z.string()).default([]),
});
