import { Article, type NewsSentimentLabel } from '../../models/Article.js';
import { Stock } from '../../models/Stock.js';

const bullishTerms: Array<[RegExp, number]> = [
  [/\b(record (?:profit|revenue|sales|high))\b/gi, 2.5], [/\b(beat estimates?|upgraded?|rate cut|tax cut|stimulus|strong growth)\b/gi, 2],
  [/\b(rally|surge[ds]?|soar(?:s|ed)?|gain(?:s|ed)?|growth|expansion|profit|bullish|outperform)\b/gi, 1],
  [/\b(order win|approval|acquisition|investment|dividend|buyback)\b/gi, 1.25],
];
const bearishTerms: Array<[RegExp, number]> = [
  [/\b(record (?:loss|low)|miss(?:ed|es)? estimates?)\b/gi, 2.5], [/\b(downgraded?|rate hike|tax hike|recession|default|fraud)\b/gi, 2],
  [/\b(crash|plunge[ds]?|slump|fall(?:s|en)?|decline[ds]?|loss|bearish|underperform|layoffs?)\b/gi, 1],
  [/\b(probe|penalty|lawsuit|warning|risk|inflation|slowdown)\b/gi, 1.25],
];

const countWeightedTerms = (text: string, terms: Array<[RegExp, number]>) => terms.reduce((sum, [pattern, weight]) => {
  pattern.lastIndex = 0;
  return sum + (text.match(pattern)?.length || 0) * weight;
}, 0);

export const sentimentLabelForScore = (score: number): NewsSentimentLabel => score > 0.15 ? 'BULLISH' : score < -0.15 ? 'BEARISH' : 'NEUTRAL';

export function fallbackNewsSentiment(text: string) {
  const plainText = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const positive = countWeightedTerms(plainText, bullishTerms);
  const negative = countWeightedTerms(plainText, bearishTerms);
  const evidence = positive + negative;
  const score = evidence ? Math.max(-1, Math.min(1, (positive - negative) / Math.max(4, evidence))) : 0;
  const label = sentimentLabelForScore(score);
  return {
    sentimentLabel: label,
    sentimentScore: Number(score.toFixed(3)),
    sentimentConfidence: evidence ? Math.min(0.65, 0.3 + evidence * 0.04) : 0.2,
    sentimentReason: evidence ? `Provisional lexical signal from ${Math.round(positive)} positive and ${Math.round(negative)} negative weighted cues.` : 'No strong directional language was detected.',
    sentimentMethod: 'LEXICON_FALLBACK' as const,
  };
}

function aggregateMood(items: Array<{ sentimentScore?: number; sentimentConfidence?: number; publishedAt: Date }>) {
  const now = Date.now();
  let weightedScore = 0;
  let totalWeight = 0;
  for (const item of items) {
    const ageHours = Math.max(0, (now - new Date(item.publishedAt).getTime()) / 3_600_000);
    const recencyWeight = Math.exp(-ageHours / 24);
    const weight = recencyWeight * Math.max(0.2, item.sentimentConfidence || 0.5);
    weightedScore += (item.sentimentScore || 0) * weight;
    totalWeight += weight;
  }
  const score = totalWeight ? Math.max(-1, Math.min(1, weightedScore / totalWeight)) : 0;
  return { score: Number(score.toFixed(3)), index: Math.round((score + 1) * 50), label: sentimentLabelForScore(score) };
}

export async function getMarketMood(hours = 24) {
  const since = new Date(Date.now() - Math.max(1, Math.min(hours, 168)) * 3_600_000);
  const articles = await Article.find({ sentimentProcessed: true, publishedAt: { $gte: since }, sentimentScore: { $exists: true } })
    .select('sentimentLabel sentimentScore sentimentConfidence publishedAt')
    .lean();
  const mood = aggregateMood(articles);
  const counts = { BULLISH: 0, BEARISH: 0, NEUTRAL: 0 };
  for (const article of articles) if (article.sentimentLabel) counts[article.sentimentLabel]++;
  return { ...mood, counts, articleCount: articles.length, windowHours: hours, asOf: new Date().toISOString() };
}

export async function getStockNewsSentiment(symbol: string, limit = 30) {
  const normalized = symbol.trim().toUpperCase();
  const stock = await Stock.findOne({ active: { $ne: false }, $or: [{ symbol: normalized }, { aliases: normalized }] }).lean();
  if (!stock) return null;
  const items = await Article.find({ sentimentProcessed: true, mentionedStocks: stock._id })
    .sort({ publishedAt: -1 })
    .limit(Math.max(1, Math.min(limit, 100)))
    .select('title url description publishedAt sentimentLabel sentimentScore sentimentConfidence sentimentReason sentimentMethod mentionedStocks publisher analyzedAt')
    .populate('publisher', 'name website')
    .populate('mentionedStocks', 'symbol companyName')
    .lean();
  const mood = aggregateMood(items);
  const counts = { BULLISH: 0, BEARISH: 0, NEUTRAL: 0 };
  for (const article of items) if (article.sentimentLabel) counts[article.sentimentLabel]++;
  return { stock, summary: { ...mood, counts, articleCount: items.length }, items };
}
