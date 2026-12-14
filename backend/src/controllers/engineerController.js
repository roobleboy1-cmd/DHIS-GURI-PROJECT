import { User, EngineerProfile } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeEngineerProfile } from '../utils/serialize.js';

export const getAllEngineers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, specialization, verified, search } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const activeUsers = await User.find({
      role: 'engineer',
      isActive: true,
      ...(search ? { fullName: new RegExp(search, 'i') } : {}),
    })
      .select('_id')
      .lean();

    const userIds = activeUsers.map((u) => u._id);

    const filter = { userId: { $in: userIds } };
    if (specialization) filter.specialization = new RegExp(specialization, 'i');
    if (verified !== undefined && verified !== '') {
      filter.isVerified = verified === 'true' || verified === true;
    }

    const [total, profiles] = await Promise.all([
      EngineerProfile.countDocuments(filter),
      EngineerProfile.find(filter)
        .populate('userId', 'fullName email phone avatarUrl isActive')
        .sort({ rating: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, profiles.map(serializeEngineerProfile), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getEngineerById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga injineerka ma saxna.', 400);
    }

    const profile = await EngineerProfile.findOne({
      $or: [{ _id: req.params.id }, { userId: req.params.id }],
    })
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .lean();

    if (!profile || !profile.userId) {
      return sendError(res, 'Injineerka lama helin.', 404);
    }

    return success(res, serializeEngineerProfile(profile));
  } catch (err) {
    next(err);
  }
};

export const updateEngineerProfile = async (req, res, next) => {
  try {
    const { license_number, specialization, experience_years, bio, company_name } = req.body;

    const updates = {};
    if (license_number !== undefined) updates.licenseNumber = license_number;
    if (specialization !== undefined) updates.specialization = specialization;
    if (experience_years !== undefined) updates.experienceYears = Number(experience_years) || 0;
    if (bio !== undefined) updates.bio = bio;
    if (company_name !== undefined) updates.companyName = company_name;

    const profile = await EngineerProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: updates },
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    )
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .lean();

    return success(res, serializeEngineerProfile(profile), 'Xogta injineerka waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const verifyEngineer = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga injineerka ma saxna.', 400);
    }

    const { is_verified = true } = req.body;
    const profile = await EngineerProfile.findOneAndUpdate(
      { $or: [{ _id: req.params.id }, { userId: req.params.id }] },
      { $set: { isVerified: Boolean(is_verified) } },
      { returnDocument: 'after' }
    )
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .lean();

    if (!profile) {
      return sendError(res, 'Injineerka lama helin.', 404);
    }

    return success(
      res,
      serializeEngineerProfile(profile),
      `Injineerka waa la ${profile.isVerified ? 'xaqiijiyay' : 'ka noqday xaqiijinta'}.`
    );
  } catch (err) {
    next(err);
  }
};
