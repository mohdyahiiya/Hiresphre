const express = require('express');
const {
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getPlatformAnalytics);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', validateObjectId('id'), updateUserStatus);
router.get('/companies', getAllCompanies);
router.patch('/companies/:id/verify', validateObjectId('id'), verifyCompany);
router.get('/jobs', getAllJobsAdmin);
router.patch('/jobs/:id/moderate', validateObjectId('id'), moderateJob);
router.get('/reports', getAllReports);
router.patch('/reports/:id', validateObjectId('id'), resolveReport);
router.get('/logs', getActivityLogs);

module.exports = router;
