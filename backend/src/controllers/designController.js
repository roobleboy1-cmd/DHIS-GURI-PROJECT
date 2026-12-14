import { HouseDesign } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeDesign } from '../utils/serialize.js';

export const getDesigns = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, house_id, design_type, search } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (house_id && isValidId(house_id)) filter.houseId = house_id;
    if (design_type) filter.designType = new RegExp(design_type, 'i');
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const [total, designs] = await Promise.all([
      HouseDesign.countDocuments(filter),
      HouseDesign.find(filter)
        .populate('houseId', 'title')
        .populate('createdBy', 'fullName')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, designs.map(serializeDesign), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getDesignById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga naqshadda ma saxna.', 400);
    }

    const design = await HouseDesign.findById(req.params.id)
      .populate('houseId', 'title')
      .populate('createdBy', 'fullName')
      .lean();

    if (!design) {
      return sendError(res, 'Naqshadda lama helin.', 404);
    }

    return success(res, serializeDesign(design));
  } catch (err) {
    next(err);
  }
};

export const createDesign = async (req, res, next) => {
  try {
    const { house_id, title, description, design_type, image_url, file_url, estimated_cost } = req.body;

    const design = await HouseDesign.create({
      houseId: house_id && isValidId(house_id) ? house_id : null,
      title,
      description: description || null,
      designType: design_type || null,
      imageUrl: image_url || null,
      fileUrl: file_url || null,
      estimatedCost: Number(estimated_cost) || 0,
      createdBy: req.user.id,
    });

    const populated = await HouseDesign.findById(design._id)
      .populate('houseId', 'title')
      .populate('createdBy', 'fullName')
      .lean();

    return success(res, serializeDesign(populated), 'Naqshadda si guul leh ayaa loo abuuray.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateDesign = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga naqshadda ma saxna.', 400);
    }

    const { house_id, title, description, design_type, image_url, file_url, estimated_cost } = req.body;
    const updates = {};
    if (house_id !== undefined) updates.houseId = house_id && isValidId(house_id) ? house_id : null;
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (design_type !== undefined) updates.designType = design_type;
    if (image_url !== undefined) updates.imageUrl = image_url;
    if (file_url !== undefined) updates.fileUrl = file_url;
    if (estimated_cost !== undefined) updates.estimatedCost = Number(estimated_cost);

    const design = await HouseDesign.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after' }
    )
      .populate('houseId', 'title')
      .populate('createdBy', 'fullName')
      .lean();

    if (!design) {
      return sendError(res, 'Naqshadda lama helin.', 404);
    }

    return success(res, serializeDesign(design), 'Naqshadda waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const deleteDesign = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga naqshadda ma saxna.', 400);
    }

    const design = await HouseDesign.findByIdAndDelete(req.params.id).lean();
    if (!design) {
      return sendError(res, 'Naqshadda lama helin.', 404);
    }

    return success(res, serializeDesign(design), 'Naqshadda waa la tirtiray.');
  } catch (err) {
    next(err);
  }
};
