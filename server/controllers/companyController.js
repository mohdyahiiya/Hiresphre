const Company = require('../models/Company');
const Job = require('../models/Job');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logActivity = require('../utils/logActivity');
const createNotification = require('../utils/createNotification');

// POST /api/companies
const createCompany = async (req, res, next) => {
  try {
    const existing = await Company.findOne({ recruiterId: req.user._id });
    if (existing) {
      return sendError(res, 409, 'You have already registered a company profile.');
    }

    const { name, description, industry, location, website } = req.body;
    if (!name || !description || !industry || !location) {
      return sendError(res, 400, 'Name, description, industry, and location are required.');
    }

    const logo = req.file ? `/uploads/images/${req.file.filename}` : '';

    const company = await Company.create({
      name: name.trim(),
      description: description.trim(),
      industry: industry.trim(),
      location: location.trim(),
      website: website ? website.trim() : '',
      logo,
      recruiterId: req.user._id,
      verificationStatus: 'pending',
    });

    await logActivity({
      userId: req.user._id,
      action: 'COMPANY_CREATED',
      entityType: 'Company',
      entityId: company._id,
      details: `Registered company "${company.name}" (pending verification)`,
    });

    // Notify all active admins about new company registration
    const admins = await User.find({ role: 'admin', status: 'active' }).select('_id');
    for (const admin of admins) {
      await createNotification({
        req,
        userId: admin._id,
        message: `New company registration pending verification: ${company.name}`,
        type: 'COMPANY_VERIFICATION',
        relatedId: company._id,
      });
    }

    return sendSuccess(res, 201, 'Company registered and submitted for admin verification.', company);
  } catch (error) {
    next(error);
  }
};

// GET /api/companies/my
const getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    return sendSuccess(res, 200, 'Company profile fetched.', company);
  } catch (error) {
    next(error);
  }
};

// PUT /api/companies/:id
const updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return sendError(res, 404, 'Company not found.');
    }

    if (company.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return sendError(res, 403, 'Not authorized to update this company.');
    }

    const { name, description, industry, location, website } = req.body;
    if (name) company.name = name.trim();
    if (description) company.description = description.trim();
    if (industry) company.industry = industry.trim();
    if (location) company.location = location.trim();
    if (website !== undefined) company.website = website.trim();
    if (req.file) company.logo = `/uploads/images/${req.file.filename}`;

    await company.save();

    await logActivity({
      userId: req.user._id,
      action: 'COMPANY_UPDATED',
      entityType: 'Company',
      entityId: company._id,
      details: `Updated company "${company.name}"`,
    });

    return sendSuccess(res, 200, 'Company profile updated.', company);
  } catch (error) {
    next(error);
  }
};

// GET /api/companies
const getCompanies = async (_req, res, next) => {
  try {
    const companies = await Company.find({ verificationStatus: 'approved' })
      .select('name logo industry location website')
      .sort({ name: 1 });
    return sendSuccess(res, 200, 'Companies fetched.', companies);
  } catch (error) {
    next(error);
  }
};

// GET /api/companies/:id
const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).populate('recruiterId', 'name email');
    if (!company) {
      return sendError(res, 404, 'Company not found.');
    }

    const jobs = await Job.find({
      companyId: company._id,
      status: 'open',
      moderationStatus: 'approved',
    }).sort({ createdAt: -1 });

    return sendSuccess(res, 200, 'Company details fetched.', { company, jobs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCompany,
  getMyCompany,
  updateCompany,
  getCompanies,
  getCompanyById,
};
