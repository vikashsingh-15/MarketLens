import type { Request, Response } from 'express';
import { Watchlist } from '../models/Watchlist.js';
import { Stock } from '../models/Stock.js';
import { getStockAnalytics } from '../services/recommendation/analytics.service.js';
import { getRecommendationDateRange } from '../utils/recommendationDate.js';

type WatchlistStock = { _id: unknown; symbol: string; companyName: string; exchange: string; aliases: string[] };

export async function getWatchlist(req: Request, res: Response) {
  const watchlist = await Watchlist.findOne({ user: req.user!._id }).populate('stocks').lean();
  const stocks = (watchlist?.stocks || []) as unknown as WatchlistStock[];
  const analytics = await getStockAnalytics(stocks.map((stock) => stock.symbol), getRecommendationDateRange(req.query));
  const bySymbol = new Map(analytics.map((item) => [item.stock.symbol, item]));
  res.json(stocks.map((stock) => ({ stock, analytics: bySymbol.get(stock.symbol) || null })));
}
export async function addToWatchlist(req: Request, res: Response) {
  const symbol = String(req.params.symbol).toUpperCase();
  const stock = await Stock.findOne({ active: { $ne: false }, $or: [{ symbol }, { aliases: symbol }] });
  if (!stock) return res.status(404).json({ message: 'Stock not found' });
  await Watchlist.updateOne({ user: req.user!._id }, { $setOnInsert: { user: req.user!._id }, $addToSet: { stocks: stock._id } }, { upsert: true });
  res.status(201).json({ message: `${stock.symbol} added to watchlist` });
}
export async function removeFromWatchlist(req: Request, res: Response) {
  const symbol = String(req.params.symbol).toUpperCase();
  const stock = await Stock.findOne({ $or: [{ symbol }, { aliases: symbol }] });
  if (!stock) return res.status(404).json({ message: 'Stock not found' });
  await Watchlist.updateOne({ user: req.user!._id }, { $pull: { stocks: stock._id } });
  res.json({ message: `${stock.symbol} removed from watchlist` });
}
