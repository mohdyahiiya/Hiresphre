const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');

// POST /api/interviews
const scheduleInterview = async (req, res, next) => {
  try {
    const {
      applicationId,
      date,
      time,
      interviewType,
      meetingLink = '',
      location = '',
      interviewerName = '',
      round = 1,
      roundTitle = 'Technical Round',
      notes = '',
    } = req.body;

    if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
      return sendError(res, 400, 'Valid applicationId is required.');
    }

    if (!date || !time || !interviewType) {
      return sendError(res, 400, 'Date, time, and interview type are required.');
    }

    const interviewDate = new Date(date);
    if (Number.isNaN(interviewDate.getTime())) {
      return sendError(res, 400, 'Invalid interview date.');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (interviewDate < today) {
      return sendError(res, 400, 'Interview date cannot be in the past.');
    }

    if (interviewType === 'Online' && !meetingLink.trim()) {
      return sendError(res, 400, 'Meeting link is required for Online interviews.');
    }
    if (interviewType === 'In-Person' && !location.trim()) {
      return sendError(res, 400, 'Location is required for In-Person interviews.');
    }

    const application = await Application.findById(applicationId).populate('jobId', 'title recruiterId');
    if (!application) {
      return sendError(res, 404, 'Application not found.');
    }

    if (application.jobId.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to schedule an interview for this application.');
    }

    const interview = await Interview.create({
      applicationId: application._id,
      jobId: application.jobId._id,
      candidateId: application.candidateId,
      recruiterId: req.user._id,
      interviewerId: req.user._id,
      interviewerName: interviewerName.trim() || req.user.name,
      round: Number(round) || 1,
      roundTitle: roundTitle.trim() || `Round ${round}`,
      date: interviewDate,
      time: time.trim(),
      interviewType,
      meetingLink: meetingLink.trim(),
      location: location.trim(),
      status: 'Scheduled',
      notes: notes.trim(),
    });

    application.status = 'Interview Scheduled';
    application.lastUpdated = new Date();
    application.statusHistory.push({
      status: 'Interview Scheduled',
      note: `Round ${interview.round} (${interview.roundTitle}) scheduled on ${interviewDate.toDateString()} at ${interview.time}`,
      updatedBy: req.user._id,
      updatedAt: new Date(),
    });
    await application.save();

    await createNotification({
      req,
      userId: application.candidateId,
      message: `Interview scheduled for "${application.jobId.title}" on ${interviewDate.toDateString()} at ${interview.time}`,
      type: 'INTERVIEW_SCHEDULED',
      relatedId: interview._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'INTERVIEW_SCHEDULED',
      entityType: 'Interview',
      entityId: interview._id,
      details: `Scheduled Round ${interview.round} for "${application.jobId.title}"`,
    });

    const populated = await Interview.findById(interview._id)
      .populate('jobId', 'title')
      .populate('candidateId', 'name email');

    return sendSuccess(res, 201, 'Interview scheduled successfully.', populated);
  } catch (error) {
    next(error);
  }
};

// GET /api/interviews/my
const getMyInterviews = async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'candidate'
        ? { candidateId: req.user._id }
        : req.user.role === 'recruiter'
        ? { recruiterId: req.user._id }
        : {};

    const interviews = await Interview.find(filter)
      .populate({
        path: 'jobId',
        select: 'title location companyId',
        populate: { path: 'companyId', select: 'name logo' },
      })
      .populate('candidateId', 'name email')
      .populate('recruiterId', 'name email')
      .sort({ date: 1, time: 1 })
      .lean();

    return sendSuccess(res, 200, 'Interviews fetched.', interviews);
  } catch (error) {
    next(error);
  }
};

// PUT /api/interviews/:id
const updateInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate('jobId', 'title');
    if (!interview) {
      return sendError(res, 404, 'Interview not found.');
    }

    if (interview.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to update this interview.');
    }

    const { date, time, interviewType, meetingLink, location, interviewerName, roundTitle, notes, status } =
      req.body;

    if (date) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return sendError(res, 400, 'Invalid interview date.');
      }
      interview.date = parsedDate;
    }
    if (time) interview.time = time.trim();
    if (interviewType) interview.interviewType = interviewType;
    if (meetingLink !== undefined) interview.meetingLink = meetingLink.trim();
    if (location !== undefined) interview.location = location.trim();
    if (interviewerName) interview.interviewerName = interviewerName.trim();
    if (roundTitle) interview.roundTitle = roundTitle.trim();
    if (notes !== undefined) interview.notes = notes.trim();
    interview.status = status || 'Rescheduled';

    await interview.save();

    await createNotification({
      req,
      userId: interview.candidateId,
      message: `Interview for "${interview.jobId.title}" has been ${interview.status.toLowerCase()} to ${new Date(
        interview.date
      ).toDateString()} at ${interview.time}`,
      type: 'INTERVIEW_UPDATED',
      relatedId: interview._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'INTERVIEW_UPDATED',
      entityType: 'Interview',
      entityId: interview._id,
      details: `Updated interview (${interview.status}) for "${interview.jobId.title}"`,
    });

    return sendSuccess(res, 200, 'Interview updated successfully.', interview);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/interviews/:id/cancel
const cancelInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id).populate('jobId', 'title');
    if (!interview) {
      return sendError(res, 404, 'Interview not found.');
    }

    if (interview.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to cancel this interview.');
    }

    interview.status = 'Cancelled';
    if (req.body.notes) {
      interview.notes = req.body.notes.trim();
    }
    await interview.save();

    await createNotification({
      req,
      userId: interview.candidateId,
      message: `Interview for "${interview.jobId.title}" scheduled on ${new Date(
        interview.date
      ).toDateString()} was cancelled.`,
      type: 'INTERVIEW_CANCELLED',
      relatedId: interview._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'INTERVIEW_CANCELLED',
      entityType: 'Interview',
      entityId: interview._id,
      details: `Cancelled interview for "${interview.jobId.title}"`,
    });

    return sendSuccess(res, 200, 'Interview cancelled.', interview);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  cancelInterview,
};
