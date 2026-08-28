const mongoose = require('mongoose');

const assistTaskSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester is required']
    },
    helper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    title: {
      type: String,
      required: [true, 'Please provide a task title'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: ''
    },
    category: {
      type: String,
      required: [true, 'Please select a task category'],
      enum: [
        'Canteen',
        'Food',
        'Stationery',
        'Print/Xerox',
        'Parcel Pickup',
        'Campus Store',
        'Other'
      ],
      default: 'Other'
    },
    itemName: {
      type: String,
      required: [true, 'Please enter the item name or errand subject'],
      trim: true
    },
    itemCost: {
      type: Number,
      required: [true, 'Please specify the estimated item cost'],
      min: [0, 'Item cost cannot be negative'],
      default: 0
    },
    initialIncentive: {
      type: Number,
      required: [true, 'Please specify the initial helper incentive'],
      min: [0, 'Initial incentive cannot be negative'],
      default: 10
    },
    currentIncentive: {
      type: Number,
      required: true,
      min: [0, 'Current incentive cannot be negative'],
      default: 10
    },
    maxIncentive: {
      type: Number,
      required: [true, 'Please specify maximum incentive budget'],
      min: [0, 'Maximum incentive cannot be negative']
    },
    incentiveLocked: {
      type: Boolean,
      default: false
    },
    pickupLocation: {
      name: {
        type: String,
        required: [true, 'Pickup location name is required'],
        trim: true
      },
      landmark: {
        type: String,
        default: ''
      },
      coordinates: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true }
      }
    },
    deliveryLocation: {
      name: {
        type: String,
        required: [true, 'Delivery location name is required'],
        trim: true
      },
      landmark: {
        type: String,
        default: ''
      },
      roomNumber: {
        type: String,
        default: ''
      },
      coordinates: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true }
      }
    },
    instructions: {
      type: String,
      trim: true,
      default: ''
    },
    urgency: {
      type: String,
      enum: ['Standard', 'Urgent', 'Immediate (Within 30 mins)'],
      default: 'Standard'
    },
    deadline: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: [
        'OPEN',
        'MATCHING',
        'ACCEPTED',
        'PAYMENT_PENDING',
        'PAYMENT_CONFIRMED',
        'IN_PROGRESS',
        'PURCHASED',
        'DELIVERED',
        'COMPLETED',
        'CANCELLED',
        'EXPIRED',
        'DISPUTED'
      ],
      default: 'OPEN'
    },
    // Purchase proof uploaded by helper
    purchaseProof: {
      receiptUrl: { type: String, default: '' },
      referenceNote: { type: String, default: '' },
      actualAmountSpent: { type: Number, default: 0 },
      uploadedAt: { type: Date, default: null }
    },
    // Delivery proof / confirmation
    deliveryProof: {
      deliveredAt: { type: Date, default: null },
      confirmationNote: { type: String, default: '' }
    },
    cancellationReason: {
      type: String,
      default: ''
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    disputeDetails: {
      reason: { type: String, default: '' },
      raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      raisedAt: { type: Date, default: null },
      status: {
        type: String,
        enum: ['NONE', 'PENDING', 'RESOLVED', 'REJECTED'],
        default: 'NONE'
      }
    },
    creditCost: {
      type: Number,
      default: 10
    },
    creditReward: {
      type: Number,
      default: 15
    },
    rating: {
      score: { type: Number, min: 1, max: 5, default: null },
      feedback: { type: String, default: '' },
      ratedAt: { type: Date, default: null }
    },
    timeline: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String, default: '' },
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
      }
    ]
  },
  {
    timestamps: true
  }
);

// Indexes for high performance querying
assistTaskSchema.index({ status: 1, createdAt: -1 });
assistTaskSchema.index({ requester: 1, status: 1 });
assistTaskSchema.index({ helper: 1, status: 1 });
assistTaskSchema.index({ 'pickupLocation.coordinates.latitude': 1, 'pickupLocation.coordinates.longitude': 1 });

const AssistTask = mongoose.model('AssistTask', assistTaskSchema);

module.exports = AssistTask;
