const express = require('express');
const Leaderboard = require('../models/Leaderboard');
const HealthData = require('../models/HealthData');
const User = require('../models/User');
const Friend = require('../models/Friend');
const Club = require('../models/Club');
const auth = require('../middleware/auth');

const router = express.Router();

/**
 * Calculate user score for a leaderboard
 */
async function calculateUserScore(userId, leaderboard, healthData = null) {
  try {
    let score = 0;
    
    if (!healthData) {
      const startDate = new Date(leaderboard.startDate);
      const endDate = new Date(leaderboard.endDate);
      
      healthData = await HealthData.find({
        userId,
        date: { $gte: startDate, $lte: endDate }
      }).sort({ date: 1 });
    }
    
    switch (leaderboard.type) {
      case 'activity':
        switch (leaderboard.metric) {
          case 'steps':
            score = healthData.reduce((sum, d) => sum + (d.steps || 0), 0);
            break;
          case 'distance':
            score = healthData.reduce((sum, d) => sum + (d.distance || 0), 0);
            break;
          case 'active-minutes':
            score = healthData.reduce((sum, d) => sum + (d.activeMinutes || 0), 0);
            break;
          case 'calories':
            score = healthData.reduce((sum, d) => sum + (d.caloriesBurned || 0), 0);
            break;
        }
        break;
        
      case 'consistency':
        const targetValue = leaderboard.metric === 'steps' ? 10000 : 
                           leaderboard.metric === 'water' ? 2000 : 
                           leaderboard.metric === 'sleep' ? 7 : 0;
        score = healthData.filter(d => {
          switch (leaderboard.metric) {
            case 'steps': return (d.steps || 0) >= targetValue;
            case 'water': return (d.waterIntake || 0) >= targetValue;
            case 'sleep': return (d.sleep?.duration || 0) >= targetValue;
            default: return true;
          }
        }).length;
        break;
        
      case 'improvement':
        if (healthData.length >= 14) {
          const firstWeek = healthData.slice(0, 7);
          const secondWeek = healthData.slice(-7);
          
          const firstWeekTotal = firstWeek.reduce((sum, d) => sum + (d.steps || 0), 0);
          const secondWeekTotal = secondWeek.reduce((sum, d) => sum + (d.steps || 0), 0);
          
          if (firstWeekTotal > 0) {
            score = ((secondWeekTotal - firstWeekTotal) / firstWeekTotal) * 100;
          }
        }
        break;
    }
    
    return Math.max(0, score);
  } catch (error) {
    console.error('Error calculating user score:', error);
    return 0;
  }
}

/**
 * Detect anomalies in health data (unrealistic spikes)
 */
function detectAnomaly(score, previousScores) {
  if (previousScores.length < 3) return false;
  
  const avg = previousScores.reduce((a, b) => a + b, 0) / previousScores.length;
  const stdDev = Math.sqrt(
    previousScores.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / previousScores.length
  );
  
  // Flag if score is more than 3 standard deviations above average
  return score > avg + (3 * stdDev);
}

