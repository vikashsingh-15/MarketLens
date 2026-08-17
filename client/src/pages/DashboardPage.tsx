import { BarChart3, Building2, CalendarDays, RefreshCw, ShoppingCart, TrendingDown } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConsensusFilter, type ConsensusFilterValue } from '../components/ConsensusFilter';
import { CorporateEventList } from '../components/CorporateEventList';
import { ALL_DATE_RANGE, DateRangeFilter, dateInputValue, dateRangeParams, type DateRangeValue } from '../components/DateRangeFilter';
import { HotStocksTable } from '../components/HotStocksTable';
import { EmptyState, Loading } from '../components/Loading';
import { MarketMoodGauge } from '../components/MarketMoodGauge';
import { MarketNewsHighlights } from '../components/MarketNewsHighlights';
import { RecommendationsTable } from '../components/RecommendationsTable';
import { StatCard } from '../components/StatCard';
import { api, getApiErrorMessage } from '../services/api';
import type { CalendarFocus, DashboardData } from '../types';

type SyncSummary = { publishers: number; feedsAttempted: number; feedsCompleted: number; feedItems: number; webItems: number; sentimentAnalyzed: number; sentimentFallbacks: number; recommendationsCreated: number; duplicates: number; normalizationMisses: number; errors: number };

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SyncSummary | null>(null);
  const [syncError, setSyncError] = useState('');
  const [hotStockFilter, setHotStockFilter] = useState<ConsensusFilterValue>('ALL');
  const [dateRange, setDateRange] = useState<DateRangeValue>(ALL_DATE_RANGE);
  const [focusDate, setFocusDate] = useState(() => dateInputValue(new Date()));
  const [focus, setFocus] = useState<CalendarFocus | null>(null);

  const loadDashboard = useCallback(async () => {
    const response = await api.get('/dashboard', { params: { ...dateRangeParams(dateRange), eventDate: focusDate } });
    setData(response.data);
  }, [dateRange, focusDate]);

  useEffect(() => {
    void loadDashboard();
    const timer = window.setInterval(() => void loadDashboard(), 30_000);
    return () => window.clearInterval(timer);
  }, [loadDashboard]);

  useEffect(() => {
    api.get('/calendar/focus', { params: { date: focusDate } })
      .then(({ data: focusData }) => setFocus(focusData))
      .catch(() => setFocus({ date: focusDate, events: [], total: 0 }));
  }, [focusDate]);

  const scanRecommendations = async () => {
    setSyncing(true); setSyncError(''); setSyncResult(null);
    try {
      const response = await api.post('/dashboard/refresh');
      setSyncResult(response.data.summary);
      await loadDashboard();
    } catch (error: unknown) {
      setSyncError(getApiErrorMessage(error, 'Recommendation scan failed. Check the backend console for details.'));
    } finally { setSyncing(false); }
  };

  if (!data) return <Loading/>;
  const hotStocks = (hotStockFilter === 'ALL' ? data.hotStocks : data.hotStocks.filter((stock) => stock.consensus === hotStockFilter)).slice(0, 6);

  return <>
    <div className="page-heading"><div><p className="eyebrow">Market overview</p><h1>Dashboard</h1><p>Validated broker recommendations extracted from financial publishers.</p></div><button className="sync-button" onClick={scanRecommendations} disabled={syncing}><RefreshCw size={16} className={syncing ? 'spin' : ''}/>{syncing ? 'Scanning all sources…' : 'Scan all news'}</button></div>
    <DateRangeFilter value={dateRange} onChange={setDateRange}/>
    {syncResult && <div className="sync-status success">Scan complete: {syncResult.feedsCompleted}/{syncResult.feedsAttempted} RSS feeds completed, {syncResult.feedItems + syncResult.webItems} source items checked, {syncResult.sentimentAnalyzed} AI analyses, {syncResult.sentimentFallbacks} provisional analyses, and {syncResult.recommendationsCreated} new recommendations.</div>}
    {syncError && <div className="sync-status error">{syncError}</div>}
    <div className="stats-grid"><StatCard label="Recommendations Today" value={data.summary.recommendationsToday} icon={BarChart3}/><StatCard label="Stocks Covered" value={data.summary.stocksCovered} icon={Building2} tone="violet"/><StatCard label="Buy Recommendations" value={data.summary.buyRecommendations} icon={ShoppingCart} tone="green"/><StatCard label="Sell Recommendations" value={data.summary.sellRecommendations} icon={TrendingDown} tone="red"/></div>
    <div className="market-intelligence-grid"><MarketMoodGauge mood={data.marketMood} hotStocks={data.hotStocks.slice(0, 5)}/><MarketNewsHighlights data={data.marketNews}/></div>
    <section className="panel"><div className="panel-heading"><div><h2>Hot Stocks</h2><p>Most widely covered by unique brokers</p></div><div className="panel-actions"><ConsensusFilter value={hotStockFilter} onChange={setHotStockFilter}/><Link to="/hot-stocks">View all →</Link></div></div>{hotStocks.length ? <HotStocksTable stocks={hotStocks} compact/> : <EmptyState>{`No ${hotStockFilter} consensus stocks are available.`}</EmptyState>}</section>
    <div className="dashboard-split"><section className="panel"><div className="panel-heading"><div><h2>Strong Buy Consensus</h2><p>Stocks with at least 60% BUY ratings</p></div></div>{data.strongBuys.length ? <div className="consensus-list">{data.strongBuys.map((item) => <Link to={`/stocks/${item.stock.symbol}`} key={item.stock.symbol}><span className="ticker-circle">{item.stock.symbol.slice(0, 2)}</span><div><strong>{item.stock.symbol}</strong><small>{item.stock.companyName}</small></div><div className="percent"><strong>{item.buyPercentage}%</strong><small>BUY</small></div></Link>)}</div> : <EmptyState>No BUY consensus is available yet.</EmptyState>}</section>
      <section className="panel latest-panel"><div className="panel-heading"><div><h2>Latest Recommendations</h2><p>Newest validated analyst calls</p></div><Link to="/recommendations">View all →</Link></div>{data.latest.length ? <RecommendationsTable recommendations={data.latest.slice(0, 5)}/> : <EmptyState>No recommendations have been extracted yet.</EmptyState>}</section></div>
    <section className="panel focus-panel"><div className="panel-heading"><div><h2>Focus for Today</h2><p>Important BSE corporate events for the selected date</p></div><div className="focus-date"><CalendarDays size={15}/><input type="date" value={focusDate} onChange={(event) => setFocusDate(event.target.value)}/><button type="button" onClick={() => setFocusDate(dateInputValue(new Date()))}>Today</button><Link to="/calendar">Full calendar →</Link></div></div>{focus?.events.length ? <CorporateEventList events={focus.events.slice(0, 12)} compact/> : <EmptyState>{focus ? 'No BSE corporate events are scheduled for this date.' : 'Loading corporate events…'}</EmptyState>}</section>
  </>;
}
