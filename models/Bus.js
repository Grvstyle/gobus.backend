const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
    busNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    type: { type: String, enum: ['AC', 'Non-AC'], required: true },
    capacity: { type: Number, required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    status: { type: String, enum: ['Active', 'Maintenance'], default: 'Active' },
    currentLocation: { type: String, default: 'Depot' },
    seatType: { type: String, enum: ['Seater', 'Sleeper'], default: 'Seater' },
    distanceRemaining: { type: Number, default: 0 }, // Distance remaining in km
    estimatedArrival: { type: String, default: '' }, // ETA string
    nextStop: { type: String, default: 'Start' },
    lat: { type: Number, default: 18.5204 }, // Default to Pune
    lng: { type: Number, default: 73.8567 },
    departureTime: { type: String, default: '10:00 AM' },
    arrivalTime: { type: String, default: '06:00 PM' }
}, { timestamps: true });

module.exports = mongoose.model('Bus', busSchema);
