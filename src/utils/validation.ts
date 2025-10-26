import { z } from 'zod';

// Misiones
export const MissionCreateSchema = z.object({
  tipo: z.string().min(1),
  titulo: z.string().min(1),
  requisito: z.string().optional(),
  recompensa: z.number().nonnegative(),
  activa: z.boolean().default(true),
});

export const MissionUpdateSchema = z.object({
  id: z.number().int().positive(),
  tipo: z.string().min(1).optional(),
  titulo: z.string().min(1).optional(),
  requisito: z.string().optional(),
  recompensa: z.number().nonnegative().optional(),
  activa: z.boolean().optional(),
});

export const MissionCompleteSchema = z.object({
  mission_id: z.number().int().positive(),
});

// Leaderboard
export const LeaderboardFriendsQuerySchema = z.object({
  ids: z.string().transform((v) => v.split(',').map((s) => s.trim()).filter(Boolean)).optional(),
});

// Hotspots
export const HotspotSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  tipo: z.string().min(1),
  fecha: z.string().datetime().optional(),
});

// Urban Data
export const UrbanDataSchema = z.object({
  tipo: z.string().min(1),
  valor: z.union([z.string(), z.number(), z.record(z.string(), z.any())]),
  zona: z.string().optional(),
  fecha: z.string().datetime().optional(),
});

export const UrbanDataQuerySchema = z.object({
  tipo: z.string().optional(),
  zona: z.string().optional(),
});

// Rewards
export const RewardRedeemSchema = z.object({
  reward_id: z.number().int().positive(),
});

export const RewardsHistoryQuerySchema = z.object({});

// Referral
export const ReferralInviteSchema = z.object({
  referido_id: z.union([z.string().min(1), z.number()]).optional(),
});

// Forum
export const ForumPostSchema = z.object({
  contenido: z.string().min(1),
});

export type MissionCreateInput = z.infer<typeof MissionCreateSchema>;
export type MissionUpdateInput = z.infer<typeof MissionUpdateSchema>;
export type MissionCompleteInput = z.infer<typeof MissionCompleteSchema>;
export type HotspotInput = z.infer<typeof HotspotSchema>;
export type UrbanDataInput = z.infer<typeof UrbanDataSchema>;
export type RewardRedeemInput = z.infer<typeof RewardRedeemSchema>;
export const RoiAnalysisRequestSchema = z.object({
  segmentacion: z.array(z.string()).default([]),
  tipo_negocio: z.array(z.string()).default([]),
  preferencias_usuarios: z.array(z.string()).default([]),
});

export type ReferralInviteInput = z.infer<typeof ReferralInviteSchema>;
export type ForumPostInput = z.infer<typeof ForumPostSchema>;
export type RoiAnalysisRequestInput = z.infer<typeof RoiAnalysisRequestSchema>;