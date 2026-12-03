const Job = require('../models/Job');
const Company = require('../models/Company');
const SavedJob = require('../models/SavedJob');
const Application = require('../models/Application');
const CandidateProfile = require('../models/CandidateProfile');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { calculateSkillMatch } = require('../utils/skillMatcher');
const logActivity = require('../utils/logActivity');

const normalizeSkills = (skillsInput) => {
  if (Array.isArray(skillsInput)) {
    return [...new Set(skillsInput.map((s) => String(s).trim()).filter(Boolean))];
  }
  if (typeof skillsInput === 'string') {
    return [...new Set(skillsInput.split(',').map((s) => s.trim()).filter(Boolean))];
  }
  return [];
};

// POST /api/jobs
const createJob = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    if (!company) {
      return sendError(res, 400, 'Please register your company profile before posting jobs.');
    }
    if (company.verificationStatus !== 'approved') {
      return sendError(
        res,
        403,
        `Your company verification status is "${company.verificationStatus}". Admin approval is required before posting jobs.`
      );
    }

    const {
      title,
      description,
      responsibilities,
      qualifications,
      jobType,
      experienceLevel,
      salaryMin = 0,
      salaryMax = 0,
      salaryRange,
      requiredSkills,
      location,
      deadline,
      vacancyCount = 1,
    } = req.body;

    if (!title || !description || !jobType || !experienceLevel || !location || !deadline) {
      return sendError(res, 400, 'Please fill in all required job fields.');
    }

    const parsedDeadline = new Date(deadline);
    if (Number.isNaN(parsedDeadline.getTime()) || parsedDeadline < new Date().setHours(0, 0, 0, 0)) {
      return sendError(res, 400, 'Deadline must be a valid current or future date.');
    }

    const minSal = Number(salaryMin) || 0;
    const maxSal = Number(salaryMax) || 0;
    if (maxSal > 0 && minSal > maxSal) {
      return sendError(res, 400, 'Minimum salary cannot exceed maximum salary.');
    }

    const computedRange =
      salaryRange && salaryRange.trim()
        ? salaryRange.trim()
        : minSal || maxSal
        ? `${minSal.toLocaleString()} - ${maxSal.toLocaleString()}`
        : 'Competitive';

    const job = await Job.create({
      title: title.trim(),
      description: description.trim(),
      responsibilities: responsibilities ? responsibilities.trim() : '',
      qualifications: qualifications ? qualifications.trim() : '',
      jobType,
      experienceLevel,
      salaryMin: minSal,
      salaryMax: maxSal,
      salaryRange: computedRange,
      requiredSkills: normalizeSkills(requiredSkills),
      location: location.trim(),
      deadline: parsedDeadline,
      vacancyCount: Math.max(1, Number(vacancyCount) || 1),
      companyId: company._id,
      recruiterId: req.user._id,
    });

    await logActivity({
      userId: req.user._id,
      action: 'JOB_CREATED',
      entityType: 'Job',
      entityId: job._id,
      details: `Posted job "${job.title}"`,
    });

    const populated = await Job.findById(job._id).populate('companyId', 'name logo location industry');
    return sendSuccess(res, 201, 'Job posted successfully.', populated);
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs
const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      location = '',
      jobType = '',
      experienceLevel = '',
      companyId = '',
      minSalary = '',
      maxSalary = '',
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = {
      status: 'open',
      moderationStatus: 'approved',
      deadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    };

    if (location.trim()) {
      filter.location = { $regex: location.trim(), $options: 'i' };
    }
    if (jobType.trim()) {
      filter.jobType = jobType.trim();
    }
    if (experienceLevel.trim()) {
      filter.experienceLevel = experienceLevel.trim();
    }
    if (companyId.trim()) {
      filter.companyId = companyId.trim();
    }
    if (minSalary !== '' && !Number.isNaN(Number(minSalary))) {
      filter.salaryMax = { $gte: Number(minSalary) };
    }
    if (maxSalary !== '' && !Number.isNaN(Number(maxSalary))) {
      filter.salaryMin = { ...(filter.salaryMin || {}), $lte: Number(maxSalary) };
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingCompanies = await Company.find({ name: regex, verificationStatus: 'approved' }).select('_id');
      const companyIds = matchingCompanies.map((c) => c._id);

      filter.$or = [
        { title: regex },
        { description: regex },
        { requiredSkills: regex },
        { location: regex },
        ...(companyIds.length > 0 ? [{ companyId: { $in: companyIds } }] : []),
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      salaryHigh: { salaryMax: -1, createdAt: -1 },
      deadline: { deadline: 1 },
    };
    const sortBy = sortOptions[sort] || sortOptions.newest;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('companyId', 'name logo location industry verificationStatus')
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(filter),
    ]);

    let enrichedJobs = jobs;
    if (req.user && req.user.role === 'candidate') {
      const [savedDocs, appliedDocs, profile] = await Promise.all([
        SavedJob.find({ userId: req.user._id }).select('jobId').lean(),
        Application.find({ candidateId: req.user._id }).select('jobId status').lean(),
        CandidateProfile.findOne({ userId: req.user._id }).select('skills').lean(),
      ]);

      const savedSet = new Set(savedDocs.map((s) => s.jobId.toString()));
      const appliedMap = new Map(appliedDocs.map((a) => [a.jobId.toString(), a.status]));
      const candidateSkills = profile?.skills || [];

      enrichedJobs = jobs.map((job) => ({
        ...job,
        isSaved: savedSet.has(job._id.toString()),
        hasApplied: appliedMap.has(job._id.toString()),
        applicationStatus: appliedMap.get(job._id.toString()) || null,
        skillMatch: calculateSkillMatch(candidateSkills, job.requiredSkills),
      }));
    }

    return sendSuccess(res, 200, 'Jobs fetched.', enrichedJobs, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/my (Recruiter)
const getMyJobs = async (req, res, next) => {
  try {
    const { status = '', page = 1, limit = 20 } = req.query;
    const filter = { recruiterId: req.user._id };
    if (status) filter.status = status;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('companyId', 'name logo verificationStatus')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Recruiter jobs fetched.', jobs, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'name logo description industry location website verificationStatus')
      .populate('recruiterId', 'name email')
      .lean();

    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    let extra = {};
    if (req.user && req.user.role === 'candidate') {
      const [saved, application, profile] = await Promise.all([
        SavedJob.findOne({ userId: req.user._id, jobId: job._id }),
        Application.findOne({ candidateId: req.user._id, jobId: job._id }),
        CandidateProfile.findOne({ userId: req.user._id }).select('skills resumeUrl resumeOriginalName'),
      ]);

      extra = {
        isSaved: Boolean(saved),
        hasApplied: Boolean(application),
        applicationStatus: application ? application.status : null,
        skillMatch: calculateSkillMatch(profile?.skills || [], job.requiredSkills),
        savedResumeUrl: profile?.resumeUrl || '',
        savedResumeOriginalName: profile?.resumeOriginalName || '',
      };
    }

    return sendSuccess(res, 200, 'Job details fetched.', { ...job, ...extra });
  } catch (error) {
    next(error);
  }
};

// PUT /api/jobs/:id
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to edit this job.');
    }

    const updatable = [
      'title',
      'description',
      'responsibilities',
      'qualifications',
      'jobType',
      'experienceLevel',
      'salaryMin',
      'salaryMax',
      'salaryRange',
      'location',
      'deadline',
      'vacancyCount',
      'status',
    ];

    for (const key of updatable) {
      if (req.body[key] !== undefined) {
        job[key] = req.body[key];
      }
    }

    if (req.body.requiredSkills !== undefined) {
      job.requiredSkills = normalizeSkills(req.body.requiredSkills);
    }

    if (job.salaryMax > 0 && job.salaryMin > job.salaryMax) {
      return sendError(res, 400, 'Minimum salary cannot exceed maximum salary.');
    }

    await job.save();

    await logActivity({
      userId: req.user._id,
      action: 'JOB_UPDATED',
      entityType: 'Job',
      entityId: job._id,
      details: `Updated job "${job.title}"`,
    });

    return sendSuccess(res, 200, 'Job updated successfully.', job);
  } catch (error) {
    next(error);
  }
};

