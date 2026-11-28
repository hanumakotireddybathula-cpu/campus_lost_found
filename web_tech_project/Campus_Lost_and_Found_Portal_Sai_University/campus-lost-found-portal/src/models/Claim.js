const mongoose = require('mongoose');
const claimSchema = new mongoose.Schema({
  itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true, index: true },
  claimantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true, maxlength: 800 },
  status: { type: String, enum: ['Pending','Approved','Rejected'], default: 'Pending' }
}, { timestamps: true });
claimSchema.index({ itemId: 1, claimantId: 1 }, { unique: true });
module.exports = mongoose.model('Claim', claimSchema);
