const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: String, default: '' },     // YYYY-MM-DD
    time: { type: String, default: '' },     // HH:MM
    location: { type: String, default: '' },
    notes: { type: String, default: '' },
    cost: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const AccommodationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, default: '' },
    checkIn: { type: String, default: '' },
    checkOut: { type: String, default: '' },
    cost: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const DestinationSchema = new mongoose.Schema(
  {
    city: { type: String, required: true, trim: true },
    country: { type: String, default: '' },
    arrival: { type: String, default: '' },
    departure: { type: String, default: '' },
    accommodations: [AccommodationSchema],
    activities: [ActivitySchema],
  },
  { timestamps: true }
);

const TripSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    coverEmoji: { type: String, default: '🌍' },
    destinations: [DestinationSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trip', TripSchema);
