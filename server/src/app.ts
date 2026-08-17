import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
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
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
});
