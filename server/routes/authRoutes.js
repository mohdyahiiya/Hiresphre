const express = require('express');
const {
  register,
  login,
  reactivateAccount,
  getMe,
  updateMe,
  deactivateMe,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/reactivate', reactivateAccount);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.patch('/me/deactivate', protect, deactivateMe);

module.exports = router;
