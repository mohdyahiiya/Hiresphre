const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const ActivityLog = require('../models/ActivityLog');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');

// GET /api/admin/analytics
const getPlatformAnalytics = async (_req, res, next) => {
  try {
    const [
      usersByRole,
      companiesByStatus,
      jobsByStatus,
      applicationsByStatus,
      totalInterviews,
      pendingReports,
      recentLogs,
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Company.aggregate([{ $group: { _id: '$verificationStatus', count: { $sum: 1 } } }]),
      Job.aggregate([
        {
          $group: {
            _id: { status: '$status', moderationStatus: '$moderationStatus' },
            count: { $sum: 1 },
          },
        },
      ]),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Interview.countDocuments(),
      Report.countDocuments({ status: 'pending' }),
      ActivityLog.find().populate('userId', 'name role').sort({ timestamp: -1 }).limit(12).lean(),
    ]);

    const roleCounts = { admin: 0, recruiter: 0, candidate: 0 };
    let totalUsers = 0;
    for (const r of usersByRole) {
      roleCounts[r._id] = r.count;
      totalUsers += r.count;
    }

    const companyCounts = { pending: 0, approved: 0, rejected: 0 };
    let totalCompanies = 0;
    for (const c of companiesByStatus) {
      companyCounts[c._id] = c.count;
      totalCompanies += c.count;
    }

    let totalJobs = 0;
    let openApprovedJobs = 0;
    let removedJobs = 0;
    for (const j of jobsByStatus) {
      totalJobs += j.count;
      if (j._id.status === 'open' && j._id.moderationStatus === 'approved') {
        openApprovedJobs += j.count;
      }
      if (j._id.moderationStatus === 'removed') {
        removedJobs += j.count;
      }
    }

    const applicationFunnel = {};
    for (const s of Application.APPLICATION_STATUSES) {
      applicationFunnel[s] = 0;
    }
    let totalApplications = 0;
    for (const a of applicationsByStatus) {
      applicationFunnel[a._id] = a.count;
      totalApplications += a.count;
    }

    return sendSuccess(res, 200, 'Platform analytics fetched.', {
      summary: {
        totalUsers,
        roleCounts,
        totalCompanies,
        companyCounts,
        totalJobs,
        openApprovedJobs,
        removedJobs,
        totalApplications,
        totalInterviews,
        pendingReports,
      },
      applicationFunnel,
      recentLogs,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { role = '', status = '', search = '' } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).lean();
    return sendSuccess(res, 200, 'Users fetched.', users);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended', 'deactivated'].includes(status)) {
      return sendError(res, 400, 'Invalid status value.');
    }

    if (req.params.id === req.user._id.toString()) {
      return sendError(res, 400, 'You cannot change your own admin status here.');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, 'User not found.');
    }

    user.status = status;
    await user.save();

    await createNotification({
      req,
      userId: user._id,
      message: `Your account status has been updated to: ${status}`,
      type: 'ACCOUNT_STATUS',
      relatedId: user._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'ADMIN_USER_STATUS_UPDATED',
      entityType: 'User',
      entityId: user._id,
      details: `Changed ${user.email} status to ${status}`,
    });

    return sendSuccess(res, 200, `User status updated to ${status}.`, user);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/companies
