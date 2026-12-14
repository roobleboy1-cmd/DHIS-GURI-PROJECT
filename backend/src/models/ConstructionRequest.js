import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const constructionRequestSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    houseId: { type: mongoose.Schema.Types.ObjectId, ref: 'House', default: null, index: true },
    engineerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    contractorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    description: { type: String, default: null },
    budget: { type: Number, default: 0, min: 0 },
    location: { type: String, trim: true, default: null },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
      index: true,
    },
    adminNotes: { type: String, default: null },
  },
  buildexaSchemaOptions()
);

const ConstructionRequest = mongoose.model('ConstructionRequest', constructionRequestSchema);
export default ConstructionRequest;
