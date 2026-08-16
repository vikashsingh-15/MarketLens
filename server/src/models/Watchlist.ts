import { Schema, model, type Types } from 'mongoose';
export interface IWatchlist { user: Types.ObjectId; stocks: Types.ObjectId[] }
const schema = new Schema<IWatchlist>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  stocks: [{ type: Schema.Types.ObjectId, ref: 'Stock' }],
});
export const Watchlist = model<IWatchlist>('Watchlist', schema);
