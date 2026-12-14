import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { error as sendError } from '../utils/apiResponse.js';

export const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, 'Gelitaan waa la diiday. Token lama soo dirin.', 401);
  }

  const token = authHeader.split(' ')[1];

  try {
    if (!env.JWT_SECRET) {
      return sendError(res, 'Dejinta amniga server-ka ayaan dhammaystirnayn.', 500);
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (!decoded?.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
      return sendError(res, 'Token aan sax ahayn. Fadlan mar kale soo gal.', 401);
    }

    const dbUser = await User.findById(decoded.id).select('email role fullName isActive').lean();
    if (!dbUser) {
      return sendError(res, 'Akoonka lama helin. Fadlan mar kale soo gal.', 401);
    }

    if (!dbUser.isActive) {
      return sendError(res, 'Akoonkaaga waa la xiray. Fadlan la xiriir maamulaha.', 403);
    }

    req.user = {
      id: dbUser._id.toString(),
      email: dbUser.email,
      role: dbUser.role,
      fullName: dbUser.fullName,
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 'Waqtiga fadhigaagu wuu dhammaaday. Fadlan mar kale soo gal.', 401);
    }
    return sendError(res, 'Token aan sax ahayn. Ogolaanshaha waa la diiday.', 401);
  }
};

export default authenticate;
