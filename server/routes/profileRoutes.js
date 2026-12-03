const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  uploadMyResume,
  uploadMyPicture,
  parseMyResume,
  getCandidateProfileById,
} = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume, uploadImage } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/me', protect, authorize('candidate'), getMyProfile);
router.put('/me', protect, authorize('candidate'), updateMyProfile);
router.post('/resume', protect, authorize('candidate'), uploadResume.single('resume'), uploadMyResume);
router.post('/picture', protect, authorize('candidate'), uploadImage.single('picture'), uploadMyPicture);
router.post('/parse-resume', protect, authorize('candidate'), uploadResume.single('resume'), parseMyResume);

router.get(
  '/:userId',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('userId'),
  getCandidateProfileById
);

module.exports = router;
