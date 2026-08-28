const mongoose = require('mongoose');

const creditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    balanceAfter: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      required: true
    },
    module: {
      type: String,
      default: 'Campus Assist'
    },
    relatedTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssistTask',
      default: null
    }
  },
  {
    timestamps: true
  }
);

creditLogSchema.index({ user: 1, createdAt: -1 });

const CreditLog = mongoose.model('CreditLog', creditLogSchema);

module.exports = CreditLog;
