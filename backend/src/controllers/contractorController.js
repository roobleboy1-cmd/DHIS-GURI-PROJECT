import mongoose from 'mongoose';
import { User, ContractorProfile } from '../models/index.js';
import { success, error as sendError } from '../utils/apiResponse.js';

const ensureMongoConnected = (res) => {
  if (mongoose.connection.readyState !== 1) {
    sendError(res, 'MongoDB Atlas is not connected yet. Configure MONGODB_URI in backend/.env.', 503);
    return false;
  }
  return true;
};

/**
 * GET /api/contractors
 * List all active contractors with their profiles.
 */
export const getAllContractors = async (req, res, next) => {
  try {
    if (!ensureMongoConnected(res)) return;

    const contractors = await ContractorProfile.find()
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .sort({ isVerified: -1, rating: -1 });

    const active = contractors.filter((c) => c.userId && c.userId.isActive);
    return success(res, active, 'Contractors retrieved.');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/contractors/:id
 * Get single contractor profile by profile ID or user ID.
 */
export const getContractorById = async (req, res, next) => {
  try {
    if (!ensureMongoConnected(res)) return;

    const { id } = req.params;
    const contractor = await ContractorProfile.findOne({
      $or: [{ _id: id }, { userId: id }],
    }).populate('userId', 'fullName email phone avatarUrl isActive');

    if (!contractor) {
      return sendError(res, 'Contractor profile not found.', 404);
    }

    return success(res, contractor, 'Contractor profile retrieved.');
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/contractors/profile
 * Create or update the authenticated contractor's profile.
 */
export const updateContractorProfile = async (req, res, next) => {
  try {
    if (!ensureMongoConnected(res)) return;

    const { companyName, licenseNumber, specialization, experienceYears, serviceAreas, bio } = req.body;

    const profile = await ContractorProfile.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: {
          ...(companyName !== undefined && { companyName }),
          ...(licenseNumber !== undefined && { licenseNumber }),
          ...(specialization !== undefined && { specialization }),
          ...(experienceYears !== undefined && { experienceYears }),
          ...(serviceAreas !== undefined && { serviceAreas }),
          ...(bio !== undefined && { bio }),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return success(res, profile, 'Contractor profile updated.');
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/contractors/:id/verify
 * Admin verification of a contractor's license/company.
 */
export const verifyContractor = async (req, res, next) => {
  try {
    if (!ensureMongoConnected(res)) return;

    const { isVerified = true } = req.body;
    const profile = await ContractorProfile.findOneAndUpdate(
      { $or: [{ _id: req.params.id }, { userId: req.params.id }] },
      { $set: { isVerified: Boolean(isVerified) } },
      { new: true }
    );

    if (!profile) {
      return sendError(res, 'Contractor profile not found.', 404);
    }

    return success(res, profile, `Contractor ${profile.isVerified ? 'verified' : 'unverified'}.`);
  } catch (err) {
    next(err);
  }
};
