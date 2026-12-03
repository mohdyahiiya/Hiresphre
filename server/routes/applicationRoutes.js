const express = require('express');
const {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus,
  updateRecruiterNotes,
  getRecruiterAnalytics,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/', protect, authorize('candidate'), uploadResume.single('resume'), applyToJob);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.get('/recruiter/analytics', protect, authorize('recruiter'), getRecruiterAnalytics);
router.get(
  '/job/:jobId',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('jobId'),
  getJobApplications
);
router.patch(
  '/:id/status',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('id'),
  updateApplicationStatus
);
router.patch(
  '/:id/notes',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('id'),
  updateRecruiterNotes
);

module.exports = router;
