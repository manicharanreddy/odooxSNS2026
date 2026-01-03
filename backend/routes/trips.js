const express = require('express');
const { body, validationResult } = require('express-validator');
const { ObjectId } = require('mongoose').Types;
const router = express.Router();
const Trip = require('../models/Trip');
const auth = require('../middleware/auth');

// @route   GET api/trips
// @desc    Get all trips for a user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user.userId }).sort({ createdAt: -1 });
    
    res.json(trips);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/trips/:id
// @desc    Get a trip by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    // Validate the ID format
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }
    
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user.userId });
    
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    
    res.json(trip);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/trips
// @desc    Create a new trip
// @access  Private
router.post('/', [
  auth,
  body('name', 'Trip name is required').not().isEmpty(),
  body('startDate', 'Start date is required').not().isEmpty(),
  body('endDate', 'End date is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, startDate, endDate, totalBudget, description } = req.body;

  try {
    const newTrip = new Trip({
      user: req.user.userId,
      name,
      startDate,
      endDate,
      totalBudget,
      description
    });

    await newTrip.save();

    res.status(201).json(newTrip);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/trips/:id
// @desc    Update a trip
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { name, startDate, endDate, totalBudget, description } = req.body;

  try {
    // Validate the ID format
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }
    
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user.userId });

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      req.params.id,
      { name, startDate, endDate, totalBudget, description },
      { new: true, runValidators: true }
    );

    res.json(updatedTrip);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/trips/:id
// @desc    Delete a trip
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // Validate the ID format
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid trip ID' });
    }
    
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user.userId });

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    await Trip.findByIdAndDelete(req.params.id);

    res.json({ message: 'Trip deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;