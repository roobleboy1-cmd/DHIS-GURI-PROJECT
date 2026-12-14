import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, EngineerProfile, ContractorProfile, WorkerProfile } from '../models/index.js';
import { env } from '../config/env.js';
import { success, error as sendError } from '../utils/apiResponse.js';
import {
  serializeUser,
  serializeEngineerProfile,
  serializeContractorProfile,
  serializeWorkerProfile,
} from '../utils/serialize.js';

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id.toString(), email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

export const register = async (req, res, next) => {
  try {
    const { full_name, email, phone, password, role } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const allowedRoles = ['client', 'engineer', 'contractor'];
    const userRole = allowedRoles.includes(role) ? role : 'client';

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return sendError(res, 'Isticmaale leh email-kan hore ayuu u diiwaangashan yahay.', 409);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName: full_name,
      email: normalizedEmail,
      phone: phone || null,
      passwordHash,
      role: userRole,
      isActive: true,
    });

    if (userRole === 'engineer') {
      await EngineerProfile.create({ userId: user._id });
    } else if (userRole === 'contractor') {
      await ContractorProfile.create({ userId: user._id });
    }

    const token = generateToken(user);
    return success(res, { user: serializeUser(user), token }, 'Diiwaangelintu way guuleysatay.', 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return sendError(res, 'Email-ka ama furaha sirta ah ma saxna.', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Akoonkaaga waa la xiray. Fadlan la xiriir maamulaha.', 403);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Email-ka ama furaha sirta ah ma saxna.', 401);
    }

    const token = generateToken(user);
    return success(res, { user: serializeUser(user), token }, 'Soo gelitaanku wuu guuleystay.');
  } catch (err) {
    next(err);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return sendError(res, 'Isticmaalaha lama helin.', 404);
    }

    const profileData = serializeUser(user);

    if (user.role === 'engineer') {
      const ep = await EngineerProfile.findOne({ userId: user._id }).lean();
      if (ep) profileData.engineer_profile = serializeEngineerProfile(ep);
    } else if (user.role === 'contractor') {
      const cp = await ContractorProfile.findOne({ userId: user._id }).lean();
      if (cp) profileData.contractor_profile = serializeContractorProfile(cp);
    } else if (user.role === 'worker') {
      const wp = await WorkerProfile.findOne({ userId: user._id }).lean();
      if (wp) profileData.worker_profile = serializeWorkerProfile(wp);
    }

    return success(res, profileData, 'Xogta akoonka waa la soo helay.');
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { full_name, phone, avatar_url } = req.body;
    const updates = {};
    if (full_name !== undefined) updates.fullName = full_name;
    if (phone !== undefined) updates.phone = phone;
    if (avatar_url !== undefined) updates.avatarUrl = avatar_url;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { returnDocument: 'after' }
    ).lean();

    if (!user) {
      return sendError(res, 'Isticmaalaha lama helin.', 404);
    }

    return success(res, serializeUser(user), 'Xogta akoonka waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user) {
      return sendError(res, 'Isticmaalaha lama helin.', 404);
    }

    const isMatch = await bcrypt.compare(current_password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 'Furaha sirta ah ee hadda jira ma saxna.', 400);
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(new_password, salt);
    await user.save();

    return success(res, null, 'Furaha sirta ah si guul leh ayaa loo beddelay.');
  } catch (err) {
    next(err);
  }
};
