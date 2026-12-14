import mongoose from 'mongoose';
import { buildexaSchemaOptions } from './schemaOptions.js';

const contractorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    companyName: { type: String, trim: true, default: null },
    licenseNumber: { type: String, trim: true, default: null },
    specialization: { type: String, trim: true, default: 'General Contracting' },
    experienceYears: { type: Number, default: 0, min: 0 },
    serviceAreas: [{ type: String, trim: true }],
    bio: { type: String, default: null },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0, min: 0 },
    isVerified: { type: Boolean, default: false, index: true },
  },
  buildexaSchemaOptions()
);

const ContractorProfile = mongoose.model('ContractorProfile', contractorProfileSchema);
export default ContractorProfile;
