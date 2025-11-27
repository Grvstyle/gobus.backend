const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');

// Get all buses
router.get('/', async (req, res) => {
  try {
    const buses = await Bus.find();
    res.json(buses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add a bus
router.post('/', async (req, res) => {
  try {
    const bus = new Bus(req.body);
    await bus.save();
    res.status(201).json(bus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update bus (Admin or GPS Hardware)
router.put('/:id', async (req, res) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(bus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GPS Hardware Endpoint (Simplified for simulation)
router.post('/:id/gps', async (req, res) => {
  try {
    const { lat, lng, speed } = req.body;
    // In a real app, we might log speed or history. Here we just update current location.
    const bus = await Bus.findByIdAndUpdate(req.params.id, {
      lat,
      lng,
      currentLocation: `GPS Update (${lat.toFixed(4)}, ${lng.toFixed(4)})`
    }, { new: true });
    res.json({ success: true, bus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a bus
router.delete('/:id', async (req, res) => {
  try {
    await Bus.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bus deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
