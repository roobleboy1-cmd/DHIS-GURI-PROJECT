import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const houseSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: null },
    location: { type: String, trim: true, default: null, index: true },
    bedrooms: { type: Number, default: 0, min: 0 },
    bathrooms: { type: Number, default: 0, min: 0 },
    areaSqm: { type: Number, default: 0, min: 0 },
    price: { type: Number, default: 0, min: 0, index: true },
    imageUrl: { type: String, default: null },
    status: {
      type: String,
      enum: ['available', 'sold', 'reserved'],
      default: 'available',
      index: true,
    },
    featured: { type: Boolean, default: false, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  buildexaSchemaOptions()
);

const House = mongoose.model('House', houseSchema);
export default House;
