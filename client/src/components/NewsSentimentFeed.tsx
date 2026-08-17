import { ExternalLink, Newspaper } from 'lucide-react';
import type { StockNewsSentiment } from '../types';
import { EmptyState } from './Loading';

const score = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}`;

export function NewsSentimentFeed({ data }: { data: StockNewsSentiment }) {
  return <section className="panel news-sentiment-panel">
    <div className="panel-heading"><div><h2>News Sentiment</h2><p>Articles that explicitly mention {data.stock.symbol}</p></div><div className="stock-mood-summary"><Newspaper size={16}/><strong>{data.summary.index}</strong><span className={`sentiment-badge ${data.summary.label.toLowerCase()}`}>{data.summary.label}</span></div></div>
    {data.items.length ? <div className="sentiment-feed">{data.items.map((item) => <article key={item._id}>
      <div className="sentiment-feed-meta"><span className={`sentiment-badge ${item.sentimentLabel.toLowerCase()}`}>{item.sentimentLabel}</span><b>{score(item.sentimentScore)}</b><span>{item.publisher?.name || 'Financial news'}</span><time>{new Date(item.publishedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</time></div>
      <a href={item.url} target="_blank" rel="noreferrer"><strong>{item.title}</strong><ExternalLink size={13}/></a>
      {item.sentimentReason && <p>{item.sentimentReason}</p>}
      {item.sentimentMethod === 'LEXICON_FALLBACK' && <small>Provisional sentiment; AI re-analysis is queued.</small>}
    </article>)}</div> : <EmptyState>No analyzed news currently mentions this ticker.</EmptyState>}
  </section>;
}
