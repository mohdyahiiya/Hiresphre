const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Company = require('../models/Company');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logActivity = require('../utils/logActivity');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
});

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'candidate', adminKey = '' } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 400, 'Name, email, and password are required.');
    }

    if (password.length < 6) {
      return sendError(res, 400, 'Password must be at least 6 characters long.');
    }

    const allowedRoles = ['candidate', 'recruiter', 'admin'];
    if (!allowedRoles.includes(role)) {
      return sendError(res, 400, 'Invalid user role selected.');
    }

    if (role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      const validKey = process.env.ADMIN_REGISTER_KEY && adminKey === process.env.ADMIN_REGISTER_KEY;
      if (adminCount > 0 && !validKey) {
        return sendError(res, 403, 'Valid Admin registration key is required.');
      }
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
    });

    if (role === 'candidate') {
      await CandidateProfile.create({ userId: user._id });
    }

    await logActivity({
      userId: user._id,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} registered as ${user.role}`,
    });

    const token = generateToken(user._id);
    return sendSuccess(res, 201, 'Registration successful.', {
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    if (user.status === 'suspended') {
      return sendError(res, 403, 'Your account has been suspended by an administrator.');
    }

    if (user.status === 'deactivated') {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_DEACTIVATED',
        message: 'Your account is deactivated. Would you like to reactivate it?',
      });
    }

    const token = generateToken(user._id);

    let extra = {};
    if (user.role === 'recruiter') {
      const company = await Company.findOne({ recruiterId: user._id });
      extra.company = company || null;
    }

    return sendSuccess(res, 200, 'Login successful.', {
      token,
      user: formatUserResponse(user),
      ...extra,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reactivate
const reactivateAccount = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user || !(await user.matchPassword(password))) {
      return sendError(res, 401, 'Invalid credentials.');
    }

    if (user.status === 'suspended') {
      return sendError(res, 403, 'Suspended accounts cannot be self-reactivated.');
    }

    user.status = 'active';
    await user.save();

    await logActivity({
      userId: user._id,
      action: 'ACCOUNT_REACTIVATED',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} reactivated their account`,
    });

    const token = generateToken(user._id);
    return sendSuccess(res, 200, 'Account reactivated successfully.', {
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    const data = { user: formatUserResponse(req.user) };

    if (req.user.role === 'recruiter') {
      data.company = await Company.findOne({ recruiterId: req.user._id });
    } else if (req.user.role === 'candidate') {
      data.profile = await CandidateProfile.findOne({ userId: req.user._id });
    }

    return sendSuccess(res, 200, 'Current user fetched.', data);
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/me
const updateMe = async (req, res, next) => {
  try {
    const { name, email, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');

    if (name) user.name = name.trim();
    if (email && email.toLowerCase().trim() !== user.email) {
      const exists = await User.findOne({ email: email.toLowerCase().trim() });
      if (exists) {
        return sendError(res, 409, 'Email is already in use.');
      }
      user.email = email.toLowerCase().trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return sendError(res, 400, 'Current password is required to set a new password.');
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return sendError(res, 400, 'Current password is incorrect.');
      }
      if (newPassword.length < 6) {
        return sendError(res, 400, 'New password must be at least 6 characters.');
      }
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
    }

    await user.save();

    await logActivity({
      userId: user._id,
      action: 'ACCOUNT_UPDATED',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} updated account details`,
    });

    return sendSuccess(res, 200, 'Account updated successfully.', {
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/auth/me/deactivate
const deactivateMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.status = 'deactivated';
    await user.save();

    await logActivity({
      userId: user._id,
      action: 'ACCOUNT_DEACTIVATED',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} deactivated their account`,
    });

    return sendSuccess(res, 200, 'Your account has been deactivated.');
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return sendError(res, 400, 'Please provide your email address.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return sendError(res, 404, 'No user found with that email address.');
    }

    const resetToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 mins
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

    return sendSuccess(res, 200, 'Password reset link generated.', {
      resetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
      resetUrl: process.env.NODE_ENV !== 'production' ? resetUrl : undefined,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password/:token
const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return sendError(res, 400, 'New password must be at least 6 characters.');
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return sendError(res, 400, 'Password reset token is invalid or has expired.');
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return sendSuccess(res, 200, 'Password has been reset successfully. Please log in.');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  reactivateAccount,
  getMe,
  updateMe,
  deactivateMe,
  forgotPassword,
  resetPassword,
};
