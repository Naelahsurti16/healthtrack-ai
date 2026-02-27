const express = require('express');
const HealthData = require('../models/HealthData');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/alerts
// @desc    Get health alerts
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const alerts = [];

    // Get today's and recent data
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const todayData = await HealthData.findOne({ userId, date: today });
    const recentData = await HealthData.find({
      userId,
      date: { $gte: weekAgo, $lte: today }
    });

    // Check for low activity
    if (todayData && todayData.steps < 3000) {
      alerts.push({
        type: 'warning',
        category: 'activity',
        severity: 'medium',
        message: 'Low activity detected',
        description: `You've only taken ${todayData.steps} steps today. Consider going for a walk.`,
        timestamp: new Date()
      });
    }

    // Check for high heart rate
    if (todayData && todayData.heartRate?.average > 100) {
      alerts.push({
        type: 'warning',
        category: 'heart-rate',
        severity: 'high',
        message: 'Elevated heart rate',
        description: `Your average heart rate is ${todayData.heartRate.average} bpm. If this persists, consider consulting a healthcare provider.`,
        timestamp: new Date()
      });
    }

    // Check for irregular sleep
    if (todayData && todayData.sleep) {
      if (todayData.sleep.duration < 6) {
        alerts.push({
          type: 'warning',
          category: 'sleep',
          severity: 'medium',
          message: 'Insufficient sleep',
          description: `You only got ${todayData.sleep.duration.toFixed(1)} hours of sleep. Aim for 7-9 hours.`,
          timestamp: new Date()
        });
      }
    }

    // Check for low water intake
    if (todayData && todayData.waterIntake < 1000) {
      alerts.push({
        type: 'info',
        category: 'hydration',
        severity: 'low',
        message: 'Low water intake',
        description: `You've only consumed ${todayData.waterIntake}ml of water today. Stay hydrated!`,
        timestamp: new Date()
      });
    }

    // Check for high stress
    if (todayData && todayData.stressLevel > 7) {
      alerts.push({
        type: 'warning',
        category: 'mental-health',
        severity: 'medium',
        message: 'High stress level',
        description: `Your stress level is ${todayData.stressLevel}/10. Consider relaxation techniques.`,
        timestamp: new Date()
      });
    }

    // Check for missing data
    const daysWithData = recentData.length;
    if (daysWithData < 3) {
      alerts.push({
        type: 'info',
        category: 'consistency',
        severity: 'low',
        message: 'Inconsistent tracking',
        description: 'You\'ve only logged data for a few days this week. Consistent tracking helps you see progress!',
        timestamp: new Date()
      });
    }

    res.json(alerts);
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
