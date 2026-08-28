const mongoose = require('mongoose');

const assistNotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssistTask',
      default: null
    },
    type: {
      type: String,
      enum: [
        'NEW_NEARBY_REQUEST',
        'REQUEST_ACCEPTED',
        'INCENTIVE_INCREASED',
        'PAYMENT_CONFIRMED',
        'TASK_PURCHASED',
        'TASK_DELIVERED',
        'TASK_COMPLETED',
        'TASK_CANCELLED',
        'DISPUTE_RAISED',
        'RATING_RECEIVED',
        'CREDIT_REWARD'
      ],
      required: true
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

assistNotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

const AssistNotification = mongoose.model('AssistNotification', assistNotificationSchema);

module.exports = AssistNotification;
