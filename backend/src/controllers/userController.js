import { User } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeUser } from '../utils/serialize.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ fullName: regex }, { email: regex }];
    }

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, users.map(serializeUser), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga isticmaalaha ma saxna.', 400);
    }

    const user = await User.findById(req.params.id).lean();
    if (!user) {
      return sendError(res, 'Isticmaalaha lama helin.', 404);
    }

    return success(res, serializeUser(user));
  } catch (err) {
    next(err);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga isticmaalaha ma saxna.', 400);
    }

    const { is_active } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: Boolean(is_active) } },
      { returnDocument: 'after' }
    ).lean();

    if (!user) {
      return sendError(res, 'Isticmaalaha lama helin.', 404);
    }

    return success(
      res,
      serializeUser(user),
      `Akoonka isticmaalaha waa la ${user.isActive ? 'hawlgeliyay' : 'xiray'}.`
    );
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga isticmaalaha ma saxna.', 400);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false } },
      { returnDocument: 'after' }
    ).lean();

    if (!user) {
      return sendError(res, 'Isticmaalaha lama helin.', 404);
    }

    return success(res, serializeUser(user), 'Akoonka isticmaalaha waa la joojiyay.');
  } catch (err) {
    next(err);
  }
};

export const getUserStats = async (req, res, next) => {
  try {
    const [byRoleRaw, total] = await Promise.all([
      User.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
      User.countDocuments(),
    ]);

    const by_role = byRoleRaw.map((r) => ({ role: r._id, count: r.count }));
    return success(res, { by_role, total });
  } catch (err) {
    next(err);
  }
};
