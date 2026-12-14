import mongoose from 'mongoose';
import {
  User,
  House,
  Project,
  ConstructionRequest,
  Payment,
  WorkerProfile,
  ProjectProgress,
  ProjectWorker,
  Notification,
} from '../models/index.js';
import { success } from '../utils/apiResponse.js';
import { serializeProject, serializeProgress } from '../utils/serialize.js';

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      usersByRoleRaw,
      totalUsers,
      totalHouses,
      projectsByStatusRaw,
      totalProjects,
      requestsByStatusRaw,
      totalRequests,
      paymentsSummaryRaw,
      recentProjectsRaw,
    ] = await Promise.all([
      User.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.countDocuments(),
      House.countDocuments(),
      Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Project.countDocuments(),
      ConstructionRequest.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      ConstructionRequest.countDocuments(),
      Payment.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$amount' } } },
      ]),
      Project.find()
        .populate('clientId', 'fullName')
        .populate('engineerId', 'fullName')
        .populate('contractorId', 'fullName')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return success(res, {
      users: {
        total: totalUsers,
        by_role: usersByRoleRaw.map((r) => ({ role: r._id, count: r.count })),
      },
      houses: { total: totalHouses },
      projects: {
        total: totalProjects,
        by_status: projectsByStatusRaw.map((p) => ({ status: p._id, count: p.count })),
      },
      requests: {
        total: totalRequests,
        by_status: requestsByStatusRaw.map((r) => ({ status: r._id, count: r.count })),
      },
      payments: {
        by_status: paymentsSummaryRaw.map((p) => ({
          status: p._id,
          count: p.count,
          total_amount: p.total_amount,
        })),
      },
      recent_projects: recentProjectsRaw.map(serializeProject),
    });
  } catch (err) {
    next(err);
  }
};

export const getEngineerDashboard = async (req, res, next) => {
  try {
    const engineerId = new mongoose.Types.ObjectId(req.user.id);

    const [projectsByStatusRaw, totalProjects, workersCount, pendingRequests, engineerProjects] =
      await Promise.all([
        Project.aggregate([
          { $match: { engineerId } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Project.countDocuments({ engineerId }),
        WorkerProfile.countDocuments({ supervisorId: engineerId }),
        ConstructionRequest.countDocuments({ engineerId, status: 'pending' }),
        Project.find({ engineerId }).sort({ updatedAt: -1 }).limit(5).lean(),
      ]);

    const projectIds = engineerProjects.map((p) => p._id);
    const recentProgressRaw = await ProjectProgress.find({ projectId: { $in: projectIds } })
      .populate('projectId', 'title')
      .populate('updatedBy', 'fullName role')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return success(res, {
      projects: {
        total: totalProjects,
        by_status: projectsByStatusRaw.map((p) => ({ status: p._id, count: p.count })),
      },
      workers: { total: workersCount },
      pending_requests: pendingRequests,
      recent_progress: recentProgressRaw.map(serializeProgress),
      recent_projects: engineerProjects.map(serializeProject),
    });
  } catch (err) {
    next(err);
  }
};

export const getContractorDashboard = async (req, res, next) => {
  try {
    const contractorId = new mongoose.Types.ObjectId(req.user.id);

    const [projectsByStatusRaw, totalProjects, workersCount, pendingRequests, contractorProjects] =
      await Promise.all([
        Project.aggregate([
          { $match: { contractorId } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Project.countDocuments({ contractorId }),
        WorkerProfile.countDocuments({ supervisorId: contractorId }),
        ConstructionRequest.countDocuments({ contractorId, status: 'pending' }),
        Project.find({ contractorId }).sort({ updatedAt: -1 }).limit(5).lean(),
      ]);

    const projectIds = contractorProjects.map((p) => p._id);
    const recentProgressRaw = await ProjectProgress.find({ projectId: { $in: projectIds } })
      .populate('projectId', 'title')
      .populate('updatedBy', 'fullName role')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return success(res, {
      projects: {
        total: totalProjects,
        by_status: projectsByStatusRaw.map((p) => ({ status: p._id, count: p.count })),
      },
      workers: { total: workersCount },
      pending_requests: pendingRequests,
      recent_progress: recentProgressRaw.map(serializeProgress),
      recent_projects: contractorProjects.map(serializeProject),
    });
  } catch (err) {
    next(err);
  }
};

export const getClientDashboard = async (req, res, next) => {
  try {
    const clientId = new mongoose.Types.ObjectId(req.user.id);

    const [
      requestsByStatusRaw,
      totalRequests,
      projectsByStatusRaw,
      totalProjects,
      paymentsSummaryRaw,
      recentProjectsRaw,
    ] = await Promise.all([
      ConstructionRequest.aggregate([
        { $match: { clientId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      ConstructionRequest.countDocuments({ clientId }),
      Project.aggregate([
        { $match: { clientId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Project.countDocuments({ clientId }),
      Payment.aggregate([
        { $match: { clientId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$amount' } } },
      ]),
      Project.find({ clientId })
        .populate('engineerId', 'fullName')
        .populate('contractorId', 'fullName')
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return success(res, {
      requests: {
        total: totalRequests,
        by_status: requestsByStatusRaw.map((r) => ({ status: r._id, count: r.count })),
      },
      projects: {
        total: totalProjects,
        by_status: projectsByStatusRaw.map((p) => ({ status: p._id, count: p.count })),
      },
      payments: {
        by_status: paymentsSummaryRaw.map((p) => ({
          status: p._id,
          count: p.count,
          total_amount: p.total_amount,
        })),
      },
      recent_projects: recentProjectsRaw.map(serializeProject),
    });
  } catch (err) {
    next(err);
  }
};

export const getWorkerDashboard = async (req, res, next) => {
  try {
    const workerId = new mongoose.Types.ObjectId(req.user.id);

    const [activeAssignments, totalAssignments, activeWorkerLinks, unreadNotifications] =
      await Promise.all([
        ProjectWorker.countDocuments({ workerId, status: 'active' }),
        ProjectWorker.countDocuments({ workerId }),
        ProjectWorker.find({ workerId, status: 'active' })
          .populate('projectId', 'title status progressPercentage')
          .sort({ assignedAt: -1 })
          .lean(),
        Notification.countDocuments({ userId: workerId, isRead: false }),
      ]);

    const activeProjects = activeWorkerLinks
      .filter((pw) => pw.projectId)
      .map((pw) => ({
        id: pw.projectId._id.toString(),
        title: pw.projectId.title,
        status: pw.projectId.status,
        progress_percentage: pw.projectId.progressPercentage ?? 0,
        assignment_role: pw.role,
      }));

    const projectIds = activeWorkerLinks.map((pw) => pw.projectId?._id).filter(Boolean);
    const recentProgressRaw = await ProjectProgress.find({ projectId: { $in: projectIds } })
      .populate('projectId', 'title')
      .populate('updatedBy', 'fullName role')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return success(res, {
      active_assignments: activeAssignments,
      total_assignments: totalAssignments,
      active_projects: activeProjects,
      recent_progress: recentProgressRaw.map(serializeProgress),
      unread_notifications: unreadNotifications,
    });
  } catch (err) {
    next(err);
  }
};
