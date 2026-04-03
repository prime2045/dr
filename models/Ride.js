const mongoose = require('mongoose');

const RideSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  mode: {
    type: String,
    enum: ['normal', 'quest', 'explore', 'challenge'],
    default: 'normal'
  },
  startAddress: { type: String, default: '' },
  endAddress: { type: String, default: '' },
  startPoint: {
    lat: Number,
    lng: Number
  },
  endPoint: {
    lat: Number,
    lng: Number
  },
  distance: { type: Number, default: 0 },
  price: { type: Number, default: 300 },
  xpGained: { type: Number, default: 0 },
  coinsGained: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'completed', 'cancelled'],
    default: 'pending'
  },
  isPerfect: { type: Boolean, default: false },
  bonusApplied: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
  completedAt: Date
});

module.exports = mongoose.model('Ride', RideSchema);