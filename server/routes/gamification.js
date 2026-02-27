const express = require('express');
const Badge = require('../models/Badge');
const HealthData = require('../models/HealthData');
const Goal = require('../models/Goal');
const auth = require('../middleware/auth');

const router = express.Router();

// Badge definitions - All available badges (both earned and locked)
const BADGE_DEFINITIONS = {
  'first-steps': { name: 'First Steps', description: 'Logged your first steps', icon: '👣', category: 'activity' },
  'step-master': { name: 'Step Master', description: 'Achieved 10,000 steps in a day', icon: '🏃', category: 'activity', requirement: 'Reach 10,000 steps in a single day' },
  'distance-champion': { name: 'Distance Champion', description: 'Walked 10km in a day', icon: '🚶', category: 'activity', requirement: 'Walk 10km in a single day' },
  'calorie-burner': { name: 'Calorie Burner', description: 'Burned 500 calories in a day', icon: '🔥', category: 'activity', requirement: 'Burn 500 calories in a single day' },
  'hydration-hero': { name: 'Hydration Hero', description: 'Drank 2L of water in a day', icon: '💧', category: 'health', requirement: 'Drink 2L of water in a single day' },
  'sleep-guru': { name: 'Sleep Guru', description: 'Got 8+ hours of sleep', icon: '😴', category: 'health', requirement: 'Get 8+ hours of sleep in a single day' },
  'workout-warrior': { name: 'Workout Warrior', description: 'Completed 5 workouts in a week', icon: '💪', category: 'activity', requirement: 'Complete 5 workouts in one week' },
  'streak-master': { name: 'Streak Master', description: '7-day activity streak', icon: '🔥', category: 'consistency', requirement: 'Maintain activity for 7 consecutive days' },
  'goal-achiever': { name: 'Goal Achiever', description: 'Completed your first goal', icon: '🎯', category: 'goals', requirement: 'Complete any goal' },
  'goal-milestone-5': { name: 'Goal Milestone', description: 'Completed 5 goals', icon: '⭐', category: 'goals', requirement: 'Complete 5 different goals' },
  'goal-milestone-10': { name: 'Goal Champion', description: 'Completed 10 goals', icon: '🌟', category: 'goals', requirement: 'Complete 10 different goals' },
  'goal-perfectionist': { name: 'Goal Perfectionist', description: 'Completed 3 goals with 100% accuracy', icon: '💯', category: 'goals', requirement: 'Complete 3 goals exactly on target' },
  'steps-goal-badge': { name: 'Steps Goal Master', description: 'Completed a steps goal', icon: '👣', category: 'goals', requirement: 'Complete a goal related to daily steps' },
  'distance-goal-badge': { name: 'Distance Goal Master', description: 'Completed a distance goal', icon: '🚶', category: 'goals', requirement: 'Complete a goal related to distance' },
  'water-goal-badge': { name: 'Hydration Goal Master', description: 'Completed a hydration goal', icon: '💧', category: 'goals', requirement: 'Complete a goal related to water intake' },
  'sleep-goal-badge': { name: 'Sleep Goal Master', description: 'Completed a sleep goal', icon: '😴', category: 'goals', requirement: 'Complete a goal related to sleep duration' },
  'calories-goal-badge': { name: 'Calorie Goal Master', description: 'Completed a calories goal', icon: '🔥', category: 'goals', requirement: 'Complete a goal related to calories burned' },
  'heart-healthy': { name: 'Heart Healthy', description: 'Maintained healthy heart rate for a week', icon: '❤️', category: 'health', requirement: 'Maintain healthy heart rate for 7 days' },
  'meditation-master': { name: 'Meditation Master', description: 'Meditated for 30 minutes', icon: '🧘', category: 'health', requirement: 'Meditate for 30 minutes total' },
  'consistency-king': { name: 'Consistency King', description: 'Logged data for 30 days', icon: '👑', category: 'consistency', requirement: 'Log health data for 30 consecutive days' }
};

// @route   GET /api/gamification/badges
// @desc    Get user's earned badges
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

