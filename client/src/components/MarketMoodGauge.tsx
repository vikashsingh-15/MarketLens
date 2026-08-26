import { Activity, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Analytics, MarketMood } from '../types';
import { RecommendationBadge } from './RecommendationBadge';

type MarketMoodGaugeProps = {
  mood: MarketMood;
  hotStocks: Analytics[];
  onRefreshMood: () => void;
  onRefreshHotStocks: () => void;
  refreshingMood: boolean;
  refreshingHotStocks: boolean;
};


export function MarketMoodGauge({ mood, hotStocks, onRefreshMood, onRefreshHotStocks, refreshingMood, refreshingHotStocks }: MarketMoodGaugeProps) {
  const index = Math.max(0, Math.min(100, mood.index));
  const angle = index * 1.8 - 180;
  return <section className="panel mood-panel">
    <div className="panel-heading"><div><h2>Market Mood Index</h2><p>Recency-weighted sentiment across the last {mood.windowHours || 24} hours</p></div><div className="panel-actions"><button type="button" className="panel-refresh-button" onClick={onRefreshMood} disabled={refreshingMood}><RefreshCw size={13} className={refreshingMood ? 'spin' : ''}/>{refreshingMood ? 'UpdatingÃ¢â‚¬Â¦' : 'Refresh'}</button><Activity size={19}/></div></div>
    <div className="mood-content">
      <div className="mood-gauge" aria-label={`Market mood ${mood.label}, index ${index} out of 100`}>
        <div className="mood-arc"><span className="mood-needle" style={{ transform: `rotate(${angle}deg)` }}/><i/></div>
        <div className="mood-score"><strong>{index}</strong><span>/ 100</span></div>
        <span className={`sentiment-badge ${mood.label.toLowerCase()}`}>{mood.label}</span>
      </div>
      <div className="mood-breakdown">
        <div><span>Bullish</span><strong>{mood.counts.BULLISH}</strong></div>
        <div><span>Neutral</span><strong>{mood.counts.NEUTRAL}</strong></div>
        <div><span>Bearish</span><strong>{mood.counts.BEARISH}</strong></div>
        <p>Based on <strong>{mood.articleCount}</strong> distinct {mood.articleCount === 1 ? 'story' : 'stories'}{mood.rawArticleCount && mood.rawArticleCount !== mood.articleCount ? ` combined from ${mood.rawArticleCount} articles` : ''}. A score of 50 is neutral.</p>
      </div>
    </div>
    <div className="mood-hot-stocks">
      <div className="mood-hot-heading">
        <div><strong>Hot Stock Recommendations</strong><small>Latest call per broker from the last 180 days</small></div>
        <div className="panel-actions"><button type="button" className="panel-refresh-button" onClick={onRefreshHotStocks} disabled={refreshingHotStocks}><RefreshCw size={13} className={refreshingHotStocks ? 'spin' : ''}/>{refreshingHotStocks ? 'UpdatingÃ¢â‚¬Â¦' : 'Refresh'}</button><Link to="/hot-stocks">View all Ã¢â€ â€™</Link></div>
      </div>
      {hotStocks.length ? <div className="mood-hot-list">
        {hotStocks.slice(0, 10).map((item, index) => <Link to={`/stocks/${item.stock.symbol}`} key={item.stock.symbol}>
          <span className="mood-hot-rank">{index + 1}</span>
          <span className="mood-hot-company"><strong>{item.stock.symbol}</strong><small>{item.stock.companyName}</small></span>
          <span className="mood-hot-coverage"><strong>{item.uniqueBrokerCount}</strong><small>brokers</small></span>
          <span className="mood-hot-buy"><strong>{item.buyPercentage}%</strong><small>BUY</small></span>
          <RecommendationBadge value={item.consensus}/>
        </Link>)}
      </div> : <p className="mood-hot-empty">Hot stock coverage will appear after recommendations are ingested.</p>}
    </div>
  </section>;
}
