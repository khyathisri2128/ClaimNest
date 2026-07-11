const express = require('express');
const router = express.Router();
const { createClaim, getClaims, updateClaimStatus, downloadDocument, submitKYC } = require('../controllers/claimController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const { upload } = require('../middlewares/uploadMiddleware');

// All claim routes require authentication
router.use(protect);

router.post('/', authorize('Customer'), upload, createClaim);
router.get('/', getClaims);
router.put('/:id', authorize('Agent'), updateClaimStatus);
router.put('/:id/kyc', authorize('Customer'), submitKYC);
router.get('/document/:fileId', downloadDocument);

module.exports = router;
