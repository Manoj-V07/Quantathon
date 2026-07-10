import { Schema, model, Document } from 'mongoose';

export interface IScanLog extends Document {
  productId: string;
  timestamp: Date;
  location?: {
    latitude: number;
    longitude: number;
  };
  status: 'success' | 'failed';
  trustScore: number;
  failReason?: string;
}

const scanLogSchema = new Schema<IScanLog>({
  productId: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, required: true },
  location: {
    latitude: { type: Number },
    longitude: { type: Number },
  },
  status: { type: String, required: true, enum: ['success', 'failed'] },
  trustScore: { type: Number, required: true },
  failReason: { type: String },
});

export const ScanLog = model<IScanLog>('ScanLog', scanLogSchema);
