import { Stock } from '../../models/Stock.js';
import { Broker } from '../../models/Broker.js';
import { Publisher } from '../../models/Publisher.js';

const stocks = [
  ['TCS', 'Tata Consultancy Services', ['TCS Ltd', 'Tata Consultancy']],
  ['INFY', 'Infosys', ['Infosys Ltd', 'Infosys Limited']],
  ['RELIANCE', 'Reliance Industries', ['RIL', 'Reliance Industries Ltd']],
  ['HDFCBANK', 'HDFC Bank', ['HDFC Bank Ltd']],
  ['ICICIBANK', 'ICICI Bank', ['ICICI Bank Ltd']],
  ['SBIN', 'State Bank of India', ['SBI', 'State Bank']],
  ['M&M', 'Mahindra & Mahindra', ['M&M Ltd', 'Mahindra and Mahindra']],
  ['TATAMOTORS', 'Tata Motors', ['Tata Motors Ltd']],
  ['BHARTIARTL', 'Bharti Airtel', ['Airtel', 'Bharti Airtel Ltd']],
  ['ITC', 'ITC Limited', ['ITC Ltd']],
] as const;

const supplementalStocks = [
  { symbol: 'TANFACIND', companyName: 'Tanfac Industries Limited', exchange: 'BSE', aliases: ['Tanfac Ind'] },
  { symbol: 'LODHA', companyName: 'Lodha Developers Limited', exchange: 'NSE', aliases: ['Macrotech Developers'] },
  { symbol: 'GMRAIRPORT', companyName: 'GMR Airports Limited', exchange: 'NSE', aliases: ['GMR Infra'] },
] as const;

const brokers = [
  ['Jefferies', ['Jefferies India', 'Jefferies Financial']], ['Nomura', ['Nomura India']],
  ['CLSA', ['CLSA India']], ['Morgan Stanley', ['Morgan Stanley India']],
  ['JP Morgan', ['JPMorgan', 'J.P. Morgan']], ['Goldman Sachs', ['Goldman Sachs India']],
  ['Kotak Institutional Equities', ['Kotak Equities', 'Kotak Institutional']],
  ['Motilal Oswal', ['MOSL', 'Motilal Oswal Financial Services']],
] as const;

const publishers = [
  {
    name: 'ET Markets',
    rssUrl: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms',
    webUrls: ['https://economictimes.indiatimes.com/markets/stock-recos/newrecos/all'],
    website: 'https://economictimes.indiatimes.com/markets',
    enabled: true,
  },
  {
    name: 'Moneycontrol',
    // Desktop RSS/listing endpoints reject server requests with HTTP 403.
    // Moneycontrol's public mobile listing exposes the stock-advice links.
    rssUrl: '',
    webUrls: ['https://m.moneycontrol.com/markets/stock-advice/'],
    website: 'https://www.moneycontrol.com',
    enabled: true,
  },
  { name: 'Mint', rssUrl: 'https://www.livemint.com/rss/markets', website: 'https://www.livemint.com/market', enabled: true },
  { name: 'Trendlyne', webUrls: ['https://trendlyne.com/research-reports/all/'], website: 'https://trendlyne.com', enabled: true },
];

export async function ensureReferenceData() {
  await Stock.bulkWrite([
    ...stocks.map(([symbol, companyName, aliases]) => ({ updateOne: { filter: { symbol }, update: { $set: { symbol, companyName, exchange: 'NSE', aliases: [symbol, companyName, ...aliases] } }, upsert: true } })),
    ...supplementalStocks.map(({ symbol, companyName, exchange, aliases }) => ({ updateOne: { filter: { symbol }, update: { $set: { symbol, companyName, exchange, aliases: [symbol, companyName, ...aliases] } }, upsert: true } })),
  ]);
  await Broker.bulkWrite(brokers.map(([name, aliases]) => ({ updateOne: { filter: { name }, update: { $set: { name, aliases: [...aliases] } }, upsert: true } })));
  await Publisher.bulkWrite(publishers.map((publisher) => ({ updateOne: { filter: { name: publisher.name }, update: { $set: publisher }, upsert: true } })));
  return { stocks: stocks.length + supplementalStocks.length, brokers: brokers.length, publishers: publishers.length };
}
