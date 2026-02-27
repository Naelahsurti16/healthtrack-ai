const express = require('express');
const HealthData = require('../models/HealthData');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/summary
// @desc    Get health summary for period
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const userId = req.user._id;
    
    const endDate = new Date();
    const startDate = new Date();
    
    if (period === 'week') {
      startDate.setDate(endDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(endDate.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(endDate.getFullYear() - 1);
    }

    const healthData = await HealthData.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const summary = {
      totalSteps: healthData.reduce((sum, d) => sum + (d.steps || 0), 0),
      totalDistance: healthData.reduce((sum, d) => sum + (d.distance || 0), 0),
      totalCaloriesBurned: healthData.reduce((sum, d) => sum + (d.caloriesBurned || 0), 0),
      totalCaloriesConsumed: healthData.reduce((sum, d) => sum + (d.caloriesConsumed || 0), 0),
      totalWater: healthData.reduce((sum, d) => sum + (d.waterIntake || 0), 0),
      avgSleep: healthData.length > 0 
        ? healthData.reduce((sum, d) => sum + (d.sleep?.duration || 0), 0) / healthData.length 
        : 0,
      avgHeartRate: healthData.length > 0
        ? healthData.reduce((sum, d) => sum + (d.heartRate?.average || 0), 0) / healthData.length
        : 0,
      avgStress: healthData.length > 0
        ? healthData.reduce((sum, d) => sum + (d.stressLevel || 5), 0) / healthData.length
        : 5,
      totalWorkouts: healthData.reduce((sum, d) => sum + (d.workouts?.length || 0), 0),
      totalMeditation: healthData.reduce((sum, d) => sum + (d.meditationMinutes || 0), 0),
      dataPoints: healthData.length
    };

    res.json(summary);
  } catch (error) {
    console.error('Analytics summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/trends
// @desc    Get trend data for charts
// @access  Private
router.get('/trends', auth, async (req, res) => {
  try {
    const { metric, days = 30 } = req.query;
    const userId = req.user._id;
    
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(days));

    const healthData = await HealthData.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const trends = healthData.map(data => {
      const point = { date: data.date };
      
      switch (metric) {
        case 'steps':
          point.value = data.steps || 0;
          break;
        case 'heartRate':
          point.value = data.heartRate?.average || 0;
          break;
        case 'sleep':
          point.value = data.sleep?.duration || 0;
          break;
        case 'calories':
          point.value = data.caloriesBurned || 0;
          break;
        case 'water':
          point.value = data.waterIntake || 0;
          break;
        case 'stress':
          point.value = data.stressLevel || 5;
          break;
        default:
          point.value = 0;
      }
      
      return point;
    });

    res.json(trends);
  } catch (error) {
    console.error('Analytics trends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/insights
// @desc    Get personalized insights
// @access  Private
router.get('/insights', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);

    const healthData = await HealthData.find({
      userId,
      date: { $gte: startDate, $lte: endDate }
    });

    const insights = [];

    // Analyze steps
    const avgSteps = healthData.length > 0
      ? healthData.reduce((sum, d) => sum + (d.steps || 0), 0) / healthData.length
      : 0;
    
    if (avgSteps < 5000) {
      insights.push({
        type: 'warning',
        category: 'activity',
        message: 'Your average daily steps are below recommended levels. Aim for at least 10,000 steps per day.',
        recommendation: 'Try taking short walks throughout the day or using stairs instead of elevators.'
      });
    } else if (avgSteps >= 10000) {
      insights.push({
        type: 'success',
        category: 'activity',
        message: 'Great job! You\'re consistently meeting your step goals.',
        recommendation: 'Keep up the excellent work!'
      });
    }

    // Analyze sleep
    const avgSleep = healthData.length > 0
      ? healthData.reduce((sum, d) => sum + (d.sleep?.duration || 0), 0) / healthData.length
      : 0;
    
    if (avgSleep < 7) {
      insights.push({
        type: 'warning',
        category: 'sleep',
        message: 'You\'re getting less than the recommended 7-9 hours of sleep.',
        recommendation: 'Try establishing a consistent bedtime routine and limiting screen time before bed.'
      });
    }

    // Analyze stress
    const avgStress = healthData.length > 0
      ? healthData.reduce((sum, d) => sum + (d.stressLevel || 5), 0) / healthData.length
      : 5;
    
    if (avgStress > 7) {
      insights.push({
        type: 'warning',
        category: 'mental-health',
        message: 'Your stress levels are elevated. Consider relaxation techniques.',
        recommendation: 'Try meditation, deep breathing exercises, or taking regular breaks.'
      });
    }

    // Analyze water intake
    const avgWater = healthData.length > 0
      ? healthData.reduce((sum, d) => sum + (d.waterIntake || 0), 0) / healthData.length
      : 0;
    
    if (avgWater < 2000) {
      insights.push({
        type: 'info',
        category: 'hydration',
        message: 'Your daily water intake is below the recommended 2-3 liters.',
        recommendation: 'Try setting reminders to drink water throughout the day.'
      });
    }

    res.json(insights);
  } catch (error) {
    console.error('Analytics insights error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
