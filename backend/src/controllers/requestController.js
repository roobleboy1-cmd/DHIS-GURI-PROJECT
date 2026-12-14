import { ConstructionRequest, Project, User } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializeRequest, serializeProject } from '../utils/serialize.js';
import { notifyUser, notifyAdmins } from '../utils/notify.js';

export const createRequest = async (req, res, next) => {
  try {
    const { house_id, engineer_id, contractor_id, description, budget, location } = req.body;

    const request = await ConstructionRequest.create({
      clientId: req.user.id,
      houseId: house_id && isValidId(house_id) ? house_id : null,
      engineerId: engineer_id && isValidId(engineer_id) ? engineer_id : null,
      contractorId: contractor_id && isValidId(contractor_id) ? contractor_id : null,
      description: description || null,
      budget: Number(budget) || 0,
      location: location || null,
      status: 'pending',
    });

    await notifyAdmins({
      title: 'Codsi Dhisme oo Cusub',
      message: `Macmiil ayaa soo diray codsi dhisme cusub (${location || 'goob aan la cayimin'}).`,
      type: 'request',
      referenceId: request._id,
      referenceType: 'construction_request',
    });

    if (request.engineerId) {
      await notifyUser({
        userId: request.engineerId,
        title: 'Codsi Cusub ayaa Laguu Xilsaaray',
        message: 'Codsi dhisme oo cusub ayaa laguu soo diray si aad u qiimeyso.',
        type: 'request',
        referenceId: request._id,
        referenceType: 'construction_request',
      });
    }

    if (request.contractorId) {
      await notifyUser({
        userId: request.contractorId,
        title: 'Codsi Qandaraas Cusub',
        message: 'Codsi dhisme oo cusub ayaa laguu xilsaaray.',
        type: 'request',
        referenceId: request._id,
        referenceType: 'construction_request',
      });
    }

    const populated = await ConstructionRequest.findById(request._id)
      .populate('clientId', 'fullName email phone')
      .populate('houseId', 'title')
      .populate('engineerId', 'fullName')
      .populate('contractorId', 'fullName')
      .lean();

    return success(res, serializeRequest(populated), 'Codsigaaga dhismaha si guul leh ayaa loo diray.', 201);
  } catch (err) {
    next(err);
  }
};

