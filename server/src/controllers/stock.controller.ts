import type { Request, Response } from 'express';
import { Stock } from '../models/Stock.js';
import { Recommendation } from '../models/Recommendation.js';
import { getStockAnalytics } from '../services/recommendation/analytics.service.js';
import { getRecommendationDateRange } from '../utils/recommendationDate.js';
import { addCalendarEventHints, type StockCarrier } from '../services/calendar/eventIndicator.service.js';

export async function listStocks(_req: Request, res: Response) { res.json(await Stock.find().sort({ symbol: 1 }).lean()); }
export async function searchStocks(req: Request, res: Response) {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json([]);
  const pattern = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  res.json(await Stock.find({ $or: [{ symbol: { $regex: pattern, $options: 'i' } }, { companyName: { $regex: pattern, $options: 'i' } }, { aliases: { $regex: pattern, $options: 'i' } }] }).limit(10).lean());
}
export async function getStock(req: Request, res: Response) {
  const stock = await Stock.findOne({ symbol: String(req.params.symbol).toUpperCase() }).lean();
  if (!stock) return res.status(404).json({ message: 'Stock not found' });
  const analytics = (await getStockAnalytics(stock.symbol, getRecommendationDateRange(req.query)))[0] || null;
  res.json({ stock, analytics });
}
export async function stockRecommendations(req: Request, res: Response) {
  const stock = await Stock.findOne({ symbol: String(req.params.symbol).toUpperCase() });
  if (!stock) return res.status(404).json({ message: 'Stock not found' });
  const dateRange = getRecommendationDateRange(req.query);
  const recommendations = await Recommendation.find({ stock: stock._id, ...(dateRange ? { recommendationDate: dateRange } : {}) }).sort({ recommendationDate: -1 }).populate('stock broker').populate({ path: 'article', populate: { path: 'publisher' } }).populate({ path: 'articles', populate: { path: 'publisher' } }).lean();
  res.json(await addCalendarEventHints(recommendations as unknown as StockCarrier[], req.query.eventDate));
}
