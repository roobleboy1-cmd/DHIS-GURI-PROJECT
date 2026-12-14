import { Notification } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeNotification } from '../utils/serialize.js';

export const getMyNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 15 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 15);

    const filter = { userId: req.user.id };
    const [total, notifications] = await Promise.all([
      Notification.countDocuments(filter),
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, notifications.map(serializeNotification), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user.id, isRead: false });
    return success(res, { unread_count: count });
  } catch (err) {
    next(err);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga ogeysiiska ma saxna.', 400);
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { isRead: true } },
      { returnDocument: 'after' }
    ).lean();

    if (!updated) {
      return sendError(res, 'Ogeysiiska lama helin.', 404);
    }

    return success(res, serializeNotification(updated), 'Ogeysiiska waa la calaamadeeyay in la akhriyay.');
  } catch (err) {
    next(err);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user.id, isRead: false }, { $set: { isRead: true } });
    return success(res, null, 'Dhammaan ogeysiisyada waa la calaamadeeyay in la akhriyay.');
  } catch (err) {
    next(err);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga ogeysiiska ma saxna.', 400);
    }

    const deleted = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    }).lean();

    if (!deleted) {
      return sendError(res, 'Ogeysiiska lama helin.', 404);
    }

    return success(res, null, 'Ogeysiiska waa la tirtiray.');
  } catch (err) {
    next(err);
  }
};
