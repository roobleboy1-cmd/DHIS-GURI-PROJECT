import { Payment, Project } from '../models/index.js';
import { success, error as sendError, paginated } from '../utils/apiResponse.js';
import { isValidId, serializePayment, toIdString } from '../utils/serialize.js';
import { notifyUser, notifyAdmins } from '../utils/notify.js';

export const getProjectPayments = async (req, res, next) => {
  try {
    if (!isValidId(req.params.projectId)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    if (req.user.role === 'worker') {
      return sendError(res, 'Shaqaaluhu ma arki karaan xogta lacag-bixinta.', 403);
    }

    const project = await Project.findById(req.params.projectId).lean();
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    if (req.user.role === 'client' && toIdString(project.clientId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto lacag-bixinnadan.', 403);
    }
    if (req.user.role === 'engineer' && toIdString(project.engineerId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto lacag-bixinnadan.', 403);
    }
    if (req.user.role === 'contractor' && toIdString(project.contractorId) !== req.user.id) {
      return sendError(res, 'Ma lihid rukhsad aad ku aragto lacag-bixinnadan.', 403);
    }

    const payments = await Payment.find({ projectId: project._id })
      .populate('projectId', 'title')
      .populate('clientId', 'fullName email')
      .sort({ createdAt: -1 })
      .lean();

    return success(res, payments.map(serializePayment));
  } catch (err) {
    next(err);
  }
};

export const getAllPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 10);

    const filter = {};
    if (status) filter.status = status;

    const [total, payments] = await Promise.all([
      Payment.countDocuments(filter),
      Payment.find(filter)
        .populate('projectId', 'title')
        .populate('clientId', 'fullName email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
    ]);

    return paginated(res, payments.map(serializePayment), pageNum, limitNum, total);
  } catch (err) {
    next(err);
  }
};

export const getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ clientId: req.user.id })
      .populate('projectId', 'title')
      .populate('clientId', 'fullName email')
      .sort({ createdAt: -1 })
      .lean();

    return success(res, payments.map(serializePayment));
  } catch (err) {
    next(err);
  }
};

export const createPayment = async (req, res, next) => {
  try {
    const { project_id, amount, payment_method, reference_number, description, client_id } = req.body;

    if (!isValidId(project_id)) {
      return sendError(res, 'Aqoonsiga mashruuca ma saxna.', 400);
    }

    const project = await Project.findById(project_id).lean();
    if (!project) {
      return sendError(res, 'Mashruuca lama helin.', 404);
    }

    const targetClientId =
      req.user.role === 'admin' && client_id && isValidId(client_id)
        ? client_id
        : toIdString(project.clientId);

    if (req.user.role === 'client' && targetClientId !== req.user.id) {
      return sendError(res, 'Waxaad diiwaangelin kartaa oo keliya lacag-bixinta mashruucaaga.', 403);
    }

    const payment = await Payment.create({
      projectId: project._id,
      clientId: targetClientId,
      amount: Number(amount),
      paymentMethod: payment_method || 'EVC Plus',
      status: 'pending',
      referenceNumber: reference_number || `PAY-${Date.now()}`,
      description: description || null,
      gatewayConfigured: false,
    });

    await notifyAdmins({
      title: 'Diiwaan Lacag-bixin Cusub',
      message: `Lacag dhan $${Number(amount).toFixed(2)} ayaa loo diiwaangeliyay mashruuca "${project.title}".`,
      type: 'payment',
      referenceId: payment._id,
      referenceType: 'payment',
    });

    const populated = await Payment.findById(payment._id)
      .populate('projectId', 'title')
      .populate('clientId', 'fullName email')
      .lean();

    return success(res, serializePayment(populated), 'Lacag-bixinta si guul leh ayaa loo diiwaangeliyay.', 201);
  } catch (err) {
    next(err);
  }
};

export const updatePaymentStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return sendError(res, 'Aqoonsiga lacag-bixinta ma saxna.', 400);
    }

    const { status } = req.body;
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return sendError(res, 'Lacag-bixinta lama helin.', 404);
    }

    payment.status = status;
    if (status === 'completed' && !payment.paidAt) {
      payment.paidAt = new Date();
    }
    await payment.save();

    await notifyUser({
      userId: payment.clientId,
      title: 'Xaaladda Lacag-bixinta waa la Cusboonaysiiyay',
      message: `Lacag-bixintaada tixraaceedu yahay ${payment.referenceNumber} hadda waa: ${status}.`,
      type: 'payment',
      referenceId: payment._id,
      referenceType: 'payment',
    });

    const populated = await Payment.findById(payment._id)
      .populate('projectId', 'title')
      .populate('clientId', 'fullName email')
      .lean();

    return success(res, serializePayment(populated), 'Xaaladda lacag-bixinta waa la cusboonaysiiyay.');
  } catch (err) {
    next(err);
  }
};
