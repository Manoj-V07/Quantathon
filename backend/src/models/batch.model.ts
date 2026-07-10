import { Schema, model, Document } from 'mongoose';

export interface IBatch extends Document {
  batchId: string;
  name: string;
  description?: string;
  manufacturer: Schema.Types.ObjectId;
  publicKeyHex: string;
  createdAt: Date;
  updatedAt: Date;
}

const batchSchema = new Schema<IBatch>({
  batchId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  description: { type: String },
  manufacturer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  publicKeyHex: { type: String, required: true },
}, {
  timestamps: true,
});

export const Batch = model<IBatch>('Batch', batchSchema);
