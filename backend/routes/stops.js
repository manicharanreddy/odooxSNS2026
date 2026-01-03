const express = require('express');
const { body, validationResult } = require('express-validator');
const { ObjectId } = require('mongoose').Types;
const router = express.Router();
const Stop = require('../models/Stop');
const Trip = require('../models/Trip');
const auth = require('../middleware/auth');

// @route   GET api/stops/trip/:tripId
// @desc    Get all stops for a trip
// @access  Private
router.get('/trip/:tripId', auth, async (req, res) => {
  try {
    // Validate the trip ID format
    if (!ObjectId.isValid(req.params.tripId)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }
    
    // First check if the trip belongs to the user
    const trip = await Trip.findOne({ _id: req.params.tripId, user: req.user.userId });

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    const stops = await Stop.find({ trip: req.params.tripId }).sort({ orderIndex: 1 });
    
    res.json(stops);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/stops
// @desc    Create a new stop
// @access  Private
router.post('/', [
  auth,
  body('tripId', 'Trip ID is required').not().isEmpty(),
  body('name', 'Stop name is required').not().isEmpty(),
  body('startDate', 'Start date is required').not().isEmpty(),
  body('endDate', 'End date is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { tripId, name, country, startDate, endDate, orderIndex } = req.body;

  try {
    // Validate the trip ID format
    if (!ObjectId.isValid(tripId)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }
    
    // Check if the trip belongs to the user
    const trip = await Trip.findOne({ _id: tripId, user: req.user.userId });

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found or access denied' });
    }

    const newStop = new Stop({
      trip: tripId,
      name,
      country,
      startDate,
      endDate,
      orderIndex: orderIndex || 0
    });

    await newStop.save();

    res.status(201).json(newStop);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/stops/:id
// @desc    Update a stop
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { name, country, startDate, endDate, orderIndex } = req.body;

  try {
    // Validate the stop ID format
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid stop ID' });
    }
    
    // Check if the stop belongs to a trip that belongs to the user
    const stop = await Stop.findOne({ _id: req.params.id }).populate('trip');

    if (!stop || stop.trip.user.toString() !== req.user.userId) {
      return res.status(404).json({ message: 'Stop not found or access denied' });
    }

    const updatedStop = await Stop.findByIdAndUpdate(
      req.params.id,
      { name, country, startDate, endDate, orderIndex },
      { new: true, runValidators: true }
    );

    res.json(updatedStop);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/stops/:id
// @desc    Delete a stop
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // Validate the stop ID format
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid stop ID' });
    }
    
    // Check if the stop belongs to a trip that belongs to the user
    const stop = await Stop.findOne({ _id: req.params.id }).populate('trip');

    if (!stop || stop.trip.user.toString() !== req.user.userId) {
      return res.status(404).json({ message: 'Stop not found or access denied' });
    }

    await Stop.findByIdAndDelete(req.params.id);

    res.json({ message: 'Stop deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;