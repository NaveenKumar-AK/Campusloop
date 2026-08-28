const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/authMiddleware');
const {
  getCampusLocations,
  createAssistRequest,
  getNearbyTasks,
  getMyRequests,
  getMyAssistance,
  getTaskById,
  increaseIncentive,
  acceptTask,
  processTaskPayment,
  updateTaskProgress,
  confirmCompletion,
  submitTaskRating,
  cancelTask,
  raiseDispute,
  getTransactions,
  getNotifications,
  markNotificationsRead,
  getCreditLogs
} = require('../../controllers/modules/assistController');

/**
 * Module 1: Campus Assist API Namespace: /api/assist
 * Maintained by Developer 1 (Campus Assist)
 */

// Health / Foundation Status
router.get('/status', protect, (req, res) => {
  res.json({
    success: true,
    module: 'Campus Assist',
    developer: 'Developer 1',
    status: 'Operational & Full Feature Ready',
    message: 'Campus Assist module API is online and fully connected with live database & escrow models.',
    user: {
      id: req.user._id,
      name: req.user.name,
      credits: req.user.contributionCredits
    }
  });
});

// Campus Locations & Presets
router.get('/locations', protect, getCampusLocations);

// Core Errand Requests
router.post('/requests', protect, createAssistRequest);
router.get('/nearby', protect, getNearbyTasks);
router.get('/my-requests', protect, getMyRequests);
router.get('/my-assistance', protect, getMyAssistance);
router.get('/task/:id', protect, getTaskById);

// Dynamic Incentive & Acceptance
router.patch('/task/:id/increase-incentive', protect, increaseIncentive);
router.post('/task/:id/accept', protect, acceptTask);

// Online Payment & Escrow
router.post('/task/:id/pay', protect, processTaskPayment);

// Helper Progress & Lifecycle
router.patch('/task/:id/progress', protect, updateTaskProgress);
router.post('/task/:id/confirm-completion', protect, confirmCompletion);
router.post('/task/:id/rate', protect, submitTaskRating);

// Cancellation & Dispute
router.post('/task/:id/cancel', protect, cancelTask);
router.post('/task/:id/dispute', protect, raiseDispute);

// Transactions, Notifications & Credits
router.get('/transactions', protect, getTransactions);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/read', protect, markNotificationsRead);
router.get('/credits/logs', protect, getCreditLogs);

module.exports = router;
