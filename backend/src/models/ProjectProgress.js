import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const projectProgressSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    progressPercentage: { type: Number, min: 0, max: 100, default: null },
    imageUrl: { type: String, default: null },
    // Optional site expense tracking for contractor/engineer logs
    expenseAmount: { type: Number, min: 0, default: 0 },
    expenseCategory: { type: String, trim: true, default: null },
  },
  buildexaSchemaOptions()
);

const ProjectProgress = mongoose.model('ProjectProgress', projectProgressSchema);
export default ProjectProgress;
