const express = require('express');
const {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  cancelInterview,
} = require('../controllers/interviewController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/', protect, authorize('recruiter', 'admin'), scheduleInterview);
router.get('/my', protect, getMyInterviews);
router.put('/:id', protect, authorize('recruiter', 'admin'), validateObjectId('id'), updateInterview);
router.patch(
  '/:id/cancel',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('id'),
  cancelInterview
);

module.exports = router;
