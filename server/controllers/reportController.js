const mongoose = require('mongoose');
const Report = require('../models/Report');
const User = require('../models/User');
const Job = require('../models/Job');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');

// POST /api/reports
const createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason, description = '' } = req.body;

    if (!['job', 'user'].includes(targetType)) {
      return sendError(res, 400, 'targetType must be "job" or "user".');
    }
    if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
      return sendError(res, 400, 'Valid targetId is required.');
    }
    if (!reason || !reason.trim()) {
      return sendError(res, 400, 'Report reason is required.');
    }

    if (targetType === 'job') {
      const job = await Job.findById(targetId);
      if (!job) return sendError(res, 404, 'Reported job not found.');
    } else {
      const user = await User.findById(targetId);
      if (!user) return sendError(res, 404, 'Reported user not found.');
    }

    const report = await Report.create({
      reporterId: req.user._id,
      targetType,
      targetId,
      reason: reason.trim(),
      description: description.trim(),
    });

    const admins = await User.find({ role: 'admin', status: 'active' }).select('_id');
    for (const admin of admins) {
      await createNotification({
        req,
        userId: admin._id,
        message: `New ${targetType} report submitted: ${reason.trim()}`,
        type: 'GENERAL',
        relatedId: report._id,
      });
    }

    await logActivity({
      userId: req.user._id,
      action: 'REPORT_SUBMITTED',
      entityType: 'Report',
      entityId: report._id,
      details: `Reported ${targetType} (${reason.trim()})`,
    });

    return sendSuccess(res, 201, 'Report submitted to administrators.', report);
  } catch (error) {
    next(error);
  }
};

module.exports = { createReport };
