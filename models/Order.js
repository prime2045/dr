const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  passengerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  passengerUsername: { type: String, required: true },
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  driverUsername: { type: String },
  startAddress: { type: String, required: true },
  endAddress: { type: String, required: true },
  startPoint: {
    lat: Number,
    lng: Number
  },
  endPoint: {
    lat: Number,
    lng: Number
  },
  price: { type: Number, default: 300 },
  distance: { type: Number, default: 5 },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'completed', 'cancelled'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now },
  acceptedAt: Date,
  completedAt: Date
});

module.exports = mongoose.model('Order', OrderSchema);