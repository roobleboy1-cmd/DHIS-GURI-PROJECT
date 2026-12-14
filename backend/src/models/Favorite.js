import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const favoriteSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    houseId: { type: mongoose.Schema.Types.ObjectId, ref: 'House', required: true, index: true },
  },
  buildexaSchemaOptions()
);

favoriteSchema.index({ userId: 1, houseId: 1 }, { unique: true });

const Favorite = mongoose.model('Favorite', favoriteSchema);
export default Favorite;
