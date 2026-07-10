import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  passwordHash: string;
  role: 'manufacturer' | 'retailer' | 'consumer';
  name: string;
  email: string;
}

const userSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, enum: ['manufacturer', 'retailer', 'consumer'] },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
}, {
  timestamps: true,
});

export const User = model<IUser>('User', userSchema);
