import { Favorite, House } from '../models/index.js';
import { success, error as sendError } from '../utils/apiResponse.js';
import { isValidId, serializeHouse } from '../utils/serialize.js';

export const getMyFavorites = async (req, res, next) => {
  try {
    const favs = await Favorite.find({ userId: req.user.id })
      .populate('houseId')
      .sort({ createdAt: -1 })
      .lean();

    const items = favs
      .filter((f) => f.houseId)
      .map((f) => ({
        favorite_id: f._id.toString(),
        ...serializeHouse(f.houseId),
      }));

    return success(res, items);
  } catch (err) {
    next(err);
  }
};

export const addFavorite = async (req, res, next) => {
  try {
    const houseId = req.body.house_id || req.params.houseId;
    if (!isValidId(houseId)) {
      return sendError(res, 'Aqoonsiga guriga ma saxna.', 400);
    }

    const house = await House.findById(houseId).lean();
    if (!house) {
      return sendError(res, 'Guriga lama helin.', 404);
    }

    const fav = await Favorite.findOneAndUpdate(
      { userId: req.user.id, houseId },
      { $setOnInsert: { userId: req.user.id, houseId } },
      { upsert: true, returnDocument: 'after' }
    ).lean();

    return success(res, fav, 'Guriga waxaa lagu daray liiska kuwa aad jeceshahay.', 201);
  } catch (err) {
    next(err);
  }
};

export const removeFavorite = async (req, res, next) => {
  try {
    const houseId = req.params.houseId;
    if (!isValidId(houseId)) {
      return sendError(res, 'Aqoonsiga guriga ma saxna.', 400);
    }

    await Favorite.deleteOne({ userId: req.user.id, houseId });
    return success(res, null, 'Guriga waa laga saaray liiska kuwa aad jeceshahay.');
  } catch (err) {
    next(err);
  }
};

export const checkFavorite = async (req, res, next) => {
  try {
    const houseId = req.params.houseId;
    if (!isValidId(houseId)) {
      return sendError(res, 'Aqoonsiga guriga ma saxna.', 400);
    }

    const exists = await Favorite.exists({ userId: req.user.id, houseId });
    return success(res, { is_favorite: Boolean(exists) });
  } catch (err) {
    next(err);
  }
};
