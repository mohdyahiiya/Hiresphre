const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Interview = require('../models/Interview');
const InterviewFeedback = require('../models/InterviewFeedback');
const ActivityLog = require('../models/ActivityLog');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { calculateSkillMatch } = require('../utils/skillMatcher');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');

// POST /api/applications
const applyToJob = async (req, res, next) => {
  try {
    const { jobId, coverNote = '', useSavedResume = 'true' } = req.body;

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return sendError(res, 400, 'Valid jobId is required.');
    }

    const job = await Job.findById(jobId).populate('companyId', 'name verificationStatus');
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    if (job.status !== 'open' || job.moderationStatus !== 'approved') {
      return sendError(res, 400, 'This job is no longer accepting applications.');
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (new Date(job.deadline) < todayStart) {
      return sendError(res, 400, 'The application deadline for this job has expired.');
    }

    const existing = await Application.findOne({ jobId: job._id, candidateId: req.user._id });
    if (existing) {
      return sendError(res, 409, 'You have already applied for this job.');
    }

    let resumeUrl = '';
    let resumeOriginalName = '';

    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
      resumeOriginalName = req.file.originalname;
    } else if (useSavedResume === 'true' || useSavedResume === true) {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      if (!profile || !profile.resumeUrl) {
        return sendError(
          res,
          400,
          'No saved resume found in your profile. Please upload a PDF resume to apply.'
        );
      }
      resumeUrl = profile.resumeUrl;
      resumeOriginalName = profile.resumeOriginalName || 'Saved-Resume.pdf';
    } else {
      return sendError(res, 400, 'Please upload a PDF resume or use your saved resume.');
    }

    const application = await Application.create({
      jobId: job._id,
      candidateId: req.user._id,
      companyId: job.companyId._id,
      resumeUrl,
      resumeOriginalName,
      coverNote: coverNote.trim(),
      status: 'Applied',
      statusHistory: [
        {
          status: 'Applied',
          note: 'Application submitted by candidate',
          updatedBy: req.user._id,
        },
      ],
    });

    await Job.updateOne({ _id: job._id }, { $inc: { applicantCount: 1 } });

    await createNotification({
      req,
      userId: job.recruiterId,
      message: `${req.user.name} applied for ${job.title}`,
      type: 'APPLICATION_SUBMITTED',
      relatedId: application._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'APPLICATION_SUBMITTED',
      entityType: 'Application',
      entityId: application._id,
      details: `Applied to "${job.title}" at ${job.companyId.name}`,
    });

    return sendSuccess(res, 201, 'Application submitted successfully.', application);
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/my
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate({
        path: 'jobId',
        select: 'title location jobType experienceLevel salaryRange deadline status',
      })
      .populate('companyId', 'name logo location industry')
      .sort({ appliedAt: -1 })
      .lean();

    const appIds = applications.map((a) => a._id);
    const [interviews, feedbacks] = await Promise.all([
      Interview.find({ applicationId: { $in: appIds } }).sort({ date: 1 }).lean(),
      InterviewFeedback.find({ applicationId: { $in: appIds } })
        .select('applicationId round recommendation totalScore comments createdAt')
        .sort({ round: 1 })
        .lean(),
    ]);

    const interviewMap = new Map();
    for (const item of interviews) {
      const key = item.applicationId.toString();
      if (!interviewMap.has(key)) interviewMap.set(key, []);
      interviewMap.get(key).push(item);
    }

    const feedbackMap = new Map();
    for (const fb of feedbacks) {
      const key = fb.applicationId.toString();
      if (!feedbackMap.has(key)) feedbackMap.set(key, []);
      feedbackMap.get(key).push(fb);
    }

    const enriched = applications.map((app) => ({
      ...app,
      interviews: interviewMap.get(app._id.toString()) || [],
      feedbacks: feedbackMap.get(app._id.toString()) || [],
    }));

    return sendSuccess(res, 200, 'My applications fetched.', enriched);
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/job/:jobId
const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to view applications for this job.');
    }

    const { status = '', skill = '', minExperience = '' } = req.query;
    const filter = { jobId: job._id };
    if (status.trim()) {
      filter.status = status.trim();
    }

    const applications = await Application.find(filter)
      .populate('candidateId', 'name email status')
      .populate('jobId', 'title requiredSkills')
      .sort({ appliedAt: -1 })
      .lean();

    const candidateIds = applications
      .map((a) => a.candidateId?._id)
      .filter(Boolean);

    const [profiles, interviews, feedbacks] = await Promise.all([
      CandidateProfile.find({ userId: { $in: candidateIds } }).lean(),
      Interview.find({ jobId: job._id }).sort({ round: 1 }).lean(),
      InterviewFeedback.find({
        applicationId: { $in: applications.map((a) => a._id) },
      })
        .sort({ round: 1 })
        .lean(),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
    const interviewMap = new Map();
    for (const intv of interviews) {
      const k = intv.applicationId.toString();
      if (!interviewMap.has(k)) interviewMap.set(k, []);
      interviewMap.get(k).push(intv);
    }
    const feedbackMap = new Map();
    for (const fb of feedbacks) {
      const k = fb.applicationId.toString();
      if (!feedbackMap.has(k)) feedbackMap.set(k, []);
      feedbackMap.get(k).push(fb);
    }

    let result = applications.map((app) => {
      const profile = app.candidateId
        ? profileMap.get(app.candidateId._id.toString()) || null
        : null;
      return {
        ...app,
        candidateProfile: profile,
        skillMatch: calculateSkillMatch(profile?.skills || [], job.requiredSkills),
        interviews: interviewMap.get(app._id.toString()) || [],
        feedbacks: feedbackMap.get(app._id.toString()) || [],
      };
    });

    if (skill.trim()) {
      const skillQuery = skill.trim().toLowerCase();
      result = result.filter((app) =>
        (app.candidateProfile?.skills || []).some((s) => s.toLowerCase().includes(skillQuery))
      );
    }

    if (minExperience !== '' && !Number.isNaN(Number(minExperience))) {
      const minExp = Number(minExperience);
      result = result.filter(
        (app) => (app.candidateProfile?.totalExperienceYears || 0) >= minExp
      );
    }

    return sendSuccess(res, 200, 'Job applications fetched.', {
      job,
      applications: result,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note = '', recruiterNotes, finalDecision } = req.body;

    if (!status || !Application.APPLICATION_STATUSES.includes(status)) {
      return sendError(res, 400, 'Valid application status is required.');
    }

    const application = await Application.findById(req.params.id).populate('jobId', 'title recruiterId');
    if (!application) {
      return sendError(res, 404, 'Application not found.');
    }

    if (
      application.jobId.recruiterId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return sendError(res, 403, 'Not authorized to update this application.');
    }

    application.status = status;
    application.lastUpdated = new Date();
    application.statusHistory.push({
      status,
      note: note.trim() || `Status updated to ${status}`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });

    if (recruiterNotes !== undefined) {
      application.recruiterNotes = recruiterNotes;
    }

    if (status === 'Selected' || status === 'Rejected') {
      application.finalDecision = {
        decision: status,
        remarks: finalDecision?.remarks || note || '',
        decidedBy: req.user._id,
        decidedAt: new Date(),
      };
    } else if (finalDecision) {
      application.finalDecision = {
        ...application.finalDecision,
        ...finalDecision,
        decidedBy: req.user._id,
        decidedAt: new Date(),
      };
    }

    await application.save();

    await createNotification({
      req,
      userId: application.candidateId,
      message: `Your application for "${application.jobId.title}" is now: ${status}`,
      type: 'APPLICATION_STATUS',
      relatedId: application._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'APPLICATION_STATUS_UPDATED',
      entityType: 'Application',
      entityId: application._id,
      details: `Updated application status to ${status} for "${application.jobId.title}"`,
    });

    return sendSuccess(res, 200, `Application status updated to ${status}.`, application);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/notes
const updateRecruiterNotes = async (req, res, next) => {
  try {
    const { recruiterNotes = '' } = req.body;
    const application = await Application.findById(req.params.id).populate('jobId', 'recruiterId');

    if (!application) {
      return sendError(res, 404, 'Application not found.');
    }

    if (
      application.jobId.recruiterId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return sendError(res, 403, 'Not authorized to update notes for this application.');
    }

    application.recruiterNotes = recruiterNotes;
    application.lastUpdated = new Date();
    await application.save();

    return sendSuccess(res, 200, 'Recruiter notes saved.', application);
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/recruiter/analytics
const getRecruiterAnalytics = async (req, res, next) => {
  try {
    const recruiterId = req.user._id;

    const recruiterJobs = await Job.find({ recruiterId }).select('_id title status applicantCount createdAt').lean();
    const jobIds = recruiterJobs.map((j) => j._id);

    const [statusCounts, applicationsPerJob, upcomingInterviews, recentLogs] = await Promise.all([
      Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        {
          $group: {
            _id: '$jobId',
            totalApplications: { $sum: 1 },
            shortlisted: {
              $sum: { $cond: [{ $eq: ['$status', 'Shortlisted'] }, 1, 0] },
            },
            selected: {
              $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] },
            },
          },
        },
        {
          $lookup: {
            from: 'jobs',
            localField: '_id',
            foreignField: '_id',
            as: 'job',
          },
        },
        { $unwind: '$job' },
        {
          $project: {
            jobTitle: '$job.title',
            jobStatus: '$job.status',
            totalApplications: 1,
            shortlisted: 1,
            selected: 1,
          },
        },
        { $sort: { totalApplications: -1 } },
      ]),
      Interview.countDocuments({
        recruiterId,
        status: { $in: ['Scheduled', 'Rescheduled'] },
        date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
      }),
      ActivityLog.find({ userId: recruiterId }).sort({ timestamp: -1 }).limit(10).lean(),
    ]);

    const statusBreakdown = {};
    for (const s of Application.APPLICATION_STATUSES) {
      statusBreakdown[s] = 0;
    }
    let totalApplications = 0;
    for (const row of statusCounts) {
      statusBreakdown[row._id] = row.count;
      totalApplications += row.count;
    }

    const activeJobs = recruiterJobs.filter((j) => j.status === 'open').length;
    const selectedCount = statusBreakdown.Selected || 0;
    const selectionRate =
      totalApplications > 0 ? Math.round((selectedCount / totalApplications) * 100) : 0;

    return sendSuccess(res, 200, 'Recruiter analytics fetched.', {
      summary: {
        totalJobs: recruiterJobs.length,
        activeJobs,
        closedJobs: recruiterJobs.length - activeJobs,
        totalApplications,
        upcomingInterviews,
        selectedCount,
        selectionRate,
      },
      statusBreakdown,
      applicationsPerJob,
      recentLogs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  updateRecruiterNotes,
  getRecruiterAnalytics,
};
