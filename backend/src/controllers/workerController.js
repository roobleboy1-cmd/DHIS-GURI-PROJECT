import bcrypt from 'bcryptjs';
import { User, WorkerProfile } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeWorkerProfile } from '../utils/serialize.js';

export const getWorkers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, availability_status, skill, search } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const activeUsers = await User.find({
      role: 'worker',
      isActive: true,
      ...(search ? { fullName: new RegExp(search, 'i') } : {}),
    })
      .select('_id')
      .lean();

    const filter = { userId: { $in: activeUsers.map((u) => u._id) } };
    if (availability_status) filter.availabilityStatus = availability_status;
    if (skill) filter.skill = new RegExp(skill, 'i');

    const [total, workers] = await Promise.all([
      WorkerProfile.countDocuments(filter),
      WorkerProfile.find(filter)
        .populate('userId', 'fullName email phone avatarUrl isActive')
        .populate('supervisorId', 'fullName role')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, workers.map(serializeWorkerProfile), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getMyWorkers = async (req, res, next) => {
  try {
    const workers = await WorkerProfile.find({ supervisorId: req.user.id })
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .populate('supervisorId', 'fullName role')
      .sort({ createdAt: -1 })
      .lean();

    const active = workers.filter((w) => w.userId && w.userId.isActive);
    return success(res, active.map(serializeWorkerProfile));
  } catch (err) {
    next(err);
  }
};

export const getWorkerById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga shaqaalaha ma saxna.', 400);
    }

    const wp = await WorkerProfile.findOne({
      $or: [{ _id: req.params.id }, { userId: req.params.id }],
    })
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .populate('supervisorId', 'fullName role')
      .lean();

    if (!wp || !wp.userId) {
      return sendError(res, 'Shaqaalaha lama helin.', 404);
    }

    return success(res, serializeWorkerProfile(wp));
  } catch (err) {
    next(err);
  }
};

export const registerWorker = async (req, res, next) => {
  try {
    const { full_name, email, phone, password, skill, experience_years, daily_rate } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return sendError(res, 'Isticmaale leh email-kan hore ayuu u jiraa.', 409);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password || 'Worker@123', salt);

    const user = await User.create({
      fullName: full_name,
      email: normalizedEmail,
      phone: phone || null,
      passwordHash,
      role: 'worker',
      isActive: true,
    });

    const wp = await WorkerProfile.create({
      userId: user._id,
      supervisorId: req.user.id,
      skill: skill || 'Shaqaale Guud',
      experienceYears: Number(experience_years) || 0,
      dailyRate: Number(daily_rate) || 0,
      availabilityStatus: 'available',
    });

    const populated = await WorkerProfile.findById(wp._id)
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .populate('supervisorId', 'fullName role')
      .lean();

    return success(res, serializeWorkerProfile(populated), 'Shaqaalaha si guul leh ayaa loo diiwaangeliyay.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateWorker = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga shaqaalaha ma saxna.', 400);
    }

    const { skill, experience_years, daily_rate, availability_status } = req.body;
    const existing = await WorkerProfile.findOne({
      $or: [{ _id: req.params.id }, { userId: req.params.id }],
    });

    if (!existing) {
      return sendError(res, 'Shaqaalaha lama helin.', 404);
    }

    if (
      req.user.role !== 'admin' &&
      existing.supervisorId &&
      existing.supervisorId.toString() !== req.user.id
    ) {
      return sendError(res, 'Ma lihid rukhsad aad ku wax ka beddesho shaqaalahan.', 403);
    }

    if (skill !== undefined) existing.skill = skill;
    if (experience_years !== undefined) existing.experienceYears = Number(experience_years) || 0;
    if (daily_rate !== undefined) existing.dailyRate = Number(daily_rate) || 0;
    if (availability_status !== undefined) existing.availabilityStatus = availability_status;
    await existing.save();

    const populated = await WorkerProfile.findById(existing._id)
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .populate('supervisorId', 'fullName role')
      .lean();

    return success(res, serializeWorkerProfile(populated), 'Xogta shaqaalaha waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const updateAvailability = async (req, res, next) => {
  try {
    const { availability_status } = req.body;
    const wp = await WorkerProfile.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { availabilityStatus: availability_status } },
      { returnDocument: 'after' }
    )
      .populate('userId', 'fullName email phone avatarUrl isActive')
      .populate('supervisorId', 'fullName role')
      .lean();

    if (!wp) {
      return sendError(res, 'Xogta shaqaalaha lama helin.', 404);
    }

    return success(res, serializeWorkerProfile(wp), 'Xaaladda diyaar-ahaanshaha waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};
