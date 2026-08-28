const mongoose = require('mongoose');

const assistTransactionSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssistTask',
      required: [true, 'Task reference is required']
    },
    transactionId: {
      type: String,
      required: true,
      unique: true
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester reference is required']
    },
    helper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Helper reference is required']
    },
    itemCost: {
      type: Number,
      required: true,
      min: 0
    },
    incentive: {
      type: Number,
      required: true,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    paymentGateway: {
      type: String,
      default: 'CampusLoop Pay Sandbox (UPI/Card)'
    },
    paymentMethod: {
      type: String,
      default: 'UPI'
    },
    paymentReference: {
      type: String,
      default: ''
    },
    paymentStatus: {
      type: String,
      enum: [
        'INITIATED',
        'HELD_IN_ESCROW',
        'RELEASED_TO_HELPER',
        'REFUNDED',
        'FAILED'
      ],
      default: 'INITIATED'
    },
    refundStatus: {
      type: String,
      enum: ['NONE', 'REFUND_INITIATED', 'REFUNDED'],
      default: 'NONE'
    },
    refundAmount: {
      type: Number,
      default: 0
    },
    escrowReleasedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

assistTransactionSchema.index({ requester: 1, createdAt: -1 });
assistTransactionSchema.index({ helper: 1, createdAt: -1 });
assistTransactionSchema.index({ task: 1 });

const AssistTransaction = mongoose.model('AssistTransaction', assistTransactionSchema);

module.exports = AssistTransaction;
