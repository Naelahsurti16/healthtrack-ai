const express = require('express');
const { body, validationResult } = require('express-validator');
const Challenge = require('../models/Challenge');
const Goal = require('../models/Goal');
const HealthData = require('../models/HealthData');
const Badge = require('../models/Badge');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/challenges
// @desc    Create a new challenge (system or user-created)
// @access  Private
router.post('/', auth, [
  body('title').notEmpty().trim(),
  body('description').notEmpty(),
  body('metric').isIn(['steps', 'distance', 'calories', 'water', 'sleep', 'workout', 'heart-rate', 'meditation']),
  body('targetValue').isNumeric().withMessage('Target value must be a number'),
  body('startDate').isISO8601(),
  body('endDate').isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const challengeData = {
      ...req.body,
      createdBy: req.user._id,
      source: req.body.source || 'user-created',
      participants: [{
        userId: req.user._id,
        joinedAt: new Date(),
        progress: 0,
        completed: false
      }]
    };

    // Set status based on dates
    const now = new Date();
    if (new Date(challengeData.startDate) > now) {
      challengeData.status = 'upcoming';
    } else {
      challengeData.status = 'active';
    }

    const challenge = new Challenge(challengeData);
    await challenge.save();

    // Link to related goal if provided
    if (req.body.relatedGoalId) {
      await Goal.findByIdAndUpdate(req.body.relatedGoalId, {
        $addToSet: { relatedChallenges: challenge._id }
      });
      challenge.relatedGoalId = req.body.relatedGoalId;
      await challenge.save();
    }

    res.status(201).json(challenge);
  } catch (error) {
    console.error('Create challenge error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/challenges
// @desc    Get user's challenges
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status } = req.query;
    const userId = req.user._id;

    let query = {
      'participants.userId': userId
    };
    if (status) {
      query.status = status;
    }

    const challenges = await Challenge.find(query)
      .populate('relatedGoalId', 'type target')
      .sort({ startDate: -1 });

    // Enrich with user progress
    const enrichedChallenges = await Promise.all(challenges.map(async (challenge) => {
      const participant = challenge.participants.find(p => p.userId.toString() === userId.toString());
      const progress = await calculateChallengeProgress(challenge, userId);
      
      return {
        ...challenge.toObject(),
        userProgress: progress,
        participantInfo: participant
      };
    }));

    res.json(enrichedChallenges);
  } catch (error) {
    console.error('Get challenges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/challenges/available
// @desc    Get available challenges (system-generated or social)
// @access  Private
router.get('/available', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Find challenges user hasn't joined yet
    const challenges = await Challenge.find({
      status: { $in: ['upcoming', 'active'] },
      startDate: { $lte: now },
      endDate: { $gte: now },
      'participants.userId': { $ne: userId }
    })
      .populate('relatedGoalId', 'type target')
      .sort({ startDate: 1 })
      .limit(20);

    res.json(challenges);
  } catch (error) {
    console.error('Get available challenges error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/challenges/suggestions
// @desc    Get challenge suggestions based on goals and Fitbit data
// @access  Private
router.get('/suggestions', auth, async (req, res) => {
  try {
    const challengeSuggestion = require('../services/challengeSuggestion');
    const suggestions = await challengeSuggestion.suggestChallengesForUser(req.user._id, 5);
    res.json(suggestions);
  } catch (error) {
    console.error('Get challenge suggestions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/challenges/:id/join
// @desc    Join a challenge
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    // Check if user already joined
    const alreadyJoined = challenge.participants.some(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (alreadyJoined) {
      return res.status(400).json({ message: 'Already joined this challenge' });
    }

    // Check if challenge is still active
    if (challenge.status !== 'active' && challenge.status !== 'upcoming') {
      return res.status(400).json({ message: 'Challenge is not available to join' });
    }

    challenge.participants.push({
      userId: req.user._id,
      joinedAt: new Date(),
      progress: 0,
      completed: false
    });

    await challenge.save();
    res.json(challenge);
  } catch (error) {
    console.error('Join challenge error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/challenges/:id/progress
// @desc    Get challenge progress for a user
// @access  Private
router.get('/:id/progress', auth, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    const participant = challenge.participants.find(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (!participant) {
      return res.status(403).json({ message: 'Not a participant in this challenge' });
    }

    const progress = await calculateChallengeProgress(challenge, req.user._id);
    res.json({
      challenge,
      progress,
      participant
    });
  } catch (error) {
    console.error('Get challenge progress error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/challenges/:id/complete
// @desc    Manually mark challenge as complete (if criteria met)
// @access  Private
router.post('/:id/complete', auth, async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    const participant = challenge.participants.find(
      p => p.userId.toString() === req.user._id.toString()
    );

    if (!participant) {
      return res.status(403).json({ message: 'Not a participant in this challenge' });
    }

    const progress = await calculateChallengeProgress(challenge, req.user._id);
    
    // Check if completion criteria is met
    const isComplete = await evaluateChallengeCompletion(challenge, progress, req.user._id);

    if (isComplete && !participant.completed) {
      participant.completed = true;
      participant.completedAt = new Date();

      // Award rewards
      if (challenge.reward.points > 0) {
        // Update user points (if you have a points system)
        // await User.findByIdAndUpdate(req.user._id, { $inc: { points: challenge.reward.points } });
      }

      if (challenge.reward.badge) {
        const existingBadge = await Badge.findOne({
          userId: req.user._id,
          badgeType: challenge.reward.badge
        });

        if (!existingBadge) {
          const badge = new Badge({
            userId: req.user._id,
            badgeType: challenge.reward.badge,
            name: challenge.reward.title || challenge.title,
            description: `Completed challenge: ${challenge.title}`
          });
          await badge.save();
        }
      }

      // Update related goal progress if exists
      if (challenge.relatedGoalId) {
        await updateGoalFromChallenge(challenge.relatedGoalId, req.user._id);
      }

      await challenge.save();
      res.json({ message: 'Challenge completed!', challenge, progress });
    } else if (participant.completed) {
      res.json({ message: 'Challenge already completed', challenge, progress });
    } else {
      res.status(400).json({ message: 'Completion criteria not met', progress });
    }
  } catch (error) {
    console.error('Complete challenge error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Helper function to calculate challenge progress
async function calculateChallengeProgress(challenge, userId) {
  const startDate = new Date(challenge.startDate);
  const endDate = new Date(challenge.endDate);
  const now = new Date();
  const queryEndDate = now < endDate ? now : endDate;

  // Get health data for challenge period
  const healthData = await HealthData.find({
    userId,
    date: { $gte: startDate, $lte: queryEndDate }
  }).sort({ date: 1 });

  let totalValue = 0;
  let dailyValues = [];
  let streak = 0;
  let daysMet = 0;

  healthData.forEach(data => {
    let value = 0;
    switch (challenge.metric) {
      case 'steps':
        value = data.steps || 0;
        break;
      case 'distance':
        value = data.distance || 0;
        break;
      case 'calories':
        value = data.caloriesBurned || 0;
        break;
      case 'water':
        value = data.waterIntake || 0;
        break;
      case 'sleep':
        value = data.sleep?.duration || 0;
        break;
      case 'workout':
        value = data.workouts?.length || 0;
        break;
      case 'meditation':
        value = data.meditationMinutes || 0;
        break;
      case 'heart-rate':
        value = data.heartRate?.average || 0;
        break;
    }
    totalValue += value;
    dailyValues.push(value);

    // Check streak and consistency
    if (value >= challenge.targetValue) {
      daysMet++;
      streak++;
    } else {
      streak = 0;
    }
  });

  const daysSinceStart = Math.ceil((queryEndDate - startDate) / (24 * 60 * 60 * 1000));
  const averageValue = dailyValues.length > 0 ? totalValue / dailyValues.length : 0;
  const progressPercent = challenge.targetFrequency === 'total'
    ? Math.min((totalValue / challenge.targetValue) * 100, 100)
    : challenge.targetFrequency === 'average'
    ? Math.min((averageValue / challenge.targetValue) * 100, 100)
    : daysMet > 0 ? Math.min((daysMet / daysSinceStart) * 100, 100) : 0;

  return {
    totalValue,
    averageValue,
    daysMet,
    streak,
    totalDays: daysSinceStart,
    progressPercent,
    dailyValues,
    isComplete: evaluateCompletionCriteria(challenge, { totalValue, averageValue, daysMet, streak })
  };
}

// Helper function to evaluate completion criteria
function evaluateCompletionCriteria(challenge, progress) {
  switch (challenge.completionCriteria) {
    case 'target-value':
      if (challenge.targetFrequency === 'total') {
        return progress.totalValue >= challenge.targetValue;
      } else if (challenge.targetFrequency === 'average') {
        return progress.averageValue >= challenge.targetValue;
      } else {
        return progress.daysMet >= challenge.requiredDays;
      }
    case 'daily-consistency':
      return progress.daysMet >= challenge.requiredDays;
    case 'streak':
      return progress.streak >= challenge.requiredDays;
    case 'average':
      return progress.averageValue >= challenge.targetValue;
    default:
      return false;
  }
}

// Helper function to check if challenge completion criteria is met
async function evaluateChallengeCompletion(challenge, progress, userId) {
  return evaluateCompletionCriteria(challenge, progress);
}

// Helper function to update goal progress when challenge is completed
async function updateGoalFromChallenge(goalId, userId) {
  try {
    const goal = await Goal.findOne({ _id: goalId, userId });
    if (!goal) return;

    // Recalculate goal progress
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const healthData = await HealthData.findOne({ userId, date: today });

    if (healthData) {
      let current = 0;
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

      goal.current = current;
      goal.lastProgressUpdate = new Date();

      // Check if goal is completed
      if (current >= goal.target && goal.status === 'active') {
        goal.status = 'completed';
      }

      await goal.save();
    }
  } catch (error) {
    console.error('Update goal from challenge error:', error);
  }
}

module.exports = router;