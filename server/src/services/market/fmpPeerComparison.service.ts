const FRESH_FOR_MS = 15 * 60 * 1000; const RETAIN_FOR_MS = 7 * 24 * 60 * 60 * 1000; const TICKER_PATTERN = /^[A-Z0-9]+$/;
export type PeerQuote = { symbol: string; price: number | null; pe: number | null; marketCap: number | null; eps: number | null };
export type PeerComparisonResponse = { ticker: string; peers: PeerQuote[]; fetchedAt: string; stale: boolean };
type FmpQuote = { symbol?: unknown; price?: unknown; pe?: unknown; marketCap?: unknown; eps?: unknown }; type CacheRecord = { data: unknown; fetchedAt: Date; expiresAt: Date };
type PeerCacheStore = { findOne: (filter: { ticker: string }) => { lean: () => Promise<CacheRecord | null> }; updateOne: (filter: { ticker: string }, update: Record<string, unknown>, options?: { upsert?: boolean }) => Promise<unknown> };
type HttpClient = { get: (url: string, config?: { params?: Record<string, string> }) => Promise<{ data: unknown }> };
export type PeerComparisonDependencies = { cache: PeerCacheStore; http: HttpClient; apiKey: string; now: () => Date };
export class PeerComparisonInputError extends Error {} export class PeerComparisonUnavailableError extends Error {}
const numberOrNull = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : null; const normalizedTicker = (ticker: unknown) => String(ticker).trim().toUpperCase();
function toResponse(data: unknown, stale: boolean): PeerComparisonResponse { const cached = data as PeerComparisonResponse; return { ticker: cached.ticker, peers: Array.isArray(cached.peers) ? cached.peers : [], fetchedAt: cached.fetchedAt, stale }; }
function peerSymbols(payload: unknown): string[] { const first = Array.isArray(payload) ? payload[0] : payload; const values = first && typeof first === 'object' ? (first as { peersList?: unknown }).peersList : undefined; return Array.isArray(values) ? values.map(normalizedTicker).filter((symbol) => TICKER_PATTERN.test(symbol)) : []; }
function quoteRows(payload: unknown, requested: string[]): PeerQuote[] { const bySymbol = new Map<string, FmpQuote>(); if (Array.isArray(payload)) for (const quote of payload) { const symbol = normalizedTicker((quote as FmpQuote).symbol); if (symbol && TICKER_PATTERN.test(symbol)) bySymbol.set(symbol, quote as FmpQuote); } return requested.map((symbol) => { const quote = bySymbol.get(symbol); return { symbol, price: numberOrNull(quote?.price), pe: numberOrNull(quote?.pe), marketCap: numberOrNull(quote?.marketCap), eps: numberOrNull(quote?.eps) }; }); }
async function defaultDependencies(): Promise<PeerComparisonDependencies> {
  const [axiosModule, envModule, cacheModule] = await Promise.all([import('axios'), import('../../config/env.js'), import('../../models/PeerCache.js')]);
  return { cache: cacheModule.PeerCache as unknown as PeerCacheStore, http: axiosModule.default, apiKey: envModule.env.fmpApiKey, now: () => new Date() };
}
export async function getPeerComparison(tickerInput: unknown, dependencies?: PeerComparisonDependencies): Promise<PeerComparisonResponse> {
  const resolved = dependencies || await defaultDependencies();
  const ticker = normalizedTicker(tickerInput); if (!TICKER_PATTERN.test(ticker)) throw new PeerComparisonInputError('Ticker must contain uppercase letters and numbers only.');
  const cached = await resolved.cache.findOne({ ticker }).lean(); const now = resolved.now(); if (cached && cached.expiresAt.getTime() > now.getTime()) return toResponse(cached.data, false);
  if (!resolved.apiKey) { if (cached) return toResponse(cached.data, true); throw new PeerComparisonUnavailableError('Peer comparison is not configured.'); }
  try {
    const peersResult = await resolved.http.get('https://financialmodelingprep.com/api/v4/stock_peers', { params: { symbol: ticker, apikey: resolved.apiKey } }); const symbols = [...new Set([ticker, ...peerSymbols(peersResult.data)])].slice(0, 51);
    const quotesResult = await resolved.http.get(`https://financialmodelingprep.com/api/v3/quote/${symbols.join(',')}`, { params: { apikey: resolved.apiKey } }); const fetchedAt = resolved.now(); const response: PeerComparisonResponse = { ticker, peers: quoteRows(quotesResult.data, symbols), fetchedAt: fetchedAt.toISOString(), stale: false };
    await resolved.cache.updateOne({ ticker }, { $set: { ticker, data: response, fetchedAt, expiresAt: new Date(fetchedAt.getTime() + FRESH_FOR_MS), retainedUntil: new Date(fetchedAt.getTime() + RETAIN_FOR_MS) }, $unset: { lastError: 1, lastErrorAt: 1 } }, { upsert: true }); return response;
  } catch (error) { await resolved.cache.updateOne({ ticker }, { $set: { lastError: error instanceof Error ? error.message : String(error), lastErrorAt: now } }); if (cached) return toResponse(cached.data, true); throw new PeerComparisonUnavailableError('Peer comparison is temporarily unavailable.'); }
}
