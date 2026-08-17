import { Activity } from 'lucide-react';
import type { MarketMood } from '../types';

export function MarketMoodGauge({ mood }: { mood: MarketMood }) {
  const index = Math.max(0, Math.min(100, mood.index));
  return <section className="panel mood-panel">
    <div className="panel-heading"><div><h2>Market Mood Index</h2><p>Recency-weighted sentiment across the last {mood.windowHours || 24} hours</p></div><Activity size={19}/></div>
    <div className="mood-content">
      <div className="mood-gauge" aria-label={`Market mood ${mood.label}, index ${index} out of 100`}>
        <div className="mood-arc"><span className="mood-needle" style={{ transform: `rotate(${index * 1.8 - 90}deg)` }}/><i/></div>
        <strong>{index}</strong><span className={`sentiment-badge ${mood.label.toLowerCase()}`}>{mood.label}</span>
      </div>
      <div className="mood-breakdown">
        <div><span>Bullish</span><strong>{mood.counts.BULLISH}</strong></div>
        <div><span>Neutral</span><strong>{mood.counts.NEUTRAL}</strong></div>
        <div><span>Bearish</span><strong>{mood.counts.BEARISH}</strong></div>
        <p>Based on {mood.articleCount} analyzed news {mood.articleCount === 1 ? 'item' : 'items'}. 50 is neutral.</p>
      </div>
    </div>
  </section>;
}
