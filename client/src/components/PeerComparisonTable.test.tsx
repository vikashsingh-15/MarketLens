import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { vi, test, expect } from 'vitest';
import { PeerComparisonTable } from './PeerComparisonTable';

vi.mock('../services/api', () => ({ api: { get: vi.fn().mockResolvedValue({ data: { ticker: 'AAPL', fetchedAt: '2026-08-26T00:00:00.000Z', stale: false, peers: [{ symbol: 'AAPL', price: 200, pe: 30, marketCap: 3_000_000_000_000, eps: 6.5 }, { symbol: 'MSFT', price: 400, pe: 35, marketCap: 2_000_000_000_000, eps: 11 }] } }) }, getApiErrorMessage: () => 'failed' }));

test('highlights the current stock row', async () => {
  render(<PeerComparisonTable ticker="AAPL"/>);
  const current = (await screen.findByText('AAPL')).closest('tr');
  expect(current).toHaveClass('current-peer');
  expect(screen.getByText('MSFT').closest('tr')).not.toHaveClass('current-peer');
});
