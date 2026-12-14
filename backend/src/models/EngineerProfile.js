import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const engineerProfileSchema = new mongoose.Schema(
  {
    legacyPgId: { type: Number, index: true, sparse: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    licenseNumber: { type: String, trim: true, default: null },
    specialization: { type: String, trim: true, default: null, index: true },
    experienceYears: { type: Number, default: 0, min: 0 },
    bio: { type: String, default: null },
    companyName: { type: String, trim: true, default: null },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0, min: 0 },
    isVerified: { type: Boolean, default: false, index: true },
  },
  buildexaSchemaOptions()
);

const EngineerProfile = mongoose.model('EngineerProfile', engineerProfileSchema);
export default EngineerProfile;
