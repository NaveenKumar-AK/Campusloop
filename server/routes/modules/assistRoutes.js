const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/authMiddleware');

/**
 * Module 1: Campus Assist API Namespace: /api/assist
 * Maintained by Developer 1
 */

// Foundation health / placeholder route
router.get('/status', protect, (req, res) => {
  res.json({
    success: true,
    module: 'Campus Assist',
    developer: 'Developer 1',
    status: 'Foundation Ready',
    message: 'Campus Assist module namespace is online and protected. Developer 1 can register task endpoints here.',
    user: {
      id: req.user._id,
      name: req.user.name,
      credits: req.user.contributionCredits
    }
  });
});

module.exports = router;
