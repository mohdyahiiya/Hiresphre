const express = require('express');
const {
  createCompany,
  getMyCompany,
  updateCompany,
  getCompanies,
  getCompanyById,
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCompanies);
router.get('/my', protect, authorize('recruiter'), getMyCompany);
router.post('/', protect, authorize('recruiter'), uploadImage.single('logo'), createCompany);
router.get('/:id', validateObjectId('id'), getCompanyById);
router.put(
  '/:id',
  protect,
  authorize('recruiter', 'admin'),
  validateObjectId('id'),
  uploadImage.single('logo'),
  updateCompany
);

module.exports = router;
