const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const Activity = require('../models/Activity');
const Stop = require('../models/Stop');
const auth = require('../middleware/auth');

// @route   GET api/activities/stop/:stopId
// @desc    Get all activities for a stop
// @access  Private
router.get('/stop/:stopId', auth, async (req, res) => {
  try {
    // Check if the stop belongs to a trip that belongs to the user
    const stop = await Stop.findOne({ _id: req.params.stopId }).populate('trip');

    if (!stop || stop.trip.user.toString() !== req.user.userId) {
      return res.status(404).json({ message: 'Stop not found or access denied' });
    }

    const activities = await Activity.find({ stop: req.params.stopId }).sort({ startDatetime: 1 });
    
    res.json(activities);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/activities
// @desc    Create a new activity
// @access  Private
router.post('/', [
  auth,
  body('stopId', 'Stop ID is required').not().isEmpty(),
  body('name', 'Activity name is required').not().isEmpty(),
  body('category', 'Activity category is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { stopId, name, category, description, cost, startDatetime, endDatetime, notes } = req.body;

  try {
    // Check if the stop belongs to a trip that belongs to the user
    const stop = await Stop.findOne({ _id: stopId }).populate('trip');

    if (!stop || stop.trip.user.toString() !== req.user.userId) {
      return res.status(404).json({ message: 'Stop not found or access denied' });
    }

    const newActivity = new Activity({
      stop: stopId,
      name,
      category,
      description,
      cost,
      startDatetime,
      endDatetime,
      notes
    });

    await newActivity.save();

    res.status(201).json(newActivity);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/activities/:id
// @desc    Update an activity
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { name, category, description, cost, startDatetime, endDatetime, notes } = req.body;

  try {
    // Check if the activity belongs to a stop that belongs to a trip that belongs to the user
    const activity = await Activity.findOne({ _id: req.params.id }).populate({
      path: 'stop',
      populate: {
        path: 'trip'
      }
    });

    if (!activity || activity.stop.trip.user.toString() !== req.user.userId) {
      return res.status(404).json({ message: 'Activity not found or access denied' });
    }

    const updatedActivity = await Activity.findByIdAndUpdate(
      req.params.id,
      { name, category, description, cost, startDatetime, endDatetime, notes },
      { new: true, runValidators: true }
    );

    res.json(updatedActivity);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/activities/:id
// @desc    Delete an activity
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if the activity belongs to a stop that belongs to a trip that belongs to the user
    const activity = await Activity.findOne({ _id: req.params.id }).populate({
      path: 'stop',
      populate: {
        path: 'trip'
      }
    });

    if (!activity || activity.stop.trip.user.toString() !== req.user.userId) {
      return res.status(404).json({ message: 'Activity not found or access denied' });
    }

    await Activity.findByIdAndDelete(req.params.id);

    res.json({ message: 'Activity deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;