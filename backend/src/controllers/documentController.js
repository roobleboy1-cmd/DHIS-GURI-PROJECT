import { Project, ProjectDocument, ProjectWorker } from '../models/index.js';
import { success, error as sendError } from '../utils/apiResponse.js';
import { isValidId, serializeDocument, toIdString } from '../utils/serialize.js';

export const getProjectDocuments = async (req, res, next) => {
  try {
    if (!isValidId(req.params.projectId)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const project = await Project.findById(req.params.projectId).lean();
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    const filter = { projectId: project._id };

    if (req.user.role === 'client') {
      if (toIdString(project.clientId) !== req.user.id) {
        return sendError(res, 'Ma lihid rukhsad aad ku aragto dukumiintiyada mashruucan.', 403);
      }
      filter.isPublic = true;
    } else if (req.user.role === 'worker') {
      const assigned = await ProjectWorker.exists({
        projectId: project._id,
        workerId: req.user.id,
        status: 'active',
      });
      if (!assigned) {
        return sendError(res, 'Uma lihid rukhsad dukumiintiyada mashruuc aadan ka tirsanayn.', 403);
      }
      filter.isPublic = true;
    } else if (req.user.role === 'engineer' && toIdString(project.engineerId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto dukumiintiyada mashruucan.', 403);
    } else if (req.user.role === 'contractor' && toIdString(project.contractorId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto dukumiintiyada mashruucan.', 403);
    }

    const docs = await ProjectDocument.find(filter)
      .populate('uploadedBy', 'fullName')
      .sort({ createdAt: -1 })
      .lean();

    return success(res, docs.map(serializeDocument));
  } catch (err) {
    next(err);
  }
};

export const addDocument = async (req, res, next) => {
  try {
    if (!isValidId(req.params.projectId)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const project = await Project.findById(req.params.projectId).lean();
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'engineer' && toIdString(project.engineerId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad dukumiinti ugu darto mashruucan.', 403);
    }

    const { title, document_type, file_url, description, is_public } = req.body;
    const doc = await ProjectDocument.create({
      projectId: project._id,
      uploadedBy: req.user.id,
      title,
      documentType: document_type || null,
      fileUrl: file_url || null,
      description: description || null,
      isPublic: Boolean(is_public),
    });

    const populated = await ProjectDocument.findById(doc._id)
      .populate('uploadedBy', 'fullName')
      .lean();

    return success(res, serializeDocument(populated), 'Dukumiintiga si guul leh ayaa loo geliyay.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateDocument = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga dukumiintiga ma saxna.', 400);
    }

    const existing = await ProjectDocument.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Dukumiintiga lama helin.', 404);
    }

    if (req.user.role !== 'admin' && existing.uploadedBy.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku beddesho dukumiintigan.', 403);
    }

    const { title, document_type, file_url, description, is_public } = req.body;
    if (title !== undefined) existing.title = title;
    if (document_type !== undefined) existing.documentType = document_type;
    if (file_url !== undefined) existing.fileUrl = file_url;
    if (description !== undefined) existing.description = description;
    if (is_public !== undefined) existing.isPublic = Boolean(is_public);
    await existing.save();

    const populated = await ProjectDocument.findById(existing._id)
      .populate('uploadedBy', 'fullName')
      .lean();

    return success(res, serializeDocument(populated), 'Dukumiintiga waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga dukumiintiga ma saxna.', 400);
    }

    const existing = await ProjectDocument.findById(req.params.id);
    if (!existing) {
      return sendError(res, 'Dukumiintiga lama helin.', 404);
    }

    if (req.user.role !== 'admin' && existing.uploadedBy.toString() !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku tirtirto dukumiintigan.', 403);
    }

    await existing.deleteOne();
    return success(res, null, 'Dukumiintiga waa la tirtiray.');
  } catch (err) {
    next(err);
  }
};
