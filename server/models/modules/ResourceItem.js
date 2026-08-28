const mongoose = require('mongoose');

const resourceItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: ['Books', 'Lab Tools', 'Calculators', 'Chargers', 'Other'], required: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    creditCost: { type: Number, required: true, min: 1, max: 100 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: ['available', 'borrowed'], default: 'available' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ResourceItem', resourceItemSchema);