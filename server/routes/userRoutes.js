const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  getContributionCredits
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

/**
 * User Routes Namespace: /api/users
 */
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.get('/credits', protect, getContributionCredits);

module.exports = router;
