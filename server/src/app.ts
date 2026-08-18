import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { configurePassport } from './config/passport.js';
import { env } from './config/env.js';
import { requireAuth } from './middleware/auth.middleware.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import stockRoutes from './routes/stock.routes.js';
import recommendationRoutes from './routes/recommendation.routes.js';
import watchlistRoutes from './routes/watchlist.routes.js';
import calendarRoutes from './routes/calendar.routes.js';
import strategyScreenRoutes from './routes/strategyScreen.routes.js';
import quantSignalRoutes from './routes/quantSignal.routes.js';
import newsRoutes from './routes/news.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(session({
  name: 'marketlens.sid', secret: env.sessionSecret, resave: false, saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: env.mongoUri }),
  cookie: { httpOnly: true, sameSite: 'lax', secure: env.nodeEnv === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 },
}));
const passport = configurePassport();
app.use(passport.initialize());
app.use(passport.session());

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'MarketLens API' }));
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);
app.use('/api/stocks', requireAuth, stockRoutes);
app.use('/api/recommendations', requireAuth, recommendationRoutes);
app.use('/api/watchlist', requireAuth, watchlistRoutes);
app.use('/api/calendar', requireAuth, calendarRoutes);
app.use('/api/strategy-screens', requireAuth, strategyScreenRoutes);
app.use('/api/quant-signals', requireAuth, quantSignalRoutes);
app.use('/api/news', requireAuth, newsRoutes);

// Catch unmatched /api routes with JSON 404 before static serving
app.use('/api', (_req, res) => res.status(404).json({ message: 'Route not found' }));

// In production, serve the built React client
const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
});
