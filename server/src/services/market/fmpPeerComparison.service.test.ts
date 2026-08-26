import assert from 'node:assert/strict';
import test from 'node:test';
import { getPeerComparison } from './fmpPeerComparison.service.js';

test('caches FMP peer quotes and serves a fresh cache without another FMP request', async () => {
  let record: { data: unknown; fetchedAt: Date; expiresAt: Date } | null = null; let calls = 0;
  const cache = { findOne: () => ({ lean: async () => record }), updateOne: async (_filter: unknown, update: { $set?: { data: unknown; fetchedAt: Date; expiresAt: Date } }) => { if (update.$set) record = update.$set; } };
  const http = { get: async (url: string) => { calls++; return url.includes('stock_peers') ? { data: [{ peersList: ['MSFT'] }] } : { data: [{ symbol: 'AAPL', price: 200, pe: 30, marketCap: 3_000_000_000_000, eps: 6.5 }, { symbol: 'MSFT', price: 400, pe: 35, marketCap: 2_000_000_000_000, eps: 11 }] }; } };
  const dependencies = { cache, http, apiKey: 'test-key', now: () => new Date('2026-08-26T00:00:00.000Z') };
  const first = await getPeerComparison('aapl', dependencies); const second = await getPeerComparison('AAPL', dependencies);
  assert.equal(first.stale, false); assert.deepEqual(first.peers.map((row) => row.symbol), ['AAPL', 'MSFT']); assert.equal(second.stale, false); assert.equal(calls, 2);
});