export const getMyRequests = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = { clientId: req.user.id };
    if (status) filter.status = status;

    const [total, requests] = await Promise.all([
      ConstructionRequest.countDocuments(filter),
      ConstructionRequest.find(filter)
        .populate('clientId', 'fullName email phone')
        .populate('houseId', 'title')
        .populate('engineerId', 'fullName')
        .populate('contractorId', 'fullName')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, requests.map(serializeRequest), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getAllRequests = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (req.user.role === 'engineer') filter.engineerId = req.user.id;
    else if (req.user.role === 'contractor') filter.contractorId = req.user.id;
    if (status) filter.status = status;

    const [total, requests] = await Promise.all([
      ConstructionRequest.countDocuments(filter),
      ConstructionRequest.find(filter)
        .populate('clientId', 'fullName email phone')
        .populate('houseId', 'title')
        .populate('engineerId', 'fullName')
        .populate('contractorId', 'fullName')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, requests.map(serializeRequest), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getRequestById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga codsiga ma saxna.', 400);
    }

    const r = await ConstructionRequest.findById(req.params.id)
      .populate('clientId', 'fullName email phone')
      .populate('houseId', 'title')
      .populate('engineerId', 'fullName')
      .populate('contractorId', 'fullName')
      .lean();

    if (!r) {
      return sendError(res, 'Codsiga lama helin.', 404);
    }

    if (req.user.role === 'client' && r.clientId?._id?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto codsigan.', 403);
    }
    if (req.user.role === 'engineer' && r.engineerId?._id?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto codsigan.', 403);
    }
    if (req.user.role === 'contractor' && r.contractorId?._id?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto codsigan.', 403);
    }

    return success(res, serializeRequest(r));
  } catch (err) {
    next(err);
  }
};

export const updateRequestStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga codsiga ma saxna.', 400);
    }

    const { status, admin_notes, engineer_id, contractor_id } = req.body;
    const existing = await ConstructionRequest.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Codsiga lama helin.', 404);
    }

    if (req.user.role === 'engineer' && existing.engineerId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho codsigan.', 403);
    }
    if (req.user.role === 'contractor' && existing.contractorId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho codsigan.', 403);
    }

    if (status !== undefined) existing.status = status;
    if (admin_notes !== undefined) existing.adminNotes = admin_notes;
    if (engineer_id !== undefined && isValidId(engineer_id)) existing.engineerId = engineer_id;
    if (contractor_id !== undefined && isValidId(contractor_id)) existing.contractorId = contractor_id;
    await existing.save();

    let createdProject = null;
    if (status === 'approved' && existing.engineerId) {
      const alreadyHasProject = await Project.findOne({ requestId: existing._id }).lean();
      if (!alreadyHasProject) {
        createdProject = await Project.create({
          requestId: existing._id,
          clientId: existing.clientId,
          engineerId: existing.engineerId,
          contractorId: existing.contractorId || null,
          title: `Mashruuc Dhisme - ${existing.location || 'Guri Casri ah'}`,
          description: existing.description,
          location: existing.location,
          budget: existing.budget || 0,
          startDate: new Date(),
          status: 'in_progress',
          progressPercentage: 0,
        });
      }
    }

    await notifyUser({
      userId: existing.clientId,
      title: 'Xaaladda Codsigaaga waa la Cusboonaysiiyay',
      message: `Codsigaaga dhismaha hadda waa: ${existing.status}.`,
      type: 'request',
      referenceId: existing._id,
      referenceType: 'construction_request',
    });

    const populated = await ConstructionRequest.findById(existing._id)
      .populate('clientId', 'fullName email phone')
      .populate('houseId', 'title')
      .populate('engineerId', 'fullName')
      .populate('contractorId', 'fullName')
      .lean();

    return success(
      res,
      {
        request: serializeRequest(populated),
        ...(createdProject && { project: serializeProject(createdProject) }),
      },
      'Xaaladda codsiga waa la cusboonaysiiyay.'
    );
  } catch (err) {
    next(err);
  }
};

export const assignEngineer = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga codsiga ma saxna.', 400);
    }

    const { engineer_id, contractor_id } = req.body;
    const updates = {};

    if (engineer_id) {
      if (!isValidId(engineer_id)) return sendError(res, 'Aqoonsiga injineerka ma saxna.', 400);
      const eng = await User.findOne({ _id: engineer_id, role: 'engineer', isActive: true }).lean();
      if (!eng) return sendError(res, 'Injineer firfircoon lama helin.', 404);
      updates.engineerId = engineer_id;
    }

    if (contractor_id) {
      if (!isValidId(contractor_id)) return sendError(res, 'Aqoonsiga qandaraaslaha ma saxna.', 400);
      const con = await User.findOne({ _id: contractor_id, role: 'contractor', isActive: true }).lean();
      if (!con) return sendError(res, 'Qandaraasle firfircoon lama helin.', 404);
      updates.contractorId = contractor_id;
    }

    const updated = await ConstructionRequest.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after' }
    )
      .populate('clientId', 'fullName email phone')
      .populate('houseId', 'title')
      .populate('engineerId', 'fullName')
      .populate('contractorId', 'fullName')
      .lean();

    if (!updated) {
      return sendError(res, 'Codsiga lama helin.', 404);
    }

    if (updates.engineerId) {
      await notifyUser({
        userId: updates.engineerId,
        title: 'Codsi Cusub ayaa Laguu Xilsaaray',
        message: 'Maamulaha ayaa kuu xilsaaray codsi dhisme cusub.',
        type: 'request',
        referenceId: updated._id,
        referenceType: 'construction_request',
      });
    }

    if (updates.contractorId) {
      await notifyUser({
        userId: updates.contractorId,
        title: 'Codsi Qandaraas ayaa Laguu Xilsaaray',
        message: 'Maamulaha ayaa kuu xilsaaray codsi dhisme cusub.',
        type: 'request',
        referenceId: updated._id,
        referenceType: 'construction_request',
      });
    }

    return success(res, serializeRequest(updated), 'Xilsaaridda si guul leh ayaa loo sameeyay.');
  } catch (err) {
    next(err);
  }
};
