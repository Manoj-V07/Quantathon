import { Schema, model, Document } from 'mongoose';

export interface IDigitalTwin extends Document {
  productId: string;
  batch: Schema.Types.ObjectId;
  manufacturer: Schema.Types.ObjectId;
  status: 'registered' | 'in_transit' | 'delivered' | 'flagged';
  currentOwner: Schema.Types.ObjectId;
  publicKeyHex: string;
  encryptedPrivateKey: {
    ivHex: string;
    encryptedDataHex: string;
    authTagHex: string;
  };
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const digitalTwinSchema = new Schema<IDigitalTwin>({
  productId: { type: String, required: true, unique: true, index: true },
  batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
  manufacturer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    required: true,
    enum: ['registered', 'in_transit', 'delivered', 'flagged'],
    default: 'registered',
  },
  currentOwner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  publicKeyHex: { type: String, required: true },
  encryptedPrivateKey: {
    ivHex: { type: String, required: true },
    encryptedDataHex: { type: String, required: true },
    authTagHex: { type: String, required: true },
  },
  metadata: { type: Schema.Types.Mixed, default: {} },
}, {
  timestamps: true,
});

export const DigitalTwin = model<IDigitalTwin>('DigitalTwin', digitalTwinSchema);
