const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, enum: ['Electronics','Bags','Documents','Clothing','Accessories','Books','Keys','Other'] },
  description: { type: String, required: true, trim: true, maxlength: 1200 },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  dateReported: { type: Date, required: true },
  type: { type: String, enum: ['lost','found'], required: true },
  status: { type: String, enum: ['Open','Claimed','Closed'], default: 'Open' },
  imageURL: { type: String, default: '' }
}, { timestamps: true });
itemSchema.index({ category: 1, location: 1, type: 1, dateReported: -1 });
itemSchema.index({ name: 'text', description: 'text' });
module.exports = mongoose.model('Item', itemSchema);
