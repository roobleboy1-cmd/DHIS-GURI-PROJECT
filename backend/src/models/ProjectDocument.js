import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const projectDocumentSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    documentType: { type: String, trim: true, default: null, index: true },
    fileUrl: { type: String, default: null },
    description: { type: String, default: null },
    isPublic: { type: Boolean, default: false, index: true },
  },
  buildexaSchemaOptions()
);

const ProjectDocument = mongoose.model('ProjectDocument', projectDocumentSchema);
export default ProjectDocument;
