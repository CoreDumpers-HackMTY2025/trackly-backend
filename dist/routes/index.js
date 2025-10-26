"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerRoutes;
const auth_1 = __importDefault(require("./modules/auth"));
const missions_1 = __importDefault(require("./modules/missions"));
const leaderboard_1 = __importDefault(require("./modules/leaderboard"));
const hotspots_1 = __importDefault(require("./modules/hotspots"));
const data_1 = __importDefault(require("./modules/data"));
const user_1 = __importDefault(require("./modules/user"));
const rewards_1 = __importDefault(require("./modules/rewards"));
const referral_1 = __importDefault(require("./modules/referral"));
const forum_1 = __importDefault(require("./modules/forum"));
const admin_1 = __importDefault(require("./modules/admin"));
const privacy_1 = __importDefault(require("./modules/privacy"));
const auth_2 = require("../plugins/auth");
const analytics_1 = __importDefault(require("./modules/analytics"));
async function registerRoutes(app) {
    (0, auth_2.registerAuthHook)(app);
    app.register(auth_1.default, { prefix: '/auth' });
    app.register(missions_1.default, { prefix: '/missions' });
    app.register(leaderboard_1.default, { prefix: '/leaderboard' });
    app.register(hotspots_1.default, { prefix: '/hotspots' });
    app.register(data_1.default, { prefix: '/data' });
    app.register(user_1.default, { prefix: '/user' });
    app.register(rewards_1.default, { prefix: '/rewards' });
    app.register(referral_1.default, { prefix: '/referral' });
    app.register(forum_1.default, { prefix: '/forum' });
    app.register(admin_1.default, { prefix: '/admin' });
    app.register(privacy_1.default, { prefix: '/privacy' });
    app.register(analytics_1.default);
}
