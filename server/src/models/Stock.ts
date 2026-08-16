import { Schema, model } from 'mongoose';
export interface IStock { symbol: string; companyName: string; exchange: string; aliases: string[] }
const schema = new Schema<IStock>({
  symbol: { type: String, required: true, unique: true, uppercase: true, index: true },
  companyName: { type: String, required: true },
  exchange: { type: String, required: true, default: 'NSE' },
  aliases: { type: [String], default: [] },
});
export const Stock = model<IStock>('Stock', schema);
