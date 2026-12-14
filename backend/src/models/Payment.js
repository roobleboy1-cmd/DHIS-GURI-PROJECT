import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const paymentSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, trim: true, default: null },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    referenceNumber: { type: String, trim: true, default: null, index: true },
    description: { type: String, default: null },
    gatewayConfigured: { type: Boolean, default: false },
    paidAt: { type: Date, default: null },
  },
  buildexaSchemaOptions()
);

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
