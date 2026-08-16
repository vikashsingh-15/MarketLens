import axios from 'axios';
import { parse } from 'csv-parse/sync';
import { Stock } from '../../models/Stock.js';

const NSE_EQUITY_MASTER = 'https://nsearchives.nseindia.com/content/equities/EQUITY_L.csv';

type NseEquityRow = { SYMBOL?: string; 'NAME OF COMPANY'?: string; SERIES?: string };

export async function syncNseStocks() {
  const { data } = await axios.get<string>(NSE_EQUITY_MASTER, {
    timeout: 15000,
    responseType: 'text',
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MarketLens/1.0)' },
  });
  const rows = parse(data, { columns: true, skip_empty_lines: true, trim: true, bom: true }) as NseEquityRow[];
  const equities = rows.filter((row) => row.SYMBOL && row['NAME OF COMPANY'] && (!row.SERIES || row.SERIES === 'EQ'));
  if (!equities.length) throw new Error('NSE equity master returned no usable records');
  await Stock.bulkWrite(equities.map((row) => {
    const symbol = row.SYMBOL!.trim().toUpperCase();
    const companyName = row['NAME OF COMPANY']!.trim();
    return {
      updateOne: {
        filter: { symbol },
        update: {
          $set: { symbol, companyName, exchange: 'NSE' },
          $addToSet: { aliases: { $each: [symbol, companyName] } },
        },
        upsert: true,
      },
    };
  }), { ordered: false });
  return equities.length;
}
