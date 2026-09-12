const mongoose = require('mongoose');
const AssistTask = require('../../models/modules/AssistTask');
const AssistTransaction = require('../../models/modules/AssistTransaction');
const AssistNotification = require('../../models/modules/AssistNotification');
const CreditLog = require('../../models/modules/CreditLog');
const User = require('../../models/User');
const {
  CAMPUS_LOCATIONS,
  calculateDistanceInMeters,
  formatDistance,
  filterTasksByRadius
} = require('../../services/locationService');
const {
  processSandboxPayment,
  processSandboxRefund,
  validatePaymentAmount
} = require('../../services/paymentService');

// Contribution Credit Constants
const REQUEST_CREDIT_COST = 10;
const HELPER_CREDIT_REWARD = 15;

/**
 * Helper to create an in-app notification
 */
const createNotification = async ({ recipient, sender, task, type, title, message }) => {
  try {
    if (!recipient) return;
    await AssistNotification.create({
      recipient,
      sender,
      task: task ? (task._id || task) : null,
      type,
      title,
      message
    });
  } catch (err) {
    console.error('Failed to create notification:', err.message);
  }
};

/**
 * @desc    Get Campus Locations & Presets
 * @route   GET /api/assist/locations
 * @access  Private
 */
const getCampusLocations = async (req, res, next) => {
  try {
    res.json({
      success: true,
      locations: CAMPUS_LOCATIONS
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new Assistance Request
 * @route   POST /api/assist/requests
 * @access  Private
 */
const createAssistRequest = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      itemName,
      itemCost,
      initialIncentive,
      maxIncentive,
      pickupLocation,
      deliveryLocation,
      instructions,
      urgency,
      deadline
    } = req.body;

    // Input Validation
    if (!title || !itemName || itemCost === undefined || initialIncentive === undefined || maxIncentive === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (title, itemName, itemCost, initialIncentive, maxIncentive)'
      });
    }

    const numCost = Number(itemCost);
    const numInitial = Number(initialIncentive);
    const numMax = Number(maxIncentive);

    if (numCost < 0 || numInitial < 0 || numMax < 0) {
      return res.status(400).json({
        success: false,
        message: 'Amounts cannot be negative'
      });
    }

    if (numInitial > numMax) {
      return res.status(400).json({
        success: false,
        message: 'Initial incentive cannot exceed the maximum incentive budget'
      });
    }

    if (!pickupLocation || !pickupLocation.name || !pickupLocation.coordinates) {
      return res.status(400).json({
        success: false,
        message: 'Please specify a valid pickup location with coordinates'
      });
    }

    if (!deliveryLocation || !deliveryLocation.name || !deliveryLocation.coordinates) {
      return res.status(400).json({
        success: false,
        message: 'Please specify a valid delivery location with coordinates'
      });
    }

    // Check user contribution credits
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.contributionCredits < REQUEST_CREDIT_COST) {
      return res.status(400).json({
        success: false,
        message: `Insufficient Contribution Credits. You need ${REQUEST_CREDIT_COST} CC to request assistance (Current Balance: ${user.contributionCredits} CC). You can earn credits by helping other students with open errands!`
      });
    }

    // Deduct Contribution Credits
    user.contributionCredits -= REQUEST_CREDIT_COST;
    await user.save();

    // Create Credit Log
    await CreditLog.create({
      user: user._id,
      amount: -REQUEST_CREDIT_COST,
      balanceAfter: user.contributionCredits,
      reason: `Created errand request: "${title}"`,
      module: 'Campus Assist'
    });

    // Create Task
    const task = await AssistTask.create({
      requester: user._id,
      title,
      description,
      category: category || 'Other',
      itemName,
      itemCost: numCost,
      initialIncentive: numInitial,
      currentIncentive: numInitial,
      maxIncentive: numMax,
      pickupLocation,
      deliveryLocation,
      instructions,
      urgency: urgency || 'Standard',
      deadline: deadline ? new Date(deadline) : null,
      status: 'OPEN',
      creditCost: REQUEST_CREDIT_COST,
      creditReward: HELPER_CREDIT_REWARD,
      timeline: [
        {
          status: 'OPEN',
          note: `Assistance request created. Spent ${REQUEST_CREDIT_COST} Contribution Credits.`,
          actor: user._id
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Assistance request created successfully!',
      task,
      newCreditBalance: user.contributionCredits
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Nearby Open Assistance Tasks (Filtered by Radius / Proximity)
 * @route   GET /api/assist/nearby
 * @access  Private
 */
const getNearbyTasks = async (req, res, next) => {
  try {
    const {
      latitude = 12.9716,
      longitude = 77.5946,
      radius = 3000,
      category,
      urgency,
      sortBy = 'distance'
    } = req.query;

    const userLat = parseFloat(latitude);
    const userLng = parseFloat(longitude);
    const radiusMeters = parseFloat(radius);

    // Query open tasks not created by current user
    const query = {
      status: 'OPEN',
      requester: { $ne: req.user._id }
    };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (urgency && urgency !== 'All') {
      query.urgency = urgency;
    }

    const tasks = await AssistTask.find(query)
      .populate('requester', 'name department year role contributionCredits')
      .sort({ createdAt: -1 });

    // Apply distance calculations and radius filter
    let processedTasks = filterTasksByRadius(tasks, userLat, userLng, radiusMeters);

    // Custom sorting
    if (sortBy === 'incentive') {
      processedTasks.sort((a, b) => b.currentIncentive - a.currentIncentive);
    } else if (sortBy === 'newest') {
      processedTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      // Default: distance
      processedTasks.sort((a, b) => a.distanceInMeters - b.distanceInMeters);
    }

    res.json({
      success: true,
      count: processedTasks.length,
      tasks: processedTasks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get My Requests (As Requester)
 * @route   GET /api/assist/my-requests
 * @access  Private
 */
const getMyRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { requester: req.user._id };

    if (status && status !== 'ALL') {
      if (status === 'IN_PROGRESS') {
        query.status = { $in: ['IN_PROGRESS', 'PAYMENT_CONFIRMED'] };
      } else if (status === 'ACCEPTED') {
        query.status = { $in: ['ACCEPTED', 'PAYMENT_PENDING'] };
      } else {
        query.status = status;
      }
    }

    const requests = await AssistTask.find(query)
      .populate('helper', 'name department year role contributionCredits')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get My Assistance Tasks (As Helper)
 * @route   GET /api/assist/my-assistance
 * @access  Private
 */
const getMyAssistance = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { helper: req.user._id };

    if (status && status !== 'ALL') {
      if (status === 'IN_PROGRESS') {
        query.status = { $in: ['IN_PROGRESS', 'PAYMENT_CONFIRMED'] };
      } else if (status === 'ACCEPTED') {
        query.status = { $in: ['ACCEPTED', 'PAYMENT_PENDING'] };
      } else {
        query.status = status;
      }
    }

    const tasks = await AssistTask.find(query)
      .populate('requester', 'name department year role contributionCredits')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Task by ID
 * @route   GET /api/assist/task/:id
 * @access  Private
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await AssistTask.findById(req.params.id)
      .populate('requester', 'name department year email contributionCredits')
      .populate('helper', 'name department year email contributionCredits')
      .populate('timeline.actor', 'name');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Assistance task not found' });
    }

    // Check if there is an associated transaction
    const transaction = await AssistTransaction.findOne({ task: task._id });

    res.json({
      success: true,
      task,
      transaction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Increase Incentive (Dynamic Incentive Engine)
 * @route   PATCH /api/assist/task/:id/increase-incentive
 * @access  Private (Requester only)
 */
const increaseIncentive = async (req, res, next) => {
  try {
    const { incrementAmount, newIncentive } = req.body;
    const task = await AssistTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Authorization check
    if (task.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the task requester can increase the incentive' });
    }

    // State check
    if (task.status !== 'OPEN' || task.incentiveLocked) {
      return res.status(400).json({
        success: false,
        message: 'Incentive is locked because the task has already been accepted or is no longer open'
      });
    }

    let calculatedIncentive = task.currentIncentive;
    if (newIncentive !== undefined) {
      calculatedIncentive = Number(newIncentive);
    } else if (incrementAmount !== undefined) {
      calculatedIncentive += Number(incrementAmount);
    } else {
      calculatedIncentive += 10; // Default bump +₹10
    }

    if (calculatedIncentive <= task.currentIncentive) {
      return res.status(400).json({
        success: false,
        message: 'New incentive must be higher than current incentive'
      });
    }

    if (calculatedIncentive > task.maxIncentive) {
      return res.status(400).json({
        success: false,
        message: `Incentive cannot exceed your maximum budget of ₹${task.maxIncentive}`
      });
    }

    const previousIncentive = task.currentIncentive;
    task.currentIncentive = calculatedIncentive;
    task.timeline.push({
      status: 'OPEN',
      note: `Incentive bumped from ₹${previousIncentive} to ₹${calculatedIncentive} (+₹${calculatedIncentive - previousIncentive})`,
      actor: req.user._id
    });

    await task.save();

    res.json({
      success: true,
      message: `Incentive increased to ₹${calculatedIncentive}! Helpers will now see the higher reward.`,
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Accept Assistance Request (Concurrency-safe)
 * @route   POST /api/assist/task/:id/accept
 * @access  Private (Helper)
 */
const acceptTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    // Check helper is not requester
    const existingTask = await AssistTask.findById(taskId);
    if (!existingTask) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (existingTask.requester.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot accept your own assistance request!'
      });
    }

    // Atomic update to lock task & incentive, preventing race condition
    const updatedTask = await AssistTask.findOneAndUpdate(
      {
        _id: taskId,
        status: 'OPEN',
        helper: null
      },
      {
        $set: {
          helper: req.user._id,
          status: 'ACCEPTED',
          incentiveLocked: true
        },
        $push: {
          timeline: {
            status: 'ACCEPTED',
            note: `Accepted by helper (${req.user.name}). Helper incentive locked at ₹${existingTask.currentIncentive}.`,
            actor: req.user._id,
            timestamp: new Date()
          }
        }
      },
      { new: true }
    ).populate('requester', 'name department year email')
     .populate('helper', 'name department year email');

    if (!updatedTask) {
      return res.status(400).json({
        success: false,
        message: 'Unable to accept task. Another student may have accepted it just now or it is no longer open.'
      });
    }

    // Notify Requester
    await createNotification({
      recipient: updatedTask.requester._id,
      sender: req.user._id,
      task: updatedTask._id,
      type: 'REQUEST_ACCEPTED',
      title: 'Errand Accepted!',
      message: `${req.user.name} accepted your errand "${updatedTask.title}". Please proceed with online escrow payment to initiate the task.`
    });

    res.json({
      success: true,
      message: 'You have accepted the errand! The incentive is now locked.',
      task: updatedTask
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process Online Payment (Requester pays Item Cost + Incentive into Escrow)
 * @route   POST /api/assist/task/:id/pay
 * @access  Private (Requester)
 */
const processTaskPayment = async (req, res, next) => {
  try {
    const { paymentMethod = 'UPI', upiId, cardNumber, clientTotal } = req.body;
    const task = await AssistTask.findById(req.params.id)
      .populate('requester', 'name email')
      .populate('helper', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Authorization check: Only authenticated task requester can authorize payment
    const taskRequesterId = task.requester?._id ? task.requester._id.toString() : task.requester?.toString();
    if (!taskRequesterId || taskRequesterId !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the task requester can authorize payment' });
    }

    if (task.status !== 'ACCEPTED' && task.status !== 'PAYMENT_PENDING') {
      return res.status(400).json({
        success: false,
        message: `Cannot process payment in current task status: ${task.status}`
      });
    }

    if (!task.helper) {
      return res.status(400).json({
        success: false,
        message: 'No helper assigned to this task'
      });
    }

    // Guard against duplicate payments
    const existingTxn = await AssistTransaction.findOne({
      task: task._id,
      paymentStatus: { $in: ['HELD_IN_ESCROW', 'RELEASED_TO_HELPER'] }
    });
    if (existingTxn) {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been processed and secured in Escrow for this task.'
      });
    }

    const expectedTotal = Number(task.itemCost) + Number(task.currentIncentive);
    if (clientTotal !== undefined && Number(clientTotal) !== expectedTotal) {
      return res.status(400).json({
        success: false,
        message: `Payment amount mismatch. Expected ₹${expectedTotal} (Item: ₹${task.itemCost} + Incentive: ₹${task.currentIncentive})`
      });
    }

    // Process sandbox payment
    const paymentResult = await processSandboxPayment({
      task: task._id,
      requester: task.requester._id,
      helper: task.helper._id,
      itemCost: task.itemCost,
      incentive: task.currentIncentive,
      paymentMethod,
      upiId,
      cardNumber
    });

    if (!paymentResult.success) {
      task.status = 'PAYMENT_PENDING';
      task.timeline.push({
        status: 'PAYMENT_PENDING',
        note: `Payment attempt failed: ${paymentResult.error}`,
        actor: req.user._id
      });
      await task.save();

      return res.status(400).json({
        success: false,
        message: paymentResult.error || 'Payment failed'
      });
    }

    // Create transaction record
    const transaction = await AssistTransaction.create({
      task: task._id,
      transactionId: paymentResult.transactionId,
      requester: task.requester._id,
      helper: task.helper._id,
      itemCost: task.itemCost,
      incentive: task.currentIncentive,
      totalAmount: paymentResult.totalAmount,
      paymentGateway: paymentResult.paymentGateway,
      paymentMethod,
      paymentReference: paymentResult.paymentReference,
      paymentStatus: 'HELD_IN_ESCROW',
      refundStatus: 'NONE'
    });

    // Update Task Status directly to IN_PROGRESS
    task.status = 'IN_PROGRESS';
    task.timeline.push({
      status: 'IN_PROGRESS',
      note: `Online payment of ₹${paymentResult.totalAmount} verified & secured in Escrow. Errand is now in progress.`,
      actor: req.user._id
    });
    await task.save();

    // Notify Helper
    await createNotification({
      recipient: task.helper._id,
      sender: req.user._id,
      task: task._id,
      type: 'PAYMENT_CONFIRMED',
      title: 'Payment Secured in Escrow!',
      message: `${task.requester.name} has paid ₹${paymentResult.totalAmount} (held in escrow). Errand is now in progress. You can now proceed to purchase and deliver the item.`
    });

    res.json({
      success: true,
      message: 'Payment authorized and secured in Escrow! Errand is now in progress.',
      transaction,
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update Task Progress by Helper (IN_PROGRESS, PURCHASED, DELIVERED)
 * @route   PATCH /api/assist/task/:id/progress
 * @access  Private (Helper)
 */
const updateTaskProgress = async (req, res, next) => {
  try {
    const { status, receiptUrl, referenceNote, actualAmountSpent, confirmationNote } = req.body;
    const task = await AssistTask.findById(req.params.id)
      .populate('requester', 'name email')
      .populate('helper', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Authorization check
    if (task.helper?._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the assigned helper can update errand progress' });
    }

    const validTransitions = {
      PAYMENT_CONFIRMED: ['IN_PROGRESS', 'PURCHASED', 'DELIVERED'],
      ACCEPTED: ['IN_PROGRESS'], // In case offline flow or fallback
      IN_PROGRESS: ['PURCHASED', 'DELIVERED'],
      PURCHASED: ['DELIVERED']
    };

    const allowedNext = validTransitions[task.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid state transition from ${task.status} to ${status}`
      });
    }

    task.status = status;

    if (status === 'PURCHASED') {
      task.purchaseProof = {
        receiptUrl: receiptUrl || task.purchaseProof?.receiptUrl || '',
        referenceNote: referenceNote || 'Item purchased from store/canteen',
        actualAmountSpent: actualAmountSpent !== undefined ? Number(actualAmountSpent) : task.itemCost,
        uploadedAt: new Date()
      };
      task.timeline.push({
        status: 'PURCHASED',
        note: `Item purchased by helper. Proof: ${referenceNote || 'Receipt attached'}.`,
        actor: req.user._id
      });

      await createNotification({
        recipient: task.requester._id,
        sender: req.user._id,
        task: task._id,
        type: 'TASK_PURCHASED',
        title: 'Item Purchased!',
        message: `${task.helper.name} has purchased "${task.itemName}" and is heading to delivery location.`
      });
    } else if (status === 'DELIVERED') {
      task.deliveryProof = {
        deliveredAt: new Date(),
        confirmationNote: confirmationNote || 'Delivered to designated location'
      };
      task.timeline.push({
        status: 'DELIVERED',
        note: `Helper delivered the item to ${task.deliveryLocation.name}. Awaiting requester confirmation.`,
        actor: req.user._id
      });

      await createNotification({
        recipient: task.requester._id,
        sender: req.user._id,
        task: task._id,
        type: 'TASK_DELIVERED',
        title: 'Item Delivered!',
        message: `${task.helper.name} has delivered "${task.itemName}". Please confirm receipt to complete the transaction.`
      });
    } else if (status === 'IN_PROGRESS') {
      task.timeline.push({
        status: 'IN_PROGRESS',
        note: `Helper has started the errand.`,
        actor: req.user._id
      });
    }

    await task.save();

    res.json({
      success: true,
      message: `Errand status updated to ${status}`,
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Confirm Completion & Release Escrow (Requester confirms delivery)
 * @route   POST /api/assist/task/:id/confirm-completion
 * @access  Private (Requester)
 */
const confirmCompletion = async (req, res, next) => {
  try {
    const task = await AssistTask.findById(req.params.id)
      .populate('requester', 'name email contributionCredits')
      .populate('helper', 'name email contributionCredits');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Authorization check
    if (task.requester._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the task requester can confirm completion' });
    }

    if (task.status !== 'DELIVERED' && task.status !== 'PURCHASED') {
      return res.status(400).json({
        success: false,
        message: 'Cannot confirm completion before helper marks the item as delivered/purchased'
      });
    }

    // Update Task
    task.status = 'COMPLETED';
    task.timeline.push({
      status: 'COMPLETED',
      note: `Delivery confirmed by requester. Escrow payment released to helper. Awarded +${HELPER_CREDIT_REWARD} Contribution Credits to helper.`,
      actor: req.user._id
    });
    await task.save();

    // Release Escrow in Transaction
    const transaction = await AssistTransaction.findOne({ task: task._id });
    if (transaction) {
      transaction.paymentStatus = 'RELEASED_TO_HELPER';
      transaction.escrowReleasedAt = new Date();
      await transaction.save();
    }

    // Reward Helper with Contribution Credits (+15 CC)
    if (task.helper) {
      const helperUser = await User.findById(task.helper._id);
      if (helperUser) {
        helperUser.contributionCredits += HELPER_CREDIT_REWARD;
        await helperUser.save();

        await CreditLog.create({
          user: helperUser._id,
          amount: HELPER_CREDIT_REWARD,
          balanceAfter: helperUser.contributionCredits,
          reason: `Earned for successfully fulfilling errand: "${task.title}"`,
          module: 'Campus Assist',
          relatedTask: task._id
        });
      }
    }

    // Send notifications
    await createNotification({
      recipient: task.helper._id,
      sender: req.user._id,
      task: task._id,
      type: 'TASK_COMPLETED',
      title: 'Errand Completed & Payment Released!',
      message: `Requester confirmed delivery! ₹${task.itemCost + task.currentIncentive} released to you + earned ${HELPER_CREDIT_REWARD} Contribution Credits.`
    });

    res.json({
      success: true,
      message: 'Delivery confirmed and errand successfully completed! Escrow released to helper.',
      task,
      transaction
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit Helper Rating & Review
 * @route   POST /api/assist/task/:id/rate
 * @access  Private (Requester)
 */
const submitTaskRating = async (req, res, next) => {
  try {
    const { score, feedback } = req.body;
    const numScore = Number(score);

    if (!numScore || numScore < 1 || numScore > 5) {
      return res.status(400).json({ success: false, message: 'Please provide a valid rating score between 1 and 5' });
    }

    const task = await AssistTask.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the requester can rate this task' });
    }

    if (task.status !== 'COMPLETED') {
      return res.status(400).json({ success: false, message: 'Can only rate a completed task' });
    }

    task.rating = {
      score: numScore,
      feedback: feedback || '',
      ratedAt: new Date()
    };
    await task.save();

    // Notify Helper
    if (task.helper) {
      await createNotification({
        recipient: task.helper,
        sender: req.user._id,
        task: task._id,
        type: 'RATING_RECEIVED',
        title: `Received ⭐ ${numScore}-Star Rating!`,
        message: `${req.user.name} rated your errand fulfillment: "${feedback || 'Great assistance!'}"`
      });
    }

    res.json({
      success: true,
      message: 'Rating submitted successfully!',
      rating: task.rating
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel Assistance Task
 * @route   POST /api/assist/task/:id/cancel
 * @access  Private
 */
const cancelTask = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const task = await AssistTask.findById(req.params.id)
      .populate('requester', 'name email contributionCredits')
      .populate('helper', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const isRequester = task.requester._id.toString() === req.user._id.toString();
    const isHelper = task.helper && task.helper._id.toString() === req.user._id.toString();

    if (!isRequester && !isHelper) {
      return res.status(403).json({ success: false, message: 'You are not authorized to cancel this task' });
    }

    if (task.status === 'COMPLETED' || task.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: `Task is already ${task.status}`
      });
    }

    // Cancellation policy handling
    let creditRefunded = false;
    let paymentRefunded = false;

    // If requester cancels
    if (isRequester) {
      if (task.status === 'PURCHASED' || task.status === 'DELIVERED') {
        return res.status(400).json({
          success: false,
          message: 'Item has already been purchased. Please use Dispute resolution instead of direct cancellation.'
        });
      }

      // Refund Contribution Credits if cancelled before fulfillment
      const requesterUser = await User.findById(task.requester._id);
      if (requesterUser) {
        requesterUser.contributionCredits += REQUEST_CREDIT_COST;
        await requesterUser.save();
        creditRefunded = true;

        await CreditLog.create({
          user: requesterUser._id,
          amount: REQUEST_CREDIT_COST,
          balanceAfter: requesterUser.contributionCredits,
          reason: `Refunded credits for cancelled errand: "${task.title}"`,
          module: 'Campus Assist',
          relatedTask: task._id
        });
      }

      // Check if payment was made in escrow
      const transaction = await AssistTransaction.findOne({ task: task._id });
      if (transaction && transaction.paymentStatus === 'HELD_IN_ESCROW') {
        const refundResult = await processSandboxRefund(transaction);
        if (refundResult.success) {
          transaction.paymentStatus = 'REFUNDED';
          transaction.refundStatus = 'REFUNDED';
          transaction.refundAmount = transaction.totalAmount;
          await transaction.save();
          paymentRefunded = true;
        }
      }

      task.status = 'CANCELLED';
      task.cancellationReason = reason || 'Cancelled by requester';
      task.cancelledBy = req.user._id;
      task.timeline.push({
        status: 'CANCELLED',
        note: `Cancelled by requester. Reason: ${reason || 'N/A'}. Credits refunded: ${creditRefunded ? '+10 CC' : 'No'}. Payment refunded: ${paymentRefunded ? 'Yes' : 'No'}.`,
        actor: req.user._id
      });
      await task.save();

      if (task.helper) {
        await createNotification({
          recipient: task.helper._id,
          sender: req.user._id,
          task: task._id,
          type: 'TASK_CANCELLED',
          title: 'Errand Cancelled by Requester',
          message: `${task.requester.name} has cancelled errand "${task.title}".`
        });
      }
    } else if (isHelper) {
      // Helper withdraws -> Reset to OPEN for another student to accept
      if (task.status === 'PURCHASED' || task.status === 'DELIVERED') {
        return res.status(400).json({
          success: false,
          message: 'You have already marked this item as purchased. Please deliver or contact requester.'
        });
      }

      const prevHelperId = task.helper._id;
      task.helper = null;
      task.status = 'OPEN';
      task.incentiveLocked = false;
      task.timeline.push({
        status: 'OPEN',
        note: `Helper withdrew from errand. Task reopened for other campus peers. Reason: ${reason || 'Helper unavailable'}.`,
        actor: req.user._id
      });
      await task.save();

      await createNotification({
        recipient: task.requester._id,
        sender: req.user._id,
        task: task._id,
        type: 'TASK_CANCELLED',
        title: 'Helper Withdrew — Errand Reopened',
        message: `${req.user.name} was unable to fulfill your errand. Your request has been reopened for other students.`
      });

      return res.json({
        success: true,
        message: 'You have withdrawn from this errand. The request has been reopened for other students.',
        task
      });
    }

    res.json({
      success: true,
      message: 'Task cancelled successfully.',
      creditRefunded,
      paymentRefunded,
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Raise Dispute for Task
 * @route   POST /api/assist/task/:id/dispute
 * @access  Private
 */
const raiseDispute = async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, message: 'Please provide a reason for the dispute' });
    }

    const task = await AssistTask.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    task.status = 'DISPUTED';
    task.disputeDetails = {
      reason,
      raisedBy: req.user._id,
      raisedAt: new Date(),
      status: 'PENDING'
    };
    task.timeline.push({
      status: 'DISPUTED',
      note: `Dispute raised by ${req.user.name}. Reason: ${reason}`,
      actor: req.user._id
    });
    await task.save();

    const otherParty = task.requester.toString() === req.user._id.toString() ? task.helper : task.requester;
    if (otherParty) {
      await createNotification({
        recipient: otherParty,
        sender: req.user._id,
        task: task._id,
        type: 'DISPUTE_RAISED',
        title: 'Dispute Raised on Errand',
        message: `${req.user.name} raised a dispute for "${task.title}": ${reason}`
      });
    }

    res.json({
      success: true,
      message: 'Dispute submitted. Errand status moved to DISPUTED for review.',
      task
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Transaction History for Campus Assist
 * @route   GET /api/assist/transactions
 * @access  Private
 */
const getTransactions = async (req, res, next) => {
  try {
    const transactions = await AssistTransaction.find({
      $or: [{ requester: req.user._id }, { helper: req.user._id }]
    })
      .populate('task', 'title itemName category status')
      .populate('requester', 'name email department')
      .populate('helper', 'name email department')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      transactions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Notifications for Campus Assist
 * @route   GET /api/assist/notifications
 * @access  Private
 */
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await AssistNotification.find({ recipient: req.user._id })
      .populate('sender', 'name')
      .populate('task', 'title status')
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await AssistNotification.countDocuments({
      recipient: req.user._id,
      isRead: false
    });

    res.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark notifications as read
 * @route   PATCH /api/assist/notifications/read
 * @access  Private
 */
const markNotificationsRead = async (req, res, next) => {
  try {
    const { notificationId } = req.body;

    if (notificationId) {
      await AssistNotification.findOneAndUpdate(
        { _id: notificationId, recipient: req.user._id },
        { isRead: true }
      );
    } else {
      await AssistNotification.updateMany(
        { recipient: req.user._id, isRead: false },
        { isRead: true }
      );
    }

    res.json({
      success: true,
      message: 'Notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Credit Activity Log for Campus Assist
 * @route   GET /api/assist/credits/logs
 * @access  Private
 */
const getCreditLogs = async (req, res, next) => {
  try {
    const logs = await CreditLog.find({ user: req.user._id })
      .populate('relatedTask', 'title itemName')
      .sort({ createdAt: -1 })
      .limit(50);

    const user = await User.findById(req.user._id).select('contributionCredits');

    res.json({
      success: true,
      currentBalance: user?.contributionCredits ?? 100,
      logs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
