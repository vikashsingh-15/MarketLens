import type { Request, Response } from 'express';
import { Recommendation } from '../models/Recommendation.js';
import { Stock } from '../models/Stock.js';
import { getStockAnalytics } from '../services/recommendation/analytics.service.js';
import { fetchMarketNews } from '../services/rss/rss.service.js';
import { getRecommendationDateRange } from '../utils/recommendationDate.js';
import { addCalendarEventHints, type StockCarrier } from '../services/calendar/eventIndicator.service.js';
import { getMarketMood, getMarketNewsHighlights } from '../services/news/newsSentiment.service.js';

export async function dashboard(req: Request, res: Response) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const dateRange = getRecommendationDateRange(req.query);
  const recommendationFilter = dateRange ? { recommendationDate: dateRange } : {};
  const [rawAnalytics, recommendationsToday, stocksCovered, rawLatest, marketMood, marketNews] = await Promise.all([
    getStockAnalytics(undefined, dateRange), Recommendation.countDocuments({ recommendationDate: { $gte: start } }),
    Stock.countDocuments({ active: { $ne: false } }), Recommendation.find(recommendationFilter).sort({ recommendationDate: -1 }).limit(8).populate('stock broker').populate({ path: 'article', populate: { path: 'publisher' } }).populate({ path: 'articles', populate: { path: 'publisher' } }).lean(),
    getMarketMood(),
    getMarketNewsHighlights(),
  ]);
  const [analytics, latest] = await Promise.all([
    addCalendarEventHints(rawAnalytics, req.query.eventDate),
    addCalendarEventHints(rawLatest as unknown as StockCarrier[], req.query.eventDate),
  ]);
  const hotStocks = [...analytics].sort((a, b) => b.uniqueBrokerCount - a.uniqueBrokerCount);
  const strongBuys = analytics.filter((item) => item.consensus === 'BUY').sort((a, b) => b.buyPercentage - a.buyPercentage).slice(0, 5);
  res.json({
    summary: { recommendationsToday, stocksCovered, buyRecommendations: analytics.reduce((n, item) => n + item.buyCount, 0), sellRecommendations: analytics.reduce((n, item) => n + item.sellCount, 0) },
    hotStocks, strongBuys, latest, marketMood, marketNews,
  });
}

export async function marketMood(_req: Request, res: Response) {
  res.json(await getMarketMood());
}

export async function refreshMarketNews(_req: Request, res: Response) {
  const summary = await fetchMarketNews();
  res.json({ message: 'Live news sync completed', summary });
}

export async function hotStocks(req: Request, res: Response) {
  const analytics = await getStockAnalytics(undefined, getRecommendationDateRange(req.query));
  const marked = await addCalendarEventHints(analytics, req.query.eventDate);
  res.json([...marked].sort((a, b) => b.uniqueBrokerCount - a.uniqueBrokerCount));
}
