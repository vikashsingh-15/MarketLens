import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_DATE_RANGE, DateRangeFilter, dateRangeParams, type DateRangeValue } from '../components/DateRangeFilter';
import { EmptyState, Loading } from '../components/Loading';
import { RecommendationBadge } from '../components/RecommendationBadge';
import { api } from '../services/api';
import type { Analytics, Stock } from '../types';
import { formatCurrency } from '../utils/format';
type WatchItem = { stock: Stock; analytics: Analytics | null };
export function WatchlistPage() {
  const [items, setItems] = useState<WatchItem[] | null>(null); const [dateRange, setDateRange] = useState<DateRangeValue>(ALL_DATE_RANGE); const load = () => api.get('/watchlist', { params: dateRangeParams(dateRange) }).then(({ data }) => setItems(data)); useEffect(() => { void load(); }, [dateRange]);
  const remove = async (symbol: string) => { await api.delete(`/watchlist/${symbol}`); setItems((current) => current?.filter((item) => item.stock.symbol !== symbol) || []); };
  if (!items) return <Loading/>;
  return <><div className="page-heading"><div><p className="eyebrow">Your coverage</p><h1>Watchlist</h1><p>Keep the stocks you care about close at hand.</p></div></div><DateRangeFilter value={dateRange} onChange={setDateRange}/>{items.length ? <div className="watchlist-grid">{items.map(({ stock, analytics }) => <article className="watch-card" key={stock.symbol}><div className="watch-card-head"><Link to={`/stocks/${stock.symbol}`}><span className="ticker-circle large">{stock.symbol.slice(0,2)}</span><div><h2>{stock.symbol}</h2><p>{stock.companyName}</p></div></Link><button className="icon-button danger" onClick={() => remove(stock.symbol)} title="Remove"><Trash2 size={18}/></button></div><div className="watch-metrics"><span><small>Consensus</small>{analytics ? <RecommendationBadge value={analytics.consensus}/> : '—'}</span><span><small>Brokers</small><strong>{analytics?.uniqueBrokerCount || 0}</strong></span><span><small>Buy</small><strong className="buy-text">{analytics?.buyPercentage || 0}%</strong></span><span><small>Median Target</small><strong>{formatCurrency(analytics?.medianTarget)}</strong></span></div></article>)}</div> : <EmptyState>Your watchlist is empty. Open a stock to add it here.</EmptyState>}</>;
}
