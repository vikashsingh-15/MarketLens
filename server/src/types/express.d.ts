import type { IUser } from '../models/User.js';
import type { Types } from 'mongoose';

declare global {
  namespace Express {
    interface User extends IUser { _id: Types.ObjectId }
  }
}

export {};
