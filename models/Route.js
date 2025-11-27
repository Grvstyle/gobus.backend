const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    originLat: { type: Number, required: false },
    originLng: { type: Number, required: false },
    destLat: { type: Number, required: false },
    destLng: { type: Number, required: false },
    distance: { type: Number, required: true }, // in km
    fare: { type: Number, required: true },
    duration: { type: String, required: true }, // e.g., "5h 30m"
    stops: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Route', routeSchema);