// @route   GET /api/leaderboards
// @desc    Get leaderboards (filtered by type, period, scope)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { type, period, scope, clubId } = req.query;
    const userId = req.user._id;
    const now = new Date();
    
    let query = {
      status: 'active',
      startDate: { $lte: now },
      endDate: { $gte: now }
    };
    
    if (type) query.type = type;
    if (period) query.period = period;
    if (scope) query.scope = scope;
    if (clubId) query.clubId = clubId;
    
    let leaderboards = await Leaderboard.find(query)
      .populate('clubId', 'name category icon')
      .sort({ createdAt: -1 })
      .limit(20);
    
    // Filter by friend/club scope if needed
    if (scope === 'friends') {
      const friends = await Friend.find({
        $or: [{ userId, status: 'accepted' }, { friendId: userId, status: 'accepted' }]
      });
      const friendIds = friends.map(f => 
        f.userId.toString() === userId.toString() ? f.friendId : f.userId
      );
      friendIds.push(userId);
      
      leaderboards = leaderboards.filter(lb => {
        return lb.entries.some(e => friendIds.includes(e.userId.toString()));
      });
    }
    
    // Enrich with user's rank
    const enrichedLeaderboards = await Promise.all(leaderboards.map(async (lb) => {
      const userEntry = lb.entries.find(e => e.userId.toString() === userId.toString());
      return {
        ...lb.toObject(),
        userRank: userEntry ? userEntry.rank : null,
        userScore: userEntry ? userEntry.score : 0
      };
    }));
    
    res.json(enrichedLeaderboards);
  } catch (error) {
    console.error('Get leaderboards error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/leaderboards/:id
// @desc    Get specific leaderboard with full rankings
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const leaderboard = await Leaderboard.findById(req.params.id)
      .populate('clubId', 'name category icon')
      .populate('entries.userId', 'name privacy.displayName privacy.showRealName');
    
    if (!leaderboard) {
      return res.status(404).json({ message: 'Leaderboard not found' });
    }
    
    // Apply privacy: only show aggregated data, not raw metrics
    const entries = leaderboard.entries.map(entry => ({
      rank: entry.rank,
      score: entry.score,
      previousRank: entry.previousRank,
      displayName: entry.displayName || 
                   (entry.userId?.privacy?.showRealName ? entry.userId?.name : 'User'),
      badge: entry.badge,
      lastUpdated: entry.lastUpdated
    }));
    
    res.json({
      ...leaderboard.toObject(),
      entries
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/leaderboards/update-ranking/:id
// @desc    Update leaderboard rankings (called by scheduled job or manually)
// @access  Private
router.post('/update-ranking/:id', auth, async (req, res) => {
  try {
    const leaderboard = await Leaderboard.findById(req.params.id);
    if (!leaderboard) {
      return res.status(404).json({ message: 'Leaderboard not found' });
    }
    
    // Get eligible users based on scope
    let eligibleUserIds = [];
    
    if (leaderboard.scope === 'global') {
      const users = await User.find({ 'privacy.leaderboardVisibility': 'public' });
      eligibleUserIds = users.map(u => u._id);
    } else if (leaderboard.scope === 'friends') {
      // Get all users with friends
      const users = await User.find({});
      eligibleUserIds = users.map(u => u._id);
    } else if (leaderboard.scope === 'club') {
      const club = await Club.findById(leaderboard.clubId);
      if (club) {
        eligibleUserIds = club.members.map(m => m.userId);
      }
    }
    
    // Calculate scores for all eligible users
    const entries = [];
    const previousScores = leaderboard.entries.map(e => e.score);
    
    for (const userId of eligibleUserIds) {
      try {
        const user = await User.findById(userId);
        if (!user) continue;
        
        // Only use Fitbit data or verified user logs
        // For now, we use all HealthData (can be filtered by source in future)
        const score = await calculateUserScore(userId, leaderboard);
        
        // Detect anomalies (only for Fitbit-connected users)
        if (user.fitbit && user.fitbit.connected) {
          const isAnomaly = detectAnomaly(score, previousScores);
          if (isAnomaly && score > 0) {
            console.warn(`Anomaly detected for user ${userId} in leaderboard ${leaderboard._id}`);
            // Continue but could flag or exclude
          }
        }
        
        const previousEntry = leaderboard.entries.find(e => e.userId.toString() === userId.toString());
        const previousRank = previousEntry ? previousEntry.rank : null;
        
        const displayName = user.privacy?.displayName || 
                           (user.privacy?.showRealName ? user.name : 'User');
        
        entries.push({
          userId,
          score,
          previousRank,
          displayName,
          badge: null,
          lastUpdated: new Date()
        });
      } catch (error) {
        console.error(`Error calculating score for user ${userId}:`, error.message);
      }
    }
    
    // Sort by score (descending) and assign ranks
    entries.sort((a, b) => b.score - a.score);
    entries.forEach((entry, index) => {
      entry.rank = index + 1;
      // Assign badges for top 3
      if (index === 0) entry.badge = '🥇';
      else if (index === 1) entry.badge = '🥈';
      else if (index === 2) entry.badge = '🥉';
    });
    
    // Update leaderboard
    leaderboard.entries = entries;
    leaderboard.lastUpdated = new Date();
    await leaderboard.save();
    
    res.json({ message: 'Leaderboard updated', entriesCount: entries.length });
  } catch (error) {
    console.error('Update leaderboard ranking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
