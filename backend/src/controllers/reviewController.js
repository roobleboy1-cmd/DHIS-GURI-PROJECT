import mongoose from 'mongoose';
import { Review, Project, EngineerProfile, ContractorProfile } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeReview } from '../utils/serialize.js';

const updateProfessionalRating = async (revieweeId) => {
  const stats = await Review.aggregate([
    { $match: { revieweeId: new mongoose.Types.ObjectId(revieweeId) } },
    { $group: { _id: '$revieweeId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const rating = stats[0] ? Number(stats[0].avg.toFixed(2)) : 0;
  const totalReviews = stats[0] ? stats[0].count : 0;

  await Promise.all([
    EngineerProfile.updateOne({ userId: revieweeId }, { $set: { rating, totalReviews } }),
    ContractorProfile.updateOne({ userId: revieweeId }, { $set: { rating, totalReviews } }),
  ]);
};

export const getReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, project_id } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (project_id && isValidId(project_id)) filter.projectId = project_id;

    const [total, reviews] = await Promise.all([
      Review.countDocuments(filter),
      Review.find(filter)
        .populate('projectId', 'title')
        .populate('reviewerId', 'fullName avatarUrl')
        .populate('revieweeId', 'fullName')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, reviews.map(serializeReview), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getEngineerReviews = async (req, res, next) => {
  try {
    if (!isValidId(req.params.engineerId)) {
      return sendError(res, 'Aqoonsiga injineerka ma saxna.', 400);
    }

    const reviews = await Review.find({ revieweeId: req.params.engineerId })
      .populate('projectId', 'title')
      .populate('reviewerId', 'fullName avatarUrl')
      .populate('revieweeId', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    return success(res, reviews.map(serializeReview));
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const { project_id, reviewee_id, rating, comment } = req.body;

    if (!isValidId(project_id) || !isValidId(reviewee_id)) {
      return sendError(res, 'Aqoonsiga mashruuca ama qofka la qiimeynayo ma saxna.', 400);
    }

    const project = await Project.findById(project_id).lean();
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (
      req.user.role !== 'admin' &&
      project.clientId.toString() !== req.user.id &&
      project.engineerId.toString() !== req.user.id
    ) {
      return sendError(res, 'Waxaad qiimeyn kartaa oo keliya mashruuc aad ka qayb qaadatay.', 403);
    }

    const review = await Review.create({
      projectId: project_id,
      reviewerId: req.user.id,
      revieweeId: reviewee_id,
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      comment: comment || null,
    });

    await updateProfessionalRating(reviewee_id);

    const populated = await Review.findById(review._id)
      .populate('projectId', 'title')
      .populate('reviewerId', 'fullName avatarUrl')
      .populate('revieweeId', 'fullName')
      .lean();

    return success(res, serializeReview(populated), 'Qiimeynta si guul leh ayaa loo diray.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga qiimeynta ma saxna.', 400);
    }

    const existing = await Review.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Qiimeynta lama helin.', 404);
    }

    if (req.user.role !== 'admin' && existing.reviewerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho qiimeyntan.', 403);
    }

    const { rating, comment } = req.body;
    if (rating !== undefined) existing.rating = Math.min(5, Math.max(1, Number(rating)));
    if (comment !== undefined) existing.comment = comment;
    await existing.save();

    await updateProfessionalRating(existing.revieweeId);

    const populated = await Review.findById(existing._id)
      .populate('projectId', 'title')
      .populate('reviewerId', 'fullName avatarUrl')
      .populate('revieweeId', 'fullName')
      .lean();

    return success(res, serializeReview(populated), 'Qiimeynta waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga qiimeynta ma saxna.', 400);
    }

    const existing = await Review.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Qiimeynta lama helin.', 404);
    }

    if (req.user.role !== 'admin' && existing.reviewerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku tirtirto qiimeyntan.', 403);
    }

    const revieweeId = existing.revieweeId;
    await existing.deleteOne();
    await updateProfessionalRating(revieweeId);

    return success(res, null, 'Qiimeynta waa la tirtiray.');
  } catch (err) {
    next(err);
  }
};
