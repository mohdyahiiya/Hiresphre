const express = require('express');
const {
  createJob,
  getJobs,
  getMyJobs,
  getJobById,
  updateJob,
  toggleJobStatus,
  deleteJob,
  getSavedJobs,
  toggleSaveJob,
} = require('../controllers/jobController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getJobs);
router.get('/my', protect, authorize('recruiter'), getMyJobs);
router.get('/saved/list', protect, authorize('candidate'), getSavedJobs);
router.post('/', protect, authorize('recruiter'), createJob);

router.get('/:id', optionalAuth, validateObjectId('id'), getJobById);
router.put('/:id', protect, authorize('recruiter', 'admin'), validateObjectId('id'), updateJob);
router.patch(
  '/:id/status',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('id'),
  toggleJobStatus
);
router.delete('/:id', protect, authorize('recruiter', 'admin'), validateObjectId('id'), deleteJob);
router.post('/:id/save', protect, authorize('candidate'), validateObjectId('id'), toggleSaveJob);

module.exports = router;