// PATCH /api/jobs/:id/status
const toggleJobStatus = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to change this job status.');
    }

    const newStatus = req.body.status || (job.status === 'open' ? 'closed' : 'open');
    if (!['open', 'closed'].includes(newStatus)) {
      return sendError(res, 400, 'Invalid job status.');
    }

    job.status = newStatus;
    await job.save();

    await logActivity({
      userId: req.user._id,
      action: 'JOB_STATUS_CHANGED',
      entityType: 'Job',
      entityId: job._id,
      details: `Changed job "${job.title}" status to ${newStatus}`,
    });

    return sendSuccess(res, 200, `Job marked as ${newStatus}.`, job);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/jobs/:id
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to delete this job.');
    }

    await SavedJob.deleteMany({ jobId: job._id });
    await Job.deleteOne({ _id: job._id });

    await logActivity({
      userId: req.user._id,
      action: 'JOB_DELETED',
      entityType: 'Job',
      entityId: job._id,
      details: `Deleted job "${job.title}"`,
    });

    return sendSuccess(res, 200, 'Job deleted successfully.');
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/saved/list
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ userId: req.user._id })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'name logo location industry' },
      })
      .sort({ createdAt: -1 })
      .lean();

    const validSaved = saved.filter((item) => item.jobId);
    return sendSuccess(res, 200, 'Saved jobs fetched.', validSaved);
  } catch (error) {
    next(error);
  }
};

// POST /api/jobs/:id/save
const toggleSaveJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return sendError(res, 404, 'Job not found.');
    }

    const existing = await SavedJob.findOne({ userId: req.user._id, jobId: job._id });
    if (existing) {
      await SavedJob.deleteOne({ _id: existing._id });
      return sendSuccess(res, 200, 'Job removed from wishlist.', { isSaved: false, jobId: job._id });
    }

    await SavedJob.create({ userId: req.user._id, jobId: job._id });
    return sendSuccess(res, 201, 'Job saved to wishlist.', { isSaved: true, jobId: job._id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getJobs,
  getMyJobs,
  getJobById,
  updateJob,
  toggleJobStatus,
  deleteJob,
  getSavedJobs,
  toggleSaveJob,
};
