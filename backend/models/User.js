const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String, required: true, trim: true, unique: true },
  address: { type: String, default: '' },
  addressProof: { type: String, default: '' },
  profilePic: { type: String, default: '' },
  favourites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Item' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
