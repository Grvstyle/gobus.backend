const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
// Database Connection
const { MongoMemoryServer } = require('mongodb-memory-server');



const seedData = require('./seed');

const connectDB = async () => {
  try {
    const mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${uri}`);
    await seedData();

    // Start Simulation
    startSimulation();
  } catch (err) {
    console.error('MongoDB Connection Error:', err);
  }
};

// Simulation Logic
const startSimulation = () => {
  const Bus = require('./models/Bus');

  // Helper function to parse time string to minutes since midnight
  const parseTimeToMinutes = (timeStr) => {
    const [time, period] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  console.log('Starting Time-Based Bus Simulation...');
  setInterval(async () => {
    try {
      const buses = await Bus.find({ status: 'Active' }).populate('route');
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      for (const bus of buses) {
        if (!bus.route) continue;

        const { originLat, originLng, destLat, destLng, distance } = bus.route;
        const depMinutes = parseTimeToMinutes(bus.departureTime);
        const arrMinutes = parseTimeToMinutes(bus.arrivalTime);

        // Handle overnight trips
        let tripDuration = arrMinutes - depMinutes;
        if (tripDuration < 0) tripDuration += 24 * 60;

        let elapsedMinutes = currentMinutes - depMinutes;
        if (elapsedMinutes < 0) elapsedMinutes += 24 * 60;

        // Check if bus should be in transit
        if (elapsedMinutes >= 0 && elapsedMinutes <= tripDuration) {
          // Bus is in active trip window
          const progress = elapsedMinutes / tripDuration;
          const newLat = originLat + (destLat - originLat) * progress;
          const newLng = originLng + (destLng - originLng) * progress;

          const distanceRemaining = Math.round(distance * (1 - progress));
          const minutesRemaining = Math.round(tripDuration - elapsedMinutes);
          const etaHours = Math.floor(minutesRemaining / 60);
          const etaMinutes = minutesRemaining % 60;
          const estimatedArrival = etaHours > 0
            ? `${etaHours}h ${etaMinutes}m`
            : `${etaMinutes}m`;

          await Bus.findByIdAndUpdate(bus._id, {
            lat: newLat,
            lng: newLng,
            currentLocation: `En route to ${bus.destination} - ${distanceRemaining}km remaining`,
            distanceRemaining,
            estimatedArrival
          });
        } else {
          // Bus is at origin (before departure or after arrival)
          await Bus.findByIdAndUpdate(bus._id, {
            lat: originLat,
            lng: originLng,
            currentLocation: bus.origin,
            distanceRemaining: 0,
            estimatedArrival: ''
          });
        }
      }
    } catch (err) {
      console.error('Simulation error:', err);
    }
  }, 5000); // Update every 5 seconds
};

connectDB();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/buses', require('./routes/busRoutes'));
app.use('/api/routes', require('./routes/routeRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

app.get('/', (req, res) => {
  res.send('GoBus API is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