const getAllCompanies = async (req, res, next) => {
  try {
    const { verificationStatus = '' } = req.query;
    const filter = {};
    if (verificationStatus) filter.verificationStatus = verificationStatus;

    const companies = await Company.find(filter)
      .populate('recruiterId', 'name email status')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Companies fetched.', companies);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/companies/:id/verify
const verifyCompany = async (req, res, next) => {
  try {
    const { verificationStatus, rejectionReason = '' } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(verificationStatus)) {
      return sendError(res, 400, 'Invalid verification status.');
    }

    const company = await Company.findById(req.params.id);
    if (!company) {
      return sendError(res, 404, 'Company not found.');
    }

    company.verificationStatus = verificationStatus;
    company.rejectionReason = verificationStatus === 'rejected' ? rejectionReason.trim() : '';
    await company.save();

    await createNotification({
      req,
      userId: company.recruiterId,
      message: `Your company "${company.name}" verification status is now: ${verificationStatus}`,
      type: 'COMPANY_VERIFICATION',
      relatedId: company._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'COMPANY_VERIFIED',
      entityType: 'Company',
      entityId: company._id,
      details: `Set "${company.name}" verification to ${verificationStatus}`,
    });

    return sendSuccess(res, 200, `Company marked as ${verificationStatus}.`, company);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/jobs
const getAllJobsAdmin = async (req, res, next) => {
  try {
    const { moderationStatus = '', status = '' } = req.query;
    const filter = {};
    if (moderationStatus) filter.moderationStatus = moderationStatus;
    if (status) filter.status = status;

    const jobs = await Job.find(filter)
      .populate('companyId', 'name verificationStatus')
      .populate('recruiterId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Jobs fetched for moderation.', jobs);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/jobs/:id/moderate
const moderateJob = async (req, res, next) => {
  try {
    const { moderationStatus } = req.body;
    if (!['approved', 'pending', 'removed'].includes(moderationStatus)) {
      return sendError(res, 400, 'Invalid moderation status.');
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    job.moderationStatus = moderationStatus;
    if (moderationStatus === 'removed') {
      job.status = 'closed';
    }
    await job.save();

    await createNotification({
      req,
      userId: job.recruiterId,
      message: `Your job "${job.title}" moderation status is now: ${moderationStatus}`,
      type: 'JOB_MODERATION',
      relatedId: job._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'JOB_MODERATED',
      entityType: 'Job',
      entityId: job._id,
      details: `Moderated job "${job.title}" -> ${moderationStatus}`,
    });

    return sendSuccess(res, 200, `Job moderation updated to ${moderationStatus}.`, job);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/reports
const getAllReports = async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const reports = await Report.find(filter)
      .populate('reporterId', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = reports.filter((r) => r.targetType === 'job').map((r) => r.targetId);
    const userIds = reports.filter((r) => r.targetType === 'user').map((r) => r.targetId);

    const [jobs, users] = await Promise.all([
      Job.find({ _id: { $in: jobIds } }).select('title status moderationStatus').lean(),
      User.find({ _id: { $in: userIds } }).select('name email role status').lean(),
    ]);

    const jobMap = new Map(jobs.map((j) => [j._id.toString(), j]));
    const userMap = new Map(users.map((u) => [u._id.toString(), u]));

    const enriched = reports.map((r) => ({
      ...r,
      targetDetails:
        r.targetType === 'job'
          ? jobMap.get(r.targetId.toString()) || null
          : userMap.get(r.targetId.toString()) || null,
    }));

    return sendSuccess(res, 200, 'Reports fetched.', enriched);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/reports/:id
const resolveReport = async (req, res, next) => {
  try {
    const { status, adminNote = '' } = req.body;
    if (!['pending', 'reviewed', 'resolved', 'dismissed'].includes(status)) {
      return sendError(res, 400, 'Invalid report status.');
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return sendError(res, 404, 'Report not found.');
    }

    report.status = status;
    report.adminNote = adminNote.trim();
    await report.save();

    await logActivity({
      userId: req.user._id,
      action: 'REPORT_UPDATED',
      entityType: 'Report',
      entityId: report._id,
      details: `Marked report as ${status}`,
    });

    return sendSuccess(res, 200, 'Report updated.', report);
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/logs
const getActivityLogs = async (req, res, next) => {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 40));
    const logs = await ActivityLog.find()
      .populate('userId', 'name email role')
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    return sendSuccess(res, 200, 'Activity logs fetched.', logs);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlatformAnalytics,
  getAllUsers,
  updateUserStatus,
  getAllCompanies,
  verifyCompany,
  getAllJobsAdmin,
  moderateJob,
  getAllReports,
  resolveReport,
  getActivityLogs,
};
