import { BookmarkPlus, Check, Target, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Loading } from '../components/Loading';
import { ALL_DATE_RANGE, DateRangeFilter, dateInputValue, dateRangeParams, type DateRangeValue } from '../components/DateRangeFilter';
import { RecommendationBadge } from '../components/RecommendationBadge';
import { RecommendationsTable } from '../components/RecommendationsTable';
import { api } from '../services/api';
import type { Analytics, Recommendation, Stock } from '../types';
import { formatCurrency } from '../utils/format';
export function StockDetailsPage() {
  const { symbol = '' } = useParams(); const [data, setData] = useState<{ stock: Stock; analytics: Analytics } | null>(null); const [recommendations, setRecommendations] = useState<Recommendation[]>([]); const [added, setAdded] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeValue>(ALL_DATE_RANGE);
  useEffect(() => { const params = { ...dateRangeParams(dateRange), eventDate: dateRange.to || dateInputValue(new Date()) }; Promise.all([api.get(`/stocks/${symbol}`, { params }), api.get(`/stocks/${symbol}/recommendations`, { params })]).then(([stock, recs]) => { setData(stock.data); setRecommendations(recs.data); }); }, [symbol, dateRange]);
  if (!data) return <Loading/>; const a = data.analytics; const chart = [{ name: 'BUY', value: a?.buyCount || 0, color: '#16a66a' }, { name: 'HOLD', value: a?.holdCount || 0, color: '#d5a022' }, { name: 'SELL', value: a?.sellCount || 0, color: '#e14f4f' }];
  const publisherCount = new Set(recommendations.flatMap((item) => [...(item.articles || []), ...(item.article ? [item.article] : [])].map((article) => article.publisher?._id).filter(Boolean))).size;
  const add = async () => { await api.post(`/watchlist/${symbol}`); setAdded(true); };
  return <><div className="stock-hero"><div><div className="stock-title"><span className="ticker-circle large">{data.stock.symbol.slice(0, 2)}</span><div><h1>{data.stock.symbol}</h1><p>{data.stock.companyName} · {data.stock.exchange}</p></div></div></div><button className="primary-button" onClick={add} disabled={added}>{added ? <Check size={18}/> : <BookmarkPlus size={18}/>} {added ? 'Added' : 'Add to Watchlist'}</button></div>
  <DateRangeFilter value={dateRange} onChange={setDateRange}/>
  <div className="detail-stats"><div><small>Consensus</small>{a ? <RecommendationBadge value={a.consensus}/> : '—'}</div><div><small>Unique Brokers</small><strong><Users size={18}/>{a?.uniqueBrokerCount || 0}</strong></div><div><small>BUY %</small><strong className="buy-text">{a?.buyPercentage || 0}%</strong></div><div><small>HOLD %</small><strong>{a?.holdPercentage || 0}%</strong></div><div><small>SELL %</small><strong className="sell-text">{a?.sellPercentage || 0}%</strong></div><div><small>Median Target</small><strong><Target size={18}/>{formatCurrency(a?.medianTarget)}</strong></div></div>
  <div className="detail-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h2>Rating Distribution</h2><p>{a?.totalRecommendations || 0} broker recommendations</p></div></div><div className="chart-row"><ResponsiveContainer width="55%" height={220}><PieChart><Pie data={chart} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3}>{chart.map((entry) => <Cell key={entry.name} fill={entry.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="chart-legend">{chart.map((item) => <div key={item.name}><span style={{ background: item.color }}/><strong>{item.name}</strong><em>{item.value}</em></div>)}</div></div></section><section className="panel target-panel"><div className="panel-heading"><div><h2>Target Snapshot</h2><p>Based on published targets</p></div></div><div className="target-value"><small>Median price target</small><strong>{formatCurrency(a?.medianTarget)}</strong><p>Average: {formatCurrency(a?.averageTarget)}</p></div></section></div>
  <section className="panel"><div className="panel-heading"><div><h2>Broker Recommendations</h2><p>{recommendations.length} calls from {a?.uniqueBrokerCount || 0} brokers across {publisherCount} publishers</p></div></div><RecommendationsTable recommendations={recommendations} showPrevious/></section></>;
}
