const express = require('express');
const { body, validationResult } = require('express-validator');
const HealthData = require('../models/HealthData');
const auth = require('../middleware/auth');

const router = express.Router();

// Get io instance from app
const getIO = (req) => {
  return req.app.get('io');
};

// @route   POST /api/health
// @desc    Create or update health data for a date
// @access  Private
router.post('/', auth, [
  body('date').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user._id;
    const date = req.body.date ? new Date(req.body.date) : new Date();
    date.setHours(0, 0, 0, 0);

    // Check if data exists for this date
    let healthData = await HealthData.findOne({ userId, date });

    if (healthData) {
      // Update existing data
      Object.assign(healthData, req.body);
      healthData.date = date;
      await healthData.save();
    } else {
      // Create new data
      healthData = new HealthData({
        userId,
        date,
        ...req.body
      });
      await healthData.save();
    }

    // Sync calories to Fitbit if connected and calories consumed changed
    if (req.body.caloriesConsumed !== undefined || req.body.meals) {
      const User = require('../models/User');
      const user = await User.findById(userId);
      
      if (user?.fitbit?.connected) {
        const fitbitService = require('../services/fitbitService');
        const totalCalories = req.body.caloriesConsumed || 
          (req.body.meals ? req.body.meals.reduce((sum, meal) => sum + (meal.calories || 0), 0) : healthData.caloriesConsumed);
        
        // Sync calories to Fitbit in background (don't block response)
        fitbitService.syncCaloriesToFitbit(user, totalCalories)
          .then(result => {
            console.log('[Health] Calories synced to Fitbit:', result);
          })
          .catch(err => {
            console.error('[Health] Error syncing calories to Fitbit:', err);
          });
      }
    }

    // Emit real-time update
    const io = getIO(req);
    if (io) {
      io.emit('healthDataUpdate', { userId: userId.toString(), data: healthData });
    }

    res.json(healthData);
  } catch (error) {
    console.error('Health data error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/health
// @desc    Get health data for date range
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { startDate, endDate, limit = 30 } = req.query;

    let query = { userId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const healthData = await HealthData.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json(healthData);
  } catch (error) {
    console.error('Get health data error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/health/today
// @desc    Get today's health data
// @access  Private
router.get('/today', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let healthData = await HealthData.findOne({ userId, date: today });

    if (!healthData) {
      healthData = new HealthData({ userId, date: today });
      await healthData.save();
    }

    res.json(healthData);
  } catch (error) {
    console.error('Get today health data error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/health/workout
// @desc    Add a workout
// @access  Private
router.post('/workout', auth, [
  body('type').notEmpty(),
  body('duration').isNumeric().withMessage('Duration must be a number')
], async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let healthData = await HealthData.findOne({ userId, date: today });
    if (!healthData) {
      healthData = new HealthData({ userId, date: today });
    }

    const workout = {
      ...req.body,
      time: new Date()
    };

    healthData.workouts.push(workout);
    await healthData.save();

    res.json(healthData);
  } catch (error) {
    console.error('Add workout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/health/meal
// @desc    Add a meal
// @access  Private
router.post('/meal', auth, [
  body('name').notEmpty(),
  body('calories').isNumeric()
], async (req, res) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let healthData = await HealthData.findOne({ userId, date: today });
    if (!healthData) {
      healthData = new HealthData({ userId, date: today });
    }

    const meal = {
      ...req.body,
      time: new Date()
    };

    healthData.meals.push(meal);
    healthData.caloriesConsumed = (healthData.caloriesConsumed || 0) + (meal.calories || 0);
    await healthData.save();

    res.json(healthData);
  } catch (error) {
    console.error('Add meal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