// @route   GET /api/gamification/badges/all
// @desc    Get all available badges (earned and locked)
// @access  Private
router.get('/badges/all', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user's earned badges
    const earnedBadges = await Badge.find({ userId }).sort({ earnedAt: -1 });
    const earnedBadgeTypes = new Set(earnedBadges.map(b => b.badgeType));
    
    // Create array of all badges with earned status
    const allBadges = Object.keys(BADGE_DEFINITIONS).map(badgeType => {
      const definition = BADGE_DEFINITIONS[badgeType];
      const earned = earnedBadgeTypes.has(badgeType);
      const earnedBadge = earnedBadges.find(b => b.badgeType === badgeType);
      
      return {
        badgeType,
        name: definition.name,
        description: definition.description,
        icon: definition.icon,
        category: definition.category || 'general',
        requirement: definition.requirement || definition.description,
        earned,
        earnedAt: earnedBadge?.earnedAt || null
      };
    });
    
    // Sort: earned first, then by category
    allBadges.sort((a, b) => {
      if (a.earned !== b.earned) return b.earned - a.earned;
      return a.category.localeCompare(b.category);
    });
    
    res.json(allBadges);
  } catch (error) {
    console.error('Get all badges error:', error);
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

    // Check for goal-related badges
    const completedGoals = await Goal.find({ userId, status: 'completed' });
    
    // Goal Achiever (first goal)
    if (completedGoals.length > 0 && !existingBadgeTypes.has('goal-achiever')) {
      const badge = new Badge({
        userId,
        badgeType: 'goal-achiever',
        ...BADGE_DEFINITIONS['goal-achiever']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    // Goal Milestone 5
    if (completedGoals.length >= 5 && !existingBadgeTypes.has('goal-milestone-5')) {
      const badge = new Badge({
        userId,
        badgeType: 'goal-milestone-5',
        ...BADGE_DEFINITIONS['goal-milestone-5']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    // Goal Milestone 10
    if (completedGoals.length >= 10 && !existingBadgeTypes.has('goal-milestone-10')) {
      const badge = new Badge({
        userId,
        badgeType: 'goal-milestone-10',
        ...BADGE_DEFINITIONS['goal-milestone-10']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    // Goal type-specific badges
    const goalTypesCompleted = new Set(completedGoals.map(g => g.type));
    
    if (goalTypesCompleted.has('steps') && !existingBadgeTypes.has('steps-goal-badge')) {
      const badge = new Badge({
        userId,
        badgeType: 'steps-goal-badge',
        ...BADGE_DEFINITIONS['steps-goal-badge']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    if (goalTypesCompleted.has('distance') && !existingBadgeTypes.has('distance-goal-badge')) {
      const badge = new Badge({
        userId,
        badgeType: 'distance-goal-badge',
        ...BADGE_DEFINITIONS['distance-goal-badge']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    if (goalTypesCompleted.has('water') && !existingBadgeTypes.has('water-goal-badge')) {
      const badge = new Badge({
        userId,
        badgeType: 'water-goal-badge',
        ...BADGE_DEFINITIONS['water-goal-badge']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    if (goalTypesCompleted.has('sleep') && !existingBadgeTypes.has('sleep-goal-badge')) {
      const badge = new Badge({
        userId,
        badgeType: 'sleep-goal-badge',
        ...BADGE_DEFINITIONS['sleep-goal-badge']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    if (goalTypesCompleted.has('calories') && !existingBadgeTypes.has('calories-goal-badge')) {
      const badge = new Badge({
        userId,
        badgeType: 'calories-goal-badge',
        ...BADGE_DEFINITIONS['calories-goal-badge']
      });
      await badge.save();
      newBadges.push(badge);
    }
    
    // Goal Perfectionist (3 goals completed exactly on target)
    const perfectGoals = completedGoals.filter(g => {
      const progressPercent = g.target > 0 ? (g.current / g.target) * 100 : 0;
      return progressPercent >= 100 && progressPercent <= 105; // Allow 5% margin
    });
    
    if (perfectGoals.length >= 3 && !existingBadgeTypes.has('goal-perfectionist')) {
      const badge = new Badge({
        userId,
        badgeType: 'goal-perfectionist',
        ...BADGE_DEFINITIONS['goal-perfectionist']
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
