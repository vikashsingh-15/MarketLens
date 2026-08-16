import { Schema, model, type HydratedDocument } from 'mongoose';

export interface IUser { googleId: string; name: string; email: string; avatar?: string; createdAt: Date; updatedAt: Date }
const schema = new Schema<IUser>({
  googleId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  avatar: String,
}, { timestamps: true });
export type UserDocument = HydratedDocument<IUser>;
export const User = model<IUser>('User', schema);
