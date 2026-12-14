import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const workerProfileSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // Supervising engineer or contractor managing this worker
    supervisorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    skill: { type: String, trim: true, default: null, index: true },
    experienceYears: { type: Number, default: 0, min: 0 },
    dailyRate: { type: Number, default: 0, min: 0 },
    availabilityStatus: {
      type: String,
      enum: ['available', 'busy', 'unavailable'],
      default: 'available',
      index: true,
    },
  },
  buildexaSchemaOptions()
);

const WorkerProfile = mongoose.model('WorkerProfile', workerProfileSchema);
export default WorkerProfile;
