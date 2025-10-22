const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true },
  images: [{ type: String }],
  category: { type: String, default: 'General' },
  location: { type: String, default: '' },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sold: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

ItemSchema.index({ title: 'text', description: 'text' });
module.exports = mongoose.model('Item', ItemSchema);
