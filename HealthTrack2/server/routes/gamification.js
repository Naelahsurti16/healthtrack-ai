const express = require('express');
const Badge = require('../models/Badge');
const HealthData = require('../models/HealthData');
const Goal = require('../models/Goal');
const auth = require('../middleware/auth');

const router = express.Router();

// Badge definitions
const BADGE_DEFINITIONS = {
  'first-steps': { name: 'First Steps', description: 'Logged your first steps', icon: '👣' },
  'step-master': { name: 'Step Master', description: 'Achieved 10,000 steps in a day', icon: '🏃' },
  'distance-champion': { name: 'Distance Champion', description: 'Walked 10km in a day', icon: '🚶' },
  'calorie-burner': { name: 'Calorie Burner', description: 'Burned 500 calories in a day', icon: '🔥' },
  'hydration-hero': { name: 'Hydration Hero', description: 'Drank 2L of water in a day', icon: '💧' },
  'sleep-guru': { name: 'Sleep Guru', description: 'Got 8+ hours of sleep', icon: '😴' },
  'workout-warrior': { name: 'Workout Warrior', description: 'Completed 5 workouts in a week', icon: '💪' },
  'streak-master': { name: 'Streak Master', description: '7-day activity streak', icon: '🔥' },
  'goal-achiever': { name: 'Goal Achiever', description: 'Completed your first goal', icon: '🎯' },
  'heart-healthy': { name: 'Heart Healthy', description: 'Maintained healthy heart rate for a week', icon: '❤️' },
  'meditation-master': { name: 'Meditation Master', description: 'Meditated for 30 minutes', icon: '🧘' },
  'consistency-king': { name: 'Consistency King', description: 'Logged data for 30 days', icon: '👑' }
};

// @route   GET /api/gamification/badges
// @desc    Get user's badges
// @access  Private
router.get('/badges', auth, async (req, res) => {
  try {
    const badges = await Badge.find({ userId: req.user._id }).sort({ earnedAt: -1 });
    res.json(badges);
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/gamification/check-badges
// @desc    Check and award badges
// @access  Private
router.post('/check-badges', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const newBadges = [];

    // Get today's health data
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayData = await HealthData.findOne({ userId, date: today });

    // Get recent health data for streak/consistency checks
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);

    const recentData = await HealthData.find({
      userId,
      date: { $gte: monthAgo, $lte: today }
    });

    // Check existing badges
    const existingBadges = await Badge.find({ userId });
    const existingBadgeTypes = new Set(existingBadges.map(b => b.badgeType));

    // Check for step master
    if (todayData && todayData.steps >= 10000 && !existingBadgeTypes.has('step-master')) {
      const badge = new Badge({
        userId,
        badgeType: 'step-master',
        ...BADGE_DEFINITIONS['step-master']
      });
      await badge.save();
      newBadges.push(badge);
    }

    // Check for hydration hero
    if (todayData && todayData.waterIntake >= 2000 && !existingBadgeTypes.has('hydration-hero')) {
      const badge = new Badge({
        userId,
        badgeType: 'hydration-hero',
        ...BADGE_DEFINITIONS['hydration-hero']
      });
      await badge.save();
      newBadges.push(badge);
    }

    // Check for sleep guru
    if (todayData && todayData.sleep?.duration >= 8 && !existingBadgeTypes.has('sleep-guru')) {
      const badge = new Badge({
        userId,
        badgeType: 'sleep-guru',
        ...BADGE_DEFINITIONS['sleep-guru']
      });
      await badge.save();
      newBadges.push(badge);
    }

    // Check for consistency king
    if (recentData.length >= 30 && !existingBadgeTypes.has('consistency-king')) {
      const badge = new Badge({
        userId,
        badgeType: 'consistency-king',
        ...BADGE_DEFINITIONS['consistency-king']
      });
      await badge.save();
      newBadges.push(badge);
    }

    // Check for goal achiever
    const completedGoals = await Goal.find({ userId, status: 'completed' });
    if (completedGoals.length > 0 && !existingBadgeTypes.has('goal-achiever')) {
      const badge = new Badge({
        userId,
        badgeType: 'goal-achiever',
        ...BADGE_DEFINITIONS['goal-achiever']
      });
      await badge.save();
      newBadges.push(badge);
    }

    res.json({ newBadges, totalBadges: existingBadges.length + newBadges.length });
  } catch (error) {
    console.error('Check badges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/gamification/stats
// @desc    Get gamification stats
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const badges = await Badge.find({ userId });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weekData = await HealthData.find({
      userId,
      date: { $gte: weekAgo, $lte: today }
    });

    // Calculate streak
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date();
      checkDate.setDate(checkDate.getDate() - i);
      checkDate.setHours(0, 0, 0, 0);
      const data = await HealthData.findOne({ userId, date: checkDate });
      if (data && (data.steps > 0 || data.workouts?.length > 0)) {
        streak++;
      } else {
        break;
      }
    }

    const stats = {
      totalBadges: badges.length,
      currentStreak: streak,
      weeklyActivity: weekData.length,
      badges: badges.map(b => ({
        type: b.badgeType,
        name: b.name,
        icon: b.icon,
        earnedAt: b.earnedAt
      }))
    };

    res.json(stats);
  } catch (error) {
    console.error('Get gamification stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
