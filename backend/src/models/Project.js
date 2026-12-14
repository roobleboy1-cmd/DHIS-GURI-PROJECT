import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const projectSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ConstructionRequest', default: null, index: true },
    engineerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contractorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    location: { type: String, trim: true, default: null },
    budget: { type: Number, default: 0, min: 0 },
    startDate: { type: Date, default: null },
    estimatedEndDate: { type: Date, default: null },
    actualEndDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ['planning', 'in_progress', 'paused', 'completed', 'cancelled'],
      default: 'planning',
      index: true,
    },
    progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
  },
  buildexaSchemaOptions()
);

const Project = mongoose.model('Project', projectSchema);
export default Project;
