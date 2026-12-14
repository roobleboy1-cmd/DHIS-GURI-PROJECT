import { Project, ProjectProgress, ProjectWorker } from '../models/index.js';
import { success, error as sendError } from '../utils/apiResponse.js';
import { isValidId, serializeProgress, toIdString } from '../utils/serialize.js';
import { notifyUser } from '../utils/notify.js';

export const getProjectProgress = async (req, res, next) => {
  try {
    if (!isValidId(req.params.projectId)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const project = await Project.findById(req.params.projectId).lean();
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'client' && toIdString(project.clientId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto horumarka mashruucan.', 403);
    }
    if (req.user.role === 'engineer' && toIdString(project.engineerId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto horumarka mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && toIdString(project.contractorId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto horumarka mashruucan.', 403);
    }
    if (req.user.role === 'worker') {
      const assigned = await ProjectWorker.exists({
        projectId: project._id,
        workerId: req.user.id,
        status: 'active',
      });
      if (!assigned) {
        return sendError(res, 'Uma lihid rukhsad mashruuc aadan ka tirsanayn.', 403);
      }
    }

    const logs = await ProjectProgress.find({ projectId: project._id })
      .populate('updatedBy', 'fullName role')
      .populate('projectId', 'title')
      .sort({ createdAt: -1 })
      .lean();

    return success(res, logs.map(serializeProgress));
  } catch (err) {
    next(err);
  }
};

export const addProgress = async (req, res, next) => {
  try {
    if (!isValidId(req.params.projectId)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'engineer' && project.engineerId.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku cusboonaysiiso mashruucan.', 403);
    }
    if (req.user.role === 'contractor' && project.contractorId?.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku cusboonaysiiso mashruucan.', 403);
    }

    const { title, description, progress_percentage, image_url, expense_amount, expense_category } = req.body;
    const pct = progress_percentage !== undefined && progress_percentage !== '' ? Number(progress_percentage) : null;

    const log = await ProjectProgress.create({
      projectId: project._id,
      updatedBy: req.user.id,
      title,
      description: description || null,
      progressPercentage: pct,
      imageUrl: image_url || null,
      expenseAmount: expense_amount ? Number(expense_amount) : 0,
      expenseCategory: expense_category || null,
    });

    if (pct !== null && !Number.isNaN(pct)) {
      project.progressPercentage = Math.min(100, Math.max(0, pct));
      if (project.progressPercentage === 100) {
        project.status = 'completed';
        project.actualEndDate = new Date();
      }
      await project.save();
    }

    await notifyUser({
      userId: project.clientId,
      title: 'Warbixin Horumar Cusub',
      message: `Mashruuca "${project.title}": ${title}${pct !== null ? ` (${pct}%)` : ''}.`,
      type: 'progress',
      referenceId: project._id,
      referenceType: 'project',
    });

    const populated = await ProjectProgress.findById(log._id)
      .populate('updatedBy', 'fullName role')
      .populate('projectId', 'title')
      .lean();

    return success(res, serializeProgress(populated), 'Warbixinta horumarka waa la keydiyay.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateProgress = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga warbixinta ma saxna.', 400);
    }

    const existing = await ProjectProgress.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Warbixinta horumarka lama helin.', 404);
    }

    if (req.user.role !== 'admin' && existing.updatedBy.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho warbixintan.', 403);
    }

    const { title, description, progress_percentage, image_url, expense_amount, expense_category } = req.body;
    if (title !== undefined) existing.title = title;
    if (description !== undefined) existing.description = description;
    if (progress_percentage !== undefined) existing.progressPercentage = Number(progress_percentage);
    if (image_url !== undefined) existing.imageUrl = image_url;
    if (expense_amount !== undefined) existing.expenseAmount = Number(expense_amount) || 0;
    if (expense_category !== undefined) existing.expenseCategory = expense_category;
    await existing.save();

    const populated = await ProjectProgress.findById(existing._id)
      .populate('updatedBy', 'fullName role')
      .populate('projectId', 'title')
      .lean();

    return success(res, serializeProgress(populated), 'Warbixinta horumarka waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const deleteProgress = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga warbixinta ma saxna.', 400);
    }

    const existing = await ProjectProgress.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Warbixinta horumarka lama helin.', 404);
    }

    if (req.user.role !== 'admin' && existing.updatedBy.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku tirtirto warbixintan.', 403);
    }

    await existing.deleteOne();
    return success(res, null, 'Warbixinta horumarka waa la tirtiray.');
  } catch (err) {
    next(err);
  }
};
