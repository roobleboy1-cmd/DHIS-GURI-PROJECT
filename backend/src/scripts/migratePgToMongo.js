import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectMongoDB } from '../config/mongodb.js';
import {
  User,
  EngineerProfile,
  WorkerProfile,
  House,
  HouseDesign,
  ConstructionRequest,
  Project,
  ProjectWorker,
  ProjectProgress,
  ProjectDocument,
  Payment,
  Favorite,
  Notification,
  Review,
} from '../models/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultBackupPath = path.resolve(__dirname, '../../../database/backups/pg-backup-latest.json');

const isExecute = process.argv.includes('--execute');
const isDryRun = !isExecute;

const toNum = (val, fallback = 0) => (val === null || val === undefined ? fallback : Number(val));

const runMigration = async () => {
  if (!fs.existsSync(defaultBackupPath)) {
    throw new Error(`Backup file not found: ${defaultBackupPath}. Run "node src/scripts/backupPg.js" first.`);
  }

  const snapshot = JSON.parse(fs.readFileSync(defaultBackupPath, 'utf8'));
  const { tables, counts } = snapshot;

  console.log(`[Migration] Mode: ${isDryRun ? 'DRY-RUN (read-only verification)' : 'EXECUTE (writing to MongoDB Atlas)'}`);
  console.log('[Migration] Source backup counts:', JSON.stringify(counts));

  if (isDryRun) {
    // Validate referential integrity in the backup snapshot before live migration
    const userIds = new Set(tables.users.map((u) => u.id));
    const houseIds = new Set(tables.houses.map((h) => h.id));
    const projectIds = new Set(tables.projects.map((p) => p.id));

    for (const p of tables.projects) {
      if (!userIds.has(p.client_id) || !userIds.has(p.engineer_id)) {
        throw new Error(`Orphaned project ${p.id}: missing client_id or engineer_id`);
      }
    }
    for (const d of tables.house_designs) {
      if (d.house_id && !houseIds.has(d.house_id)) {
        throw new Error(`Orphaned house_design ${d.id}: missing house_id ${d.house_id}`);
      }
    }
    for (const pw of tables.project_workers) {
      if (!projectIds.has(pw.project_id) || !userIds.has(pw.worker_id)) {
        throw new Error(`Orphaned project_worker ${pw.id}`);
      }
    }

    console.log('[Migration Dry-Run] All referential integrity checks passed. Ready for --execute once MONGODB_URI is configured.');
    return;
  }

  const conn = await connectMongoDB();
  if (!conn) {
    throw new Error('Cannot execute migration: MONGODB_URI is not configured with a valid password in backend/.env.');
  }

  const maps = {
    users: new Map(),
    houses: new Map(),
    requests: new Map(),
    projects: new Map(),
  };

  try {
    // 1. Users (preserve bcrypt password_hash)
    for (const u of tables.users) {
      const doc = await User.findOneAndUpdate(
        { email: u.email.toLowerCase() },
        {
          $setOnInsert: {
            legacyPgId: u.id,
            email: u.email.toLowerCase(),
            passwordHash: u.password_hash,
            fullName: u.full_name,
            phone: u.phone,
            role: u.role,
            avatarUrl: u.avatar_url,
            isActive: Boolean(u.is_active),
            createdAt: u.created_at ? new Date(u.created_at) : new Date(),
            updatedAt: u.updated_at ? new Date(u.updated_at) : new Date(),
          },
        },
        { upsert: true, returnDocument: 'after', timestamps: false }
      );
      maps.users.set(u.id, doc._id);
    }

    // 2. Engineer Profiles
    for (const ep of tables.engineer_profiles) {
      const userId = maps.users.get(ep.user_id);
      if (!userId) continue;
      await EngineerProfile.findOneAndUpdate(
        { userId },
        {
          $setOnInsert: {
            legacyPgId: ep.id,
            userId,
            licenseNumber: ep.license_number,
            specialization: ep.specialization,
            experienceYears: toNum(ep.experience_years),
            bio: ep.bio,
            companyName: ep.company_name,
            rating: toNum(ep.rating),
            totalReviews: toNum(ep.total_reviews),
            isVerified: Boolean(ep.is_verified),
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 3. Worker Profiles
    for (const wp of tables.worker_profiles) {
      const userId = maps.users.get(wp.user_id);
      if (!userId) continue;
      await WorkerProfile.findOneAndUpdate(
        { userId },
        {
          $setOnInsert: {
            legacyPgId: wp.id,
            userId,
            supervisorId: wp.engineer_id ? maps.users.get(wp.engineer_id) || null : null,
            skill: wp.skill,
            experienceYears: toNum(wp.experience_years),
            dailyRate: toNum(wp.daily_rate),
            availabilityStatus: wp.availability_status || 'available',
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 4. Houses
    for (const h of tables.houses) {
      const doc = await House.findOneAndUpdate(
        { legacyPgId: h.id },
        {
          $setOnInsert: {
            legacyPgId: h.id,
            title: h.title,
            description: h.description,
            location: h.location,
            bedrooms: toNum(h.bedrooms),
            bathrooms: toNum(h.bathrooms),
            areaSqm: toNum(h.area_sqm),
            price: toNum(h.price),
            imageUrl: h.image_url,
            status: h.status || 'available',
            featured: Boolean(h.featured),
            createdBy: h.created_by ? maps.users.get(h.created_by) || null : null,
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
      maps.houses.set(h.id, doc._id);
    }

    // 5. House Designs
    for (const hd of tables.house_designs) {
      await HouseDesign.findOneAndUpdate(
        { legacyPgId: hd.id },
        {
          $setOnInsert: {
            legacyPgId: hd.id,
            houseId: hd.house_id ? maps.houses.get(hd.house_id) || null : null,
            title: hd.title,
            description: hd.description,
            designType: hd.design_type,
            imageUrl: hd.image_url,
            fileUrl: hd.file_url,
            estimatedCost: toNum(hd.estimated_cost),
            createdBy: hd.created_by ? maps.users.get(hd.created_by) || null : null,
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 6. Construction Requests
    for (const cr of tables.construction_requests) {
      const doc = await ConstructionRequest.findOneAndUpdate(
        { legacyPgId: cr.id },
        {
          $setOnInsert: {
            legacyPgId: cr.id,
            clientId: maps.users.get(cr.client_id),
            houseId: cr.house_id ? maps.houses.get(cr.house_id) || null : null,
            engineerId: cr.engineer_id ? maps.users.get(cr.engineer_id) || null : null,
            description: cr.description,
            budget: toNum(cr.budget),
            location: cr.location,
            status: cr.status || 'pending',
            adminNotes: cr.admin_notes,
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
      maps.requests.set(cr.id, doc._id);
    }

    // 7. Projects
    for (const p of tables.projects) {
      const doc = await Project.findOneAndUpdate(
        { legacyPgId: p.id },
        {
          $setOnInsert: {
            legacyPgId: p.id,
            requestId: p.request_id ? maps.requests.get(p.request_id) || null : null,
            engineerId: maps.users.get(p.engineer_id),
            clientId: maps.users.get(p.client_id),
            title: p.title,
            description: p.description,
            location: p.location,
            budget: toNum(p.budget),
            startDate: p.start_date ? new Date(p.start_date) : null,
            estimatedEndDate: p.estimated_end_date ? new Date(p.estimated_end_date) : null,
            actualEndDate: p.actual_end_date ? new Date(p.actual_end_date) : null,
            status: p.status || 'planning',
            progressPercentage: toNum(p.progress_percentage),
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
      maps.projects.set(p.id, doc._id);
    }

    // 8. Project Workers
    for (const pw of tables.project_workers) {
      const projectId = maps.projects.get(pw.project_id);
      const workerId = maps.users.get(pw.worker_id);
      if (!projectId || !workerId) continue;
      await ProjectWorker.findOneAndUpdate(
        { projectId, workerId },
        {
          $setOnInsert: {
            legacyPgId: pw.id,
            projectId,
            workerId,
            role: pw.role,
            assignedAt: pw.assigned_at ? new Date(pw.assigned_at) : new Date(),
            removedAt: pw.removed_at ? new Date(pw.removed_at) : null,
            status: pw.status || 'active',
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 9. Project Progress
    for (const pp of tables.project_progress) {
      const projectId = maps.projects.get(pp.project_id);
      const updatedBy = maps.users.get(pp.updated_by);
      if (!projectId || !updatedBy) continue;
      await ProjectProgress.findOneAndUpdate(
        { legacyPgId: pp.id },
        {
          $setOnInsert: {
            legacyPgId: pp.id,
            projectId,
            updatedBy,
            title: pp.title,
            description: pp.description,
            progressPercentage: pp.progress_percentage !== null ? toNum(pp.progress_percentage) : null,
            imageUrl: pp.image_url,
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 10. Project Documents
    for (const pd of tables.project_documents) {
      const projectId = maps.projects.get(pd.project_id);
      const uploadedBy = maps.users.get(pd.uploaded_by);
      if (!projectId || !uploadedBy) continue;
      await ProjectDocument.findOneAndUpdate(
        { legacyPgId: pd.id },
        {
          $setOnInsert: {
            legacyPgId: pd.id,
            projectId,
            uploadedBy,
            title: pd.title,
            documentType: pd.document_type,
            fileUrl: pd.file_url,
            description: pd.description,
            isPublic: Boolean(pd.is_public),
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 11. Payments
    for (const py of tables.payments) {
      const projectId = maps.projects.get(py.project_id);
      const clientId = maps.users.get(py.client_id);
      if (!projectId || !clientId) continue;
      await Payment.findOneAndUpdate(
        { legacyPgId: py.id },
        {
          $setOnInsert: {
            legacyPgId: py.id,
            projectId,
            clientId,
            amount: toNum(py.amount),
            paymentMethod: py.payment_method,
            status: py.status || 'pending',
            referenceNumber: py.reference_number,
            description: py.description,
            gatewayConfigured: Boolean(py.gateway_configured),
            paidAt: py.paid_at ? new Date(py.paid_at) : null,
          },
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 12. Favorites
    for (const fav of tables.favorites) {
      const userId = maps.users.get(fav.user_id);
      const houseId = maps.houses.get(fav.house_id);
      if (!userId || !houseId) continue;
      await Favorite.findOneAndUpdate(
        { userId, houseId },
        { $setOnInsert: { legacyPgId: fav.id, userId, houseId } },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // 13. Notifications
    for (const n of tables.notifications) {
      const userId = maps.users.get(n.user_id);
      if (!userId) continue;
      await Notification.findOneAndUpdate(
        { legacyPgId: n.id },
        {
          $setOnInsert: {
            legacyPgId: n.id,
            userId,
            title: n.title,
            message: n.message,
            type: n.type || 'info',
            isRead: Boolean(n.is_read),
            referenceId: n.reference_id ? String(n.reference_id) : null,
            referenceType: n.reference_type,
          },
        },
        { upsert: true, new: true }
      );
    }

    // 14. Reviews
    for (const r of tables.reviews) {
      const projectId = maps.projects.get(r.project_id);
      const reviewerId = maps.users.get(r.reviewer_id);
      const revieweeId = maps.users.get(r.reviewee_id);
      if (!projectId || !reviewerId || !revieweeId) continue;
      await Review.findOneAndUpdate(
        { projectId, reviewerId },
        {
          $setOnInsert: {
            legacyPgId: r.id,
            projectId,
            reviewerId,
            revieweeId,
            rating: toNum(r.rating),
            comment: r.comment,
          },
        },
        { upsert: true, new: true }
      );
    }

    // Verify counts
    const verification = {
      users: await User.countDocuments(),
      engineer_profiles: await EngineerProfile.countDocuments(),
      worker_profiles: await WorkerProfile.countDocuments(),
      houses: await House.countDocuments(),
      house_designs: await HouseDesign.countDocuments(),
      construction_requests: await ConstructionRequest.countDocuments(),
      projects: await Project.countDocuments(),
      project_workers: await ProjectWorker.countDocuments(),
      project_progress: await ProjectProgress.countDocuments(),
      project_documents: await ProjectDocument.countDocuments(),
      payments: await Payment.countDocuments(),
      favorites: await Favorite.countDocuments(),
      notifications: await Notification.countDocuments(),
      reviews: await Review.countDocuments(),
    };

    console.log('[Migration] MongoDB Atlas verification counts:', JSON.stringify(verification));
  } finally {
    await mongoose.disconnect();
  }
};

runMigration().catch((err) => {
  console.error('[Migration Error]', err.message);
  process.exit(1);
});
