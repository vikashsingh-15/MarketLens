import type { Types } from 'mongoose';
import { Stock } from '../../models/Stock.js';

const normalize = (value: string) => value.toLowerCase().replace(/\b(limited|ltd|india)\b/g, '').replace(/[^a-z0-9]/g, '');
const CACHE_TTL_MS = 5 * 60 * 1000;

type StockCandidate = { _id: Types.ObjectId; symbol: string; companyName: string; aliases: string[] };
let stockCache: { expiresAt: number; records: StockCandidate[] } | null = null;

async function getStockCandidates() {
  if (stockCache && stockCache.expiresAt > Date.now()) return stockCache.records;
  const records = await Stock.find().select('_id symbol companyName aliases').lean() as unknown as StockCandidate[];
  stockCache = { expiresAt: Date.now() + CACHE_TTL_MS, records };
  return records;
}

export async function resolveStock(ticker?: string | null, company?: string | null) {
  const candidates = [ticker, company].filter(Boolean).map((value) => normalize(value!));
  if (!candidates.length) return null;
  const stocks = await getStockCandidates();
  return stocks.find((stock) => [stock.symbol, stock.companyName, ...stock.aliases]
    .some((value) => {
      const normalizedValue = normalize(value);
      return candidates.some((candidate) => candidate === normalizedValue || (candidate.length >= 5 && normalizedValue.length >= 5 && (candidate.includes(normalizedValue) || normalizedValue.includes(candidate))));
    })) || null;
}
