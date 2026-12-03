const path = require('path');
const fs = require('fs');
const CandidateProfile = require('../models/CandidateProfile');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { parseResumeFile } = require('../utils/resumeParser');
const logActivity = require('../utils/logActivity');

// GET /api/profile/me
const getMyProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role status'
    );

    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id });
      profile = await CandidateProfile.findById(profile._id).populate(
        'userId',
        'name email role status'
      );
    }

    return sendSuccess(res, 200, 'Candidate profile fetched.', profile);
  } catch (error) {
    next(error);
  }
};

// PUT /api/profile/me
const updateMyProfile = async (req, res, next) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    const allowedFields = [
      'phone',
      'location',
      'headline',
      'bio',
      'education',
      'experience',
      'totalExperienceYears',
      'skills',
      'certifications',
      'projects',
      'achievements',
      'profileLinks',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    }

    if (Array.isArray(profile.skills)) {
      profile.skills = [...new Set(profile.skills.map((s) => String(s).trim()).filter(Boolean))];
    }

    profile.calculateCompletion();
    await profile.save();

    const populated = await CandidateProfile.findById(profile._id).populate(
      'userId',
      'name email role status'
    );

    await logActivity({
      userId: req.user._id,
      action: 'PROFILE_UPDATED',
      entityType: 'CandidateProfile',
      entityId: profile._id,
      details: `Profile updated (${profile.completionPercentage}% complete)`,
    });

    return sendSuccess(res, 200, 'Profile updated successfully.', populated);
  } catch (error) {
    next(error);
  }
};

// POST /api/profile/resume
const uploadMyResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 400, 'Please select a PDF resume file to upload.');
    }

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    profile.resumeUrl = `/uploads/resumes/${req.file.filename}`;
    profile.resumeOriginalName = req.file.originalname;
    profile.calculateCompletion();
    await profile.save();

    await logActivity({
      userId: req.user._id,
      action: 'RESUME_UPLOADED',
      entityType: 'CandidateProfile',
      entityId: profile._id,
      details: `Uploaded resume: ${req.file.originalname}`,
    });

    return sendSuccess(res, 200, 'Resume uploaded successfully.', profile);
  } catch (error) {
    next(error);
  }
};

// POST /api/profile/picture
const uploadMyPicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 400, 'Please select an image file to upload.');
    }

    let profile = await CandidateProfile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new CandidateProfile({ userId: req.user._id });
    }

    profile.profilePicture = `/uploads/images/${req.file.filename}`;
    await profile.save();

    return sendSuccess(res, 200, 'Profile picture updated successfully.', profile);
  } catch (error) {
    next(error);
  }
};

// POST /api/profile/parse-resume
const parseMyResume = async (req, res, next) => {
  try {
    let targetPath = '';

    if (req.file) {
      targetPath = req.file.path;
    } else {
      const profile = await CandidateProfile.findOne({ userId: req.user._id });
      if (!profile || !profile.resumeUrl) {
        return sendError(res, 400, 'Please upload a PDF resume first.');
      }
      targetPath = path.join(__dirname, '..', profile.resumeUrl.replace(/^\//, ''));
    }

    if (!fs.existsSync(targetPath)) {
      return sendError(res, 404, 'Resume file could not be found on server.');
    }

    const parsed = await parseResumeFile(targetPath);

    // Clean up temporary file if user only uploaded to parse preview without saving
    if (req.file && req.query.previewOnly === 'true' && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return sendSuccess(res, 200, 'Resume parsed for review. Review and save to apply.', parsed);
  } catch (error) {
    next(error);
  }
};

// GET /api/profile/:userId (for Recruiters & Admins)
const getCandidateProfileById = async (req, res, next) => {
  try {
    const profile = await CandidateProfile.findOne({ userId: req.params.userId }).populate(
      'userId',
      'name email role status createdAt'
    );

    if (!profile) {
      return sendError(res, 404, 'Candidate profile not found.');
    }

    return sendSuccess(res, 200, 'Candidate profile fetched.', profile);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  uploadMyPicture,
  parseMyResume,
  getCandidateProfileById,
};
