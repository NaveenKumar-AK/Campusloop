const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/authMiddleware');
const { listResources, createResource, borrowResource, returnResource } = require('../../controllers/resourceController');

/**
 * Module 2: Resource Sharing API Namespace: /api/resources
 * Maintained by Developer 2
 */

// Foundation health / placeholder route
router.get('/status', protect, (req, res) => {
  res.json({
    success: true,
    module: 'Resource Sharing',
    developer: 'Developer 2',
    status: 'Foundation Ready',
    message: 'Resource Sharing module namespace is online and protected. Developer 2 can register resource endpoints here.',
    user: {
      id: req.user._id,
      name: req.user.name,
      credits: req.user.contributionCredits
    }
  });
});

router.get('/', protect, listResources);
router.post('/', protect, createResource);
router.post('/:id/borrow', protect, borrowResource);
router.post('/:id/return', protect, returnResource);

module.exports = router;
