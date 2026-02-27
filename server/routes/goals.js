const express = require('express');
const { body, validationResult } = require('express-validator');
const Goal = require('../models/Goal');
const HealthData = require('../models/HealthData');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/goals
// @desc    Create a new goal (endDate is optional for long-term goals)
// @access  Private
router.post('/', auth, [
  body('type').notEmpty(),
  body('target').isNumeric().withMessage('Target must be a number'),
  body('endDate').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Handle empty endDate - convert empty string to null
    const goalData = {
      ...req.body,
      userId: req.user._id
    };
    
    // If endDate is empty string, set to undefined so it's not saved
    if (goalData.endDate === '' || !goalData.endDate) {
      delete goalData.endDate;
    } else {
      goalData.endDate = new Date(goalData.endDate);
    }

    const goal = new Goal(goalData);

    await goal.save();
    res.status(201).json(goal);
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/goals
// @desc    Get user's goals
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    let query = { userId: req.user._id };
    if (status) query.status = status;

    const goals = await Goal.find(query).sort({ createdAt: -1 });
    res.json(goals);
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/goals/:id
// @desc    Update a goal
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    Object.assign(goal, req.body);
    goal.lastProgressUpdate = new Date();
    await goal.save();
    res.json(goal);
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/goals/:id/pause
// @desc    Pause a goal
// @access  Private
router.post('/:id/pause', auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (goal.status !== 'active') {
      return res.status(400).json({ message: 'Goal is not active' });
    }

    goal.status = 'paused';
    await goal.save();
    res.json({ message: 'Goal paused', goal });
  } catch (error) {
    console.error('Pause goal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/goals/:id/resume
// @desc    Resume a paused goal
// @access  Private
router.post('/:id/resume', auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (goal.status !== 'paused') {
      return res.status(400).json({ message: 'Goal is not paused' });
    }

    goal.status = 'active';
    goal.lastProgressUpdate = new Date();
    await goal.save();
    res.json({ message: 'Goal resumed', goal });
  } catch (error) {
    console.error('Resume goal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/goals/:id
// @desc    Delete a goal
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    await goal.deleteOne();
    res.json({ message: 'Goal deleted' });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/goals/progress
// @desc    Get goal progress
// @access  Private
router.get('/progress', auth, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user._id, status: 'active' });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const progress = await Promise.all(goals.map(async (goal) => {
      let current = 0;
      const healthData = await HealthData.findOne({ userId: req.user._id, date: today });

      if (healthData) {
        switch (goal.type) {
          case 'steps':
            current = healthData.steps || 0;
            break;
          case 'distance':
            current = healthData.distance || 0;
            break;
          case 'calories':
            current = healthData.caloriesBurned || 0;
            break;
          case 'water':
            current = healthData.waterIntake || 0;
            break;
          case 'sleep':
            current = healthData.sleep?.duration || 0;
            break;
          case 'workout':
            current = healthData.workouts?.length || 0;
            break;
          case 'meditation':
            current = healthData.meditationMinutes || 0;
            break;
        }
      }

      const progressPercent = goal.target > 0 ? (current / goal.target) * 100 : 0;

      return {
        ...goal.toObject(),
        current,
        progressPercent: Math.min(progressPercent, 100)
      };
    }));

    res.json(progress);
  } catch (error) {
    console.error('Get goal progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
