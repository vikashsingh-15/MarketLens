import { Schema, model } from 'mongoose';

export interface IPeerCache { ticker: string; data: Record<string, unknown>; fetchedAt: Date; expiresAt: Date; retainedUntil: Date; lastError?: string; lastErrorAt?: Date; }
const schema = new Schema<IPeerCache>({
  ticker: { type: String, required: true, unique: true, uppercase: true, index: true }, data: { type: Schema.Types.Mixed, required: true }, fetchedAt: { type: Date, required: true }, expiresAt: { type: Date, required: true, index: true },
  // Keep stale results for fallback; freshness is controlled by expiresAt, not deletion.
  retainedUntil: { type: Date, required: true, index: { expires: 0 } }, lastError: String, lastErrorAt: Date,
}, { timestamps: true, collection: 'peerCache' });
export const PeerCache = model<IPeerCache>('PeerCache', schema);
