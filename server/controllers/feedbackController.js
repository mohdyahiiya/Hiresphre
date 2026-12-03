const mongoose = require('mongoose');
const InterviewFeedback = require('../models/InterviewFeedback');
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const createNotification = require('../utils/createNotification');
const logActivity = require('../utils/logActivity');

// POST /api/feedback
const submitFeedback = async (req, res, next) => {
  try {
    const {
      interviewId,
      ratings,
      comments,
      recommendation,
      markInterviewCompleted = true,
      finalDecision = '',
    } = req.body;

    if (!interviewId || !mongoose.Types.ObjectId.isValid(interviewId)) {
      return sendError(res, 400, 'Valid interviewId is required.');
    }

    if (!ratings || !comments || !recommendation) {
      return sendError(res, 400, 'Ratings, comments, and recommendation are required.');
    }

    const interview = await Interview.findById(interviewId).populate('jobId', 'title');
    if (!interview) {
      return sendError(res, 404, 'Interview not found.');
    }

    if (interview.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to submit feedback for this interview.');
    }

    const feedback = await InterviewFeedback.create({
      interviewId: interview._id,
      applicationId: interview.applicationId,
      interviewerId: req.user._id,
      interviewerName: interview.interviewerName || req.user.name,
      round: interview.round,
      ratings: {
        technicalKnowledge: Number(ratings.technicalKnowledge || 0),
        problemSolving: Number(ratings.problemSolving || 0),
        communication: Number(ratings.communication || 0),
        practicalSkills: Number(ratings.practicalSkills || 0),
        confidenceApproach: Number(ratings.confidenceApproach || 0),
      },
      comments: comments.trim(),
      recommendation,
    });

    if (markInterviewCompleted) {
      interview.status = 'Completed';
      await interview.save();
    }

    if (finalDecision && ['Selected', 'Rejected'].includes(finalDecision)) {
      const app = await Application.findById(interview.applicationId);
      if (app) {
        app.status = finalDecision;
        app.lastUpdated = new Date();
        app.finalDecision = {
          decision: finalDecision,
          remarks: comments.trim(),
          decidedBy: req.user._id,
          decidedAt: new Date(),
        };
        app.statusHistory.push({
          status: finalDecision,
          note: `Final decision recorded after Round ${interview.round}: ${finalDecision}`,
          updatedBy: req.user._id,
          updatedAt: new Date(),
        });
        await app.save();
      }
    }

    await createNotification({
      req,
      userId: interview.candidateId,
      message: `Interview evaluation added for "${interview.jobId.title}" (Round ${interview.round})`,
      type: 'FEEDBACK_ADDED',
      relatedId: feedback._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'FEEDBACK_SUBMITTED',
      entityType: 'InterviewFeedback',
      entityId: feedback._id,
      details: `Evaluated Round ${interview.round} for "${interview.jobId.title}" (Score: ${feedback.totalScore}/100)`,
    });

    return sendSuccess(res, 201, 'Interview feedback submitted.', feedback);
  } catch (error) {
    next(error);
  }
};

// GET /api/feedback/application/:applicationId
const getFeedbackByApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId).populate(
      'jobId',
      'recruiterId'
    );
    if (!application) {
      return sendError(res, 404, 'Application not found.');
    }

    const isCandidateOwner = application.candidateId.toString() === req.user._id.toString();
    const isRecruiterOwner = application.jobId.recruiterId.toString() === req.user._id.toString();
    if (!isCandidateOwner && !isRecruiterOwner && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to view feedback for this application.');
    }

    const feedbacks = await InterviewFeedback.find({ applicationId: application._id })
      .populate('interviewId', 'round roundTitle date time interviewType status')
      .sort({ round: 1, createdAt: 1 });

    return sendSuccess(res, 200, 'Feedback history fetched.', feedbacks);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitFeedback,
  getFeedbackByApplication,
};
