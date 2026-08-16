import YahooFinance from 'yahoo-finance2';
import type { IStock } from '../../models/Stock.js';

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
const CORE_CACHE_MS = 5 * 60 * 1000;
const ADVANCED_CACHE_MS = 15 * 60 * 1000;

type CacheEntry<T> = { expiresAt: number; value: T };
const cache = new Map<string, CacheEntry<unknown>>();

const numberOrNull = (value: number | undefined) => Number.isFinite(value) ? value! : null;

const yahooCandidates = (stock: Pick<IStock, 'symbol' | 'exchange'>) => {
  const symbol = stock.symbol.toUpperCase();
  if (symbol.endsWith('.NS') || symbol.endsWith('.BO')) return [symbol];
  return stock.exchange.toUpperCase() === 'BSE' ? [`${symbol}.BO`, `${symbol}.NS`] : [`${symbol}.NS`, `${symbol}.BO`];
};

async function cached<T>(key: string, ttl: number, load: () => Promise<T>) {
  const existing = cache.get(key) as CacheEntry<T> | undefined;
  if (existing && existing.expiresAt > Date.now()) return existing.value;
  const value = await load();
  cache.set(key, { expiresAt: Date.now() + ttl, value });
  return value;
}

type MarketDataModule = 'price' | 'summaryDetail' | 'defaultKeyStatistics' | 'financialData' | 'recommendationTrend' | 'majorHoldersBreakdown' | 'netSharePurchaseActivity';

async function quoteSummaryWithFallback(stock: Pick<IStock, 'symbol' | 'exchange'>, modules: MarketDataModule[]) {
  let lastError: unknown;
  for (const yahooSymbol of yahooCandidates(stock)) {
    try {
      const result = await yahooFinance.quoteSummary(yahooSymbol, { modules });
      return { yahooSymbol, result };
    } catch (error) { lastError = error; }
  }
  throw lastError instanceof Error ? lastError : new Error(`Yahoo Finance data unavailable for ${stock.symbol}`);
}

export async function getCoreMarketData(stock: Pick<IStock, 'symbol' | 'exchange'>) {
  return cached(`core:${stock.exchange}:${stock.symbol}`, CORE_CACHE_MS, async () => {
    const { yahooSymbol, result } = await quoteSummaryWithFallback(stock, [
      'price', 'summaryDetail', 'defaultKeyStatistics', 'financialData', 'recommendationTrend',
    ]);
    const price = result.price;
    const summary = result.summaryDetail;
    const statistics = result.defaultKeyStatistics;
    const financial = result.financialData;
    const currentPrice = financial?.currentPrice ?? price?.regularMarketPrice;
    const low = summary?.fiftyTwoWeekLow;
    const high = summary?.fiftyTwoWeekHigh;
    const target = financial?.targetMeanPrice;
    const rangePositionPercent = currentPrice != null && low != null && high != null && high > low
      ? Math.max(0, Math.min(100, (currentPrice - low) / (high - low) * 100))
      : null;
    const targetUpsidePercent = currentPrice && target != null ? (target - currentPrice) / currentPrice * 100 : null;
    const trend = result.recommendationTrend?.trend.find((item) => item.period === '0m') || result.recommendationTrend?.trend[0] || null;

    return {
      source: 'Yahoo Finance' as const,
      yahooSymbol,
      updatedAt: new Date().toISOString(),
      marketTime: price?.regularMarketTime?.toISOString() || null,
      exchangeDelayMinutes: price?.exchangeDataDelayedBy ?? null,
      currency: price?.currency || summary?.currency || financial?.financialCurrency || 'INR',
      currentPrice: numberOrNull(currentPrice),
      previousClose: numberOrNull(price?.regularMarketPreviousClose ?? summary?.previousClose),
      change: numberOrNull(price?.regularMarketChange),
      changePercent: numberOrNull(price?.regularMarketChangePercent),
      fiftyTwoWeekLow: numberOrNull(low),
      fiftyTwoWeekHigh: numberOrNull(high),
      rangePositionPercent,
      trailingPE: numberOrNull(summary?.trailingPE),
      forwardPE: numberOrNull(summary?.forwardPE ?? statistics?.forwardPE),
      marketCap: numberOrNull(summary?.marketCap ?? price?.marketCap),
      analystTarget: {
        mean: numberOrNull(target), median: numberOrNull(financial?.targetMedianPrice),
        low: numberOrNull(financial?.targetLowPrice), high: numberOrNull(financial?.targetHighPrice),
        analystCount: numberOrNull(financial?.numberOfAnalystOpinions), upsidePercent: targetUpsidePercent,
      },
      yahooRecommendation: {
        key: financial?.recommendationKey || null,
        mean: numberOrNull(financial?.recommendationMean),
        trend: trend ? { period: trend.period, strongBuy: trend.strongBuy, buy: trend.buy, hold: trend.hold, sell: trend.sell, strongSell: trend.strongSell } : null,
      },
      quality: {
        returnOnEquity: numberOrNull(financial?.returnOnEquity),
        debtToEquityRatio: financial?.debtToEquity != null ? financial.debtToEquity / 100 : null,
        freeCashFlow: numberOrNull(financial?.freeCashflow),
        operatingMargin: numberOrNull(financial?.operatingMargins),
        pegRatio: numberOrNull(statistics?.pegRatio),
      },
    };
  });
}

export async function getAdvancedMarketData(stock: Pick<IStock, 'symbol' | 'exchange'>) {
  return cached(`advanced:${stock.exchange}:${stock.symbol}`, ADVANCED_CACHE_MS, async () => {
    const { yahooSymbol, result } = await quoteSummaryWithFallback(stock, [
      'summaryDetail', 'defaultKeyStatistics', 'majorHoldersBreakdown', 'netSharePurchaseActivity',
    ]);
    const summary = result.summaryDetail;
    const statistics = result.defaultKeyStatistics;
    const holders = result.majorHoldersBreakdown;
    const insider = result.netSharePurchaseActivity;
    return {
      source: 'Yahoo Finance' as const,
      yahooSymbol,
      updatedAt: new Date().toISOString(),
      enterpriseToEbitda: numberOrNull(statistics?.enterpriseToEbitda),
      beta: numberOrNull(summary?.beta ?? statistics?.beta),
      institutionalOwnership: numberOrNull(holders?.institutionsPercentHeld ?? statistics?.heldPercentInstitutions),
      institutionCount: numberOrNull(holders?.institutionsCount),
      dividendYield: numberOrNull(summary?.dividendYield),
      payoutRatio: numberOrNull(summary?.payoutRatio),
      insiderActivity: insider ? {
        period: insider.period,
        buyCount: insider.buyInfoCount,
        buyShares: insider.buyInfoShares,
        sellCount: insider.sellInfoCount,
        sellShares: insider.sellInfoShares ?? null,
        netCount: insider.netInfoCount,
        netShares: insider.netInfoShares,
        netPercentInsiderShares: numberOrNull(insider.netPercentInsiderShares),
      } : null,
    };
  });
}
