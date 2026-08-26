import { useEffect, useMemo, useState } from 'react';
import { api, getApiErrorMessage } from '../services/api';
import type { PeerComparison } from '../types';

type SortKey = 'symbol' | 'price' | 'pe' | 'marketCap' | 'eps';
const currency = (value: number | null) => value == null ? 'N/A' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
const compactCurrency = (value: number | null) => value == null ? 'N/A' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(value);
const decimal = (value: number | null) => value == null ? 'N/A' : value.toFixed(2);

export function PeerComparisonTable({ ticker }: { ticker: string }) {
  const [data, setData] = useState<PeerComparison | null>(null); const [error, setError] = useState(''); const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({ key: 'marketCap', direction: 'desc' });
  useEffect(() => { let cancelled = false; setData(null); setError(''); api.get<PeerComparison>(`/stocks/${encodeURIComponent(ticker)}/peers`).then(({ data: response }) => { if (!cancelled) setData(response); }).catch((reason) => { if (!cancelled) setError(getApiErrorMessage(reason, 'Peer comparison is temporarily unavailable.')); }); return () => { cancelled = true; }; }, [ticker]);
  const rows = useMemo(() => [...(data?.peers || [])].sort((a, b) => { const left = a[sort.key]; const right = b[sort.key]; const comparison = typeof left === 'string' && typeof right === 'string' ? left.localeCompare(right) : Number(left ?? Number.NEGATIVE_INFINITY) - Number(right ?? Number.NEGATIVE_INFINITY); return sort.direction === 'asc' ? comparison : -comparison; }), [data, sort]);
  const toggle = (key: SortKey) => setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }));
  const heading = (key: SortKey, label: string) => <button type="button" onClick={() => toggle(key)}>{label}{sort.key === key ? (sort.direction === 'asc' ? ' (asc)' : ' (desc)') : ''}</button>;
  return <section className="panel peer-comparison-panel"><div className="panel-heading"><div><h2>Peer Comparison</h2><p>FMP quote data for this stock and its industry peers</p></div>{data?.stale && <span className="data-provider stale">Data may be outdated</span>}</div>
    {!data && !error && <div className="peer-skeleton" aria-label="Loading peer comparison"><i/><i/><i/><i/><i/></div>}
    {error && <div className="inline-error">{error}</div>}
    {data && data.peers.length === 0 && <div className="advanced-placeholder"><p>No peer comparison data is available for {ticker}.</p></div>}
    {data && data.peers.length > 0 && <div className="peer-table-wrap"><table><thead><tr><th>{heading('symbol', 'Symbol')}</th><th>{heading('price', 'Price')}</th><th>{heading('pe', 'P/E')}</th><th>{heading('marketCap', 'Market Cap')}</th><th>{heading('eps', 'EPS')}</th></tr></thead><tbody>{rows.map((row) => <tr key={row.symbol} className={row.symbol === data.ticker ? 'current-peer' : ''}><td><strong>{row.symbol}</strong>{row.symbol === data.ticker && <small>Current</small>}</td><td>{currency(row.price)}</td><td>{decimal(row.pe)}</td><td>{compactCurrency(row.marketCap)}</td><td>{decimal(row.eps)}</td></tr>)}</tbody></table></div>}
  </section>;
}
