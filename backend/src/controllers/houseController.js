import { House, HouseDesign } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeHouse, serializeDesign } from '../utils/serialize.js';

export const getAllHouses = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, location, search, featured } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (status) filter.status = status;
    if (location) filter.location = new RegExp(location, 'i');
    if (featured !== undefined && featured !== '') {
      filter.featured = featured === 'true' || featured === true;
    }
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    const [total, houses] = await Promise.all([
      House.countDocuments(filter),
      House.find(filter)
        .populate('createdBy', 'fullName')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, houses.map(serializeHouse), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getFeaturedHouses = async (req, res, next) => {
  try {
    const houses = await House.find({ featured: true, status: 'available' })
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    return success(res, houses.map(serializeHouse));
  } catch (err) {
    next(err);
  }
};

export const getHouseById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga guriga ma saxna.', 400);
    }

    const house = await House.findById(req.params.id).populate('createdBy', 'fullName').lean();
    if (!house) {
      return sendError(res, 'Guriga lama helin.', 404);
    }

    const designs = await HouseDesign.find({ houseId: house._id }).sort({ createdAt: -1 }).lean();

    return success(res, {
      ...serializeHouse(house),
      designs: designs.map(serializeDesign),
    });
  } catch (err) {
    next(err);
  }
};

export const createHouse = async (req, res, next) => {
  try {
    const { title, description, location, bedrooms, bathrooms, area_sqm, price, image_url, status, featured } = req.body;

    const house = await House.create({
      title,
      description: description || null,
      location: location || null,
      bedrooms: Number(bedrooms) || 0,
      bathrooms: Number(bathrooms) || 0,
      areaSqm: Number(area_sqm) || 0,
      price: Number(price) || 0,
      imageUrl: image_url || null,
      status: status || 'available',
      featured: Boolean(featured),
      createdBy: req.user.id,
    });

    return success(res, serializeHouse(house), 'Guriga si guul leh ayaa loo abuuray.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateHouse = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga guriga ma saxna.', 400);
    }

    const { title, description, location, bedrooms, bathrooms, area_sqm, price, image_url, status, featured } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (location !== undefined) updates.location = location;
    if (bedrooms !== undefined) updates.bedrooms = Number(bedrooms);
    if (bathrooms !== undefined) updates.bathrooms = Number(bathrooms);
    if (area_sqm !== undefined) updates.areaSqm = Number(area_sqm);
    if (price !== undefined) updates.price = Number(price);
    if (image_url !== undefined) updates.imageUrl = image_url;
    if (status !== undefined) updates.status = status;
    if (featured !== undefined) updates.featured = Boolean(featured);

    const house = await House.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after' }
    ).lean();

    if (!house) {
      return sendError(res, 'Guriga lama helin.', 404);
    }

    return success(res, serializeHouse(house), 'Xogta guriga waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const deleteHouse = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga guriga ma saxna.', 400);
    }

    const house = await House.findByIdAndDelete(req.params.id).lean();
    if (!house) {
      return sendError(res, 'Guriga lama helin.', 404);
    }

    return success(res, serializeHouse(house), 'Guriga waa la tirtiray.');
  } catch (err) {
    next(err);
  }
};
