import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const houseDesignSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    houseId: { type: mongoose.Schema.Types.ObjectId, ref: 'House', default: null, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    designType: { type: String, trim: true, default: null, index: true },
    imageUrl: { type: String, default: null },
    fileUrl: { type: String, default: null },
    estimatedCost: { type: Number, default: 0, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  buildexaSchemaOptions()
);

const HouseDesign = mongoose.model('HouseDesign', houseDesignSchema);
export default HouseDesign;
