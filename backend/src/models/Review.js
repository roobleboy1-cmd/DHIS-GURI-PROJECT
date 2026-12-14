import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const reviewSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    revieweeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5, index: true },
    comment: { type: String, default: null },
  },
  buildexaSchemaOptions()
);

reviewSchema.index({ projectId: 1, reviewerId: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);
export default Review;
