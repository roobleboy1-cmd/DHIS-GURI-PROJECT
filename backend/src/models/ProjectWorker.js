import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const projectWorkerSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, trim: true, default: null },
    assignedAt: { type: Date, default: Date.now },
    removedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ['active', 'completed', 'removed'],
      default: 'active',
      index: true,
    },
  },
  buildexaSchemaOptions()
);

projectWorkerSchema.index({ projectId: 1, workerId: 1 }, { unique: true });

const ProjectWorker = mongoose.model('ProjectWorker', projectWorkerSchema);
export default ProjectWorker;
