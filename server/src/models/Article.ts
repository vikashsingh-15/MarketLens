import { Schema, model, type Types } from 'mongoose';
export interface IArticle { publisher: Types.ObjectId; title: string; url: string; description?: string; content?: string; publishedAt: Date; processed: boolean; createdAt: Date }
const schema = new Schema<IArticle>({
  publisher: { type: Schema.Types.ObjectId, ref: 'Publisher', required: true },
  title: { type: String, required: true },
  url: { type: String, required: true, unique: true, index: true },
  description: String,
  content: String,
  publishedAt: { type: Date, required: true },
  processed: { type: Boolean, default: false, index: true },
}, { timestamps: { createdAt: true, updatedAt: false } });
export const Article = model<IArticle>('Article', schema);
