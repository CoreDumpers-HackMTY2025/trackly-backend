import { FastifyInstance } from 'fastify';
import authRoutes from './modules/auth';
import missionsRoutes from './modules/missions';
import leaderboardRoutes from './modules/leaderboard';
import hotspotsRoutes from './modules/hotspots';
import dataRoutes from './modules/data';
import userRoutes from './modules/user';
import rewardsRoutes from './modules/rewards';
import referralRoutes from './modules/referral';
import forumRoutes from './modules/forum';
import adminRoutes from './modules/admin';
import privacyRoutes from './modules/privacy';
import { registerAuthHook } from '../plugins/auth';
import analyticsRoutes from './modules/analytics';

export default async function registerRoutes(app: FastifyInstance) {
  registerAuthHook(app);
  app.register(authRoutes, { prefix: '/auth' });
  app.register(missionsRoutes, { prefix: '/missions' });
  app.register(leaderboardRoutes, { prefix: '/leaderboard' });
  app.register(hotspotsRoutes, { prefix: '/hotspots' });
  app.register(dataRoutes, { prefix: '/data' });
  app.register(userRoutes, { prefix: '/user' });
  app.register(rewardsRoutes, { prefix: '/rewards' });
  app.register(referralRoutes, { prefix: '/referral' });
  app.register(forumRoutes, { prefix: '/forum' });
  app.register(adminRoutes, { prefix: '/admin' });
  app.register(privacyRoutes, { prefix: '/privacy' });
  app.register(analyticsRoutes);
}