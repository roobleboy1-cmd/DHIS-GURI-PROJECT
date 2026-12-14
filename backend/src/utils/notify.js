import { Notification, User } from '../models/index.js';

/**
 * U dir ogeysiis gudaha nidaamka ah hal isticmaale
 */
export const notifyUser = async ({
  userId,
  title,
  message,
  type = 'info',
  referenceId = null,
  referenceType = null,
}) => {
  if (!userId) return null;
  try {
    const doc = await Notification.create({
      userId,
      title,
      message,
      type,
      referenceId: referenceId ? String(referenceId) : null,
      referenceType,
      isRead: false,
    });
    return doc.toJSON();
  } catch (err) {
    console.error('Cilad dirista ogeysiiska isticmaalaha:', userId, err.message);
    return null;
  }
};

/**
 * U dir ogeysiis dhammaan maamulayaasha firfircoon
 */
export const notifyAdmins = async ({
  title,
  message,
  type = 'info',
  referenceId = null,
  referenceType = null,
}) => {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id').lean();
    const docs = await Promise.all(
      admins.map((admin) =>
        notifyUser({
          userId: admin._id,
          title,
          message,
          type,
          referenceId,
          referenceType,
        })
      )
    );
    return docs.filter(Boolean);
  } catch (err) {
    console.error('Cilad dirista ogeysiiska maamulayaasha:', err.message);
    return [];
  }
};

/**
 * U dir ogeysiis dhammaan isticmaalayaasha door gaar ah leh
 */
export const notifyRole = async ({
  role,
  title,
  message,
  type = 'info',
  referenceId = null,
  referenceType = null,
}) => {
  try {
    const users = await User.find({ role, isActive: true }).select('_id').lean();
    const docs = await Promise.all(
      users.map((u) =>
        notifyUser({
          userId: u._id,
          title,
          message,
          type,
          referenceId,
          referenceType,
        })
      )
    );
    return docs.filter(Boolean);
  } catch (err) {
    console.error(`Cilad dirista ogeysiiska doorka ${role}:`, err.message);
    return [];
  }
};
