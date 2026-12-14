import { Project, ProjectWorker, ProjectProgress, Payment, WorkerProfile } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import {
  isValidId,
  serializeProject,
  serializeProgress,
  serializePayment,
  toIdString,
} from '../utils/serialize.js';
import { notifyUser } from '../utils/notify.js';

export const getAllProjects = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (req.user.role === 'engineer') {
      filter.engineerId = req.user.id;
    } else if (req.user.role === 'contractor') {
      filter.contractorId = req.user.id;
    } else if (req.user.role === 'client') {
      filter.clientId = req.user.id;
    } else if (req.user.role === 'worker') {
      const assignments = await ProjectWorker.find({ workerId: req.user.id, status: 'active' })
        .select('projectId')
        .lean();
      filter._id = { $in: assignments.map((a) => a.projectId) };
    }

    if (status) filter.status = status;
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ title: regex }, { location: regex }];
    }

    const [total, projects] = await Promise.all([
      Project.countDocuments(filter),
      Project.find(filter)
        .populate('clientId', 'fullName email phone avatarUrl')
        .populate('engineerId', 'fullName email phone avatarUrl')
        .populate('contractorId', 'fullName email phone')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, projects.map(serializeProject), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const p = await Project.findById(req.params.id)
      .populate('clientId', 'fullName email phone avatarUrl')
      .populate('engineerId', 'fullName email phone avatarUrl')
      .populate('contractorId', 'fullName email phone')
      .lean();

    if (!p) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'client' && toIdString(p.clientId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto mashruucan.', 403);
    }
    if (req.user.role === 'engineer' && toIdString(p.engineerId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && toIdString(p.contractorId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto mashruucan.', 403);
    }
    if (req.user.role === 'worker') {
      const isAssigned = await ProjectWorker.exists({
        projectId: p._id,
        workerId: req.user.id,
        status: 'active',
      });
      if (!isAssigned) {
        return sendError(res, 'Shaqaale ahaan uma lihid rukhsad mashruuc aadan ka tirsanayn.', 403);
      }
    }

    const [workersRaw, progressRaw, paymentsRaw] = await Promise.all([
      ProjectWorker.find({ projectId: p._id })
        .populate('workerId', 'fullName avatarUrl phone')
        .lean(),
      ProjectProgress.find({ projectId: p._id })
        .populate('updatedBy', 'fullName role')
        .sort({ createdAt: -1 })
        .lean(),
      req.user.role === 'worker'
        ? Promise.resolve([])
        : Payment.find({ projectId: p._id })
            .populate('clientId', 'fullName email')
            .sort({ createdAt: -1 })
            .lean(),
    ]);

    const workerUserIds = workersRaw.map((w) => w.workerId?._id).filter(Boolean);
    const workerProfiles = await WorkerProfile.find({ userId: { $in: workerUserIds } }).lean();
    const skillByUserId = new Map(workerProfiles.map((wp) => [wp.userId.toString(), wp.skill]));

    const workers = workersRaw.map((pw) => ({
      id: pw._id.toString(),
      project_id: pw.projectId.toString(),
      worker_id: pw.workerId?._id?.toString() || null,
      worker_name: pw.workerId?.fullName || null,
      worker_avatar: pw.workerId?.avatarUrl || null,
      worker_phone: pw.workerId?.phone || null,
      skill: pw.workerId?._id ? skillByUserId.get(pw.workerId._id.toString()) || null : null,
      role: pw.role || null,
      assigned_at: pw.assignedAt,
      removed_at: pw.removedAt,
      status: pw.status,
    }));

    return success(res, {
      ...serializeProject(p),
      workers,
      recent_progress: progressRaw.map(serializeProgress),
      payments: paymentsRaw.map(serializePayment),
    });
  } catch (err) {
    next(err);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const {
      request_id,
      engineer_id,
      contractor_id,
      client_id,
      title,
      description,
      location,
      budget,
      start_date,
      estimated_end_date,
    } = req.body;

    if (!isValidId(engineer_id) || !isValidId(client_id)) {
      return sendError(res, 'Aqoonsiga macmiilka ama injineerka waa lagama maarmaan.', 400);
    }

    const project = await Project.create({
      requestId: request_id && isValidId(request_id) ? request_id : null,
      engineerId: engineer_id,
      contractorId: contractor_id && isValidId(contractor_id) ? contractor_id : null,
      clientId: client_id,
      title,
      description: description || null,
      location: location || null,
      budget: Number(budget) || 0,
      startDate: start_date ? new Date(start_date) : new Date(),
      estimatedEndDate: estimated_end_date ? new Date(estimated_end_date) : null,
      status: 'in_progress',
      progressPercentage: 0,
    });

    await Promise.all([
      notifyUser({
        userId: client_id,
        title: 'Mashruuc Cusub ayaa la Bilaabay',
        message: `Mashruucaaga "${title}" hadda wuu furan yahay.`,
        type: 'project',
        referenceId: project._id,
        referenceType: 'project',
      }),
      notifyUser({
        userId: engineer_id,
        title: 'Mashruuc Cusub ayaa Laguu Xilsaaray',
        message: `Waxaa laguu xilsaaray kormeerka farsamo ee mashruuca "${title}".`,
        type: 'project',
        referenceId: project._id,
        referenceType: 'project',
      }),
      ...(contractor_id && isValidId(contractor_id)
        ? [
            notifyUser({
              userId: contractor_id,
              title: 'Qandaraas Mashruuc oo Cusub',
              message: `Waxaa laguu xilsaaray fulinta mashruuca "${title}".`,
              type: 'project',
              referenceId: project._id,
              referenceType: 'project',
            }),
          ]
        : []),
    ]);

    const populated = await Project.findById(project._id)
      .populate('clientId', 'fullName email phone avatarUrl')
      .populate('engineerId', 'fullName email phone avatarUrl')
      .populate('contractorId', 'fullName email phone')
      .lean();

    return success(res, serializeProject(populated), 'Mashruuca si guul leh ayaa loo abuuray.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'engineer' && existing.engineerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku wax ka beddesho mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && existing.contractorId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku wax ka beddesho mashruucan.', 403);
    }

    const { title, description, location, budget, estimated_end_date, progress_percentage, contractor_id } = req.body;
    if (title !== undefined) existing.title = title;
    if (description !== undefined) existing.description = description;
    if (location !== undefined) existing.location = location;
    if (budget !== undefined && req.user.role === 'admin') existing.budget = Number(budget);
    if (estimated_end_date !== undefined) {
      existing.estimatedEndDate = estimated_end_date ? new Date(estimated_end_date) : null;
    }
    if (progress_percentage !== undefined) {
      existing.progressPercentage = Math.min(100, Math.max(0, Number(progress_percentage) || 0));
    }
    if (contractor_id !== undefined && req.user.role === 'admin' && isValidId(contractor_id)) {
      existing.contractorId = contractor_id;
    }

    await existing.save();

    const populated = await Project.findById(existing._id)
      .populate('clientId', 'fullName email phone avatarUrl')
      .populate('engineerId', 'fullName email phone avatarUrl')
      .populate('contractorId', 'fullName email phone')
      .lean();

    return success(res, serializeProject(populated), 'Xogta mashruuca waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const updateProjectStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const existing = await Project.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'engineer' && existing.engineerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho xaaladda mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && existing.contractorId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho xaaladda mashruucan.', 403);
    }

    const { status, progress_percentage } = req.body;
    if (status) {
      existing.status = status;
      if (status === 'completed') {
        existing.actualEndDate = new Date();
        existing.progressPercentage = 100;
      }
    }
    if (progress_percentage !== undefined) {
      existing.progressPercentage = Math.min(100, Math.max(0, Number(progress_percentage) || 0));
    }

    await existing.save();

    await notifyUser({
      userId: existing.clientId,
      title: 'Xaaladda Mashruuca waa la Cusboonaysiiyay',
      message: `Mashruuca "${existing.title}" hadda waa: ${existing.status} (${existing.progressPercentage}%).`,
      type: 'project',
      referenceId: existing._id,
      referenceType: 'project',
    });

    return success(res, serializeProject(existing), 'Xaaladda mashruuca waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const assignWorker = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.body.worker_id)) {
      return sendError(res, 'Aqoonsiga mashruuca ama shaqaalaha ma saxna.', 400);
    }

    const project = await Project.findById(req.params.id);
    if (!project) return sendError(res, 'Mashruuca lama helin.', 404);

    if (req.user.role === 'engineer' && project.engineerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && project.contractorId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad mashruucan.', 403);
    }

    const { worker_id, role } = req.body;
    const assignment = await ProjectWorker.findOneAndUpdate(
      { projectId: project._id, workerId: worker_id },
      {
        $set: {
          role: role || 'Shaqaale Goobta',
          status: 'active',
          assignedAt: new Date(),
          removedAt: null,
        },
      },
      { upsert: true, returnDocument: 'after' }
    ).lean();

    await notifyUser({
      userId: worker_id,
      title: 'Mashruuc Cusub ayaa Laguu Xilsaaray',
      message: `Waxaa laguu qoray mashruuca "${project.title}".`,
      type: 'project',
      referenceId: project._id,
      referenceType: 'project',
    });

    return success(res, assignment, 'Shaqaalaha si guul leh ayaa loogu daray mashruuca.', 201);
  } catch (err) {
    next(err);
  }
};

export const removeWorker = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id) || !isValidId(req.params.workerId)) {
      return sendError(res, 'Aqoonsiga mashruuca ama shaqaalaha ma saxna.', 400);
    }

    const project = await Project.findById(req.params.id);
    if (!project) return sendError(res, 'Mashruuca lama helin.', 404);

    if (req.user.role === 'engineer' && project.engineerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && project.contractorId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad mashruucan.', 403);
    }

    const updated = await ProjectWorker.findOneAndUpdate(
      { projectId: project._id, workerId: req.params.workerId },
      { $set: { status: 'removed', removedAt: new Date() } },
      { returnDocument: 'after' }
    ).lean();

    if (!updated) {
      return sendError(res, 'Shaqaalaha laguma helin mashruucan.', 404);
    }

    return success(res, updated, 'Shaqaalaha waa laga saaray mashruuca.');
  } catch (err) {
    next(err);
  }
};
