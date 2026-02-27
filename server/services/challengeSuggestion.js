const Goal = require('../models/Goal');
const HealthData = require('../models/HealthData');
const Challenge = require('../models/Challenge');
const fitbitService = require('./fitbitService');

/**
 * Generate challenge suggestions based on user goals and historical data
 */
async function suggestChallengesForUser(userId, limit = 5) {
  try {
    const suggestions = [];

    // Get user's active goals
    const goals = await Goal.find({ 
      userId, 
      status: 'active' 
    }).sort({ lastProgressUpdate: 1 });

    if (goals.length === 0) {
      // If no goals, suggest basic starter challenges
      return generateStarterChallenges();
    }

    // Analyze goal progress to identify weak areas
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const recentData = await HealthData.find({
      userId,
      date: { $gte: weekAgo, $lte: today }
    }).sort({ date: -1 });

    // For each goal, analyze performance and suggest challenges
    for (const goal of goals) {
      const goalAnalysis = analyzeGoalPerformance(goal, recentData);
      
      if (goalAnalysis.needsImprovement && goalAnalysis.avgProgress < 0.7) {
        // Suggest a challenge to help achieve this goal
        const challengeSuggestion = generateChallengeFromGoal(goal, goalAnalysis);
        if (challengeSuggestion) {
          suggestions.push(challengeSuggestion);
        }
      }
    }

    // Also suggest challenges based on Fitbit data patterns
    try {
      const User = require('../models/User');
      const user = await User.findById(userId);
      
      if (user && user.fitbit && user.fitbit.connected) {
        const fitbitChallenges = await generateChallengesFromFitbitData(user, recentData);
        suggestions.push(...fitbitChallenges);
      }
    } catch (error) {
      console.error('Error generating Fitbit-based challenges:', error);
      // Continue without Fitbit challenges if there's an error
    }

    // Return top suggestions, avoiding duplicates
    return deduplicateChallenges(suggestions).slice(0, limit);
  } catch (error) {
    console.error('Error suggesting challenges:', error);
    return generateStarterChallenges();
  }
}

/**
 * Analyze goal performance to identify improvement areas
 */
function analyzeGoalPerformance(goal, healthData) {
  const goalData = healthData.filter(data => {
    // Match data based on goal type
    switch (goal.type) {
      case 'steps':
        return data.steps !== undefined;
      case 'distance':
        return data.distance !== undefined;
      case 'water':
        return data.waterIntake !== undefined;
      case 'sleep':
        return data.sleep?.duration !== undefined;
      default:
        return true;
    }
  });

  let totalValue = 0;
  let daysMet = 0;

  goalData.forEach(data => {
    let value = 0;
    switch (goal.type) {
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
    }

    totalValue += value;
    if (value >= goal.target) {
      daysMet++;
    }
  });

  const avgValue = goalData.length > 0 ? totalValue / goalData.length : 0;
  const avgProgress = goal.target > 0 ? avgValue / goal.target : 0;
  const consistency = goalData.length > 0 ? daysMet / goalData.length : 0;

  return {
    avgValue,
    avgProgress,
    consistency,
    daysMet,
    totalDays: goalData.length,
    needsImprovement: avgProgress < 0.8 || consistency < 0.5
  };
}

/**
 * Generate a challenge suggestion based on a goal
 */
function generateChallengeFromGoal(goal, analysis) {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setHours(0, 0, 0, 0);

  // 7-day challenge to build consistency
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);
  endDate.setHours(23, 59, 59, 999);

  const challengeTarget = Math.max(goal.target * 0.8, goal.target - (goal.target * 0.2));
  
  let title = '';
  let description = '';
  let completionCriteria = 'daily-consistency';
  let requiredDays = 5; // Meet target 5 out of 7 days

  switch (goal.type) {
    case 'steps':
      title = `7-Day Step Streak Challenge`;
      description = `Walk ${challengeTarget.toLocaleString()} steps daily for 5 days to build consistency toward your goal of ${goal.target.toLocaleString()} steps`;
      break;
    case 'water':
      title = `Hydration Consistency Challenge`;
      description = `Drink ${challengeTarget}ml of water daily for 5 days`;
      break;
    case 'sleep':
      title = `Sleep Quality Challenge`;
      description = `Get ${challengeTarget} hours of sleep for 5 out of 7 days`;
      break;
    case 'distance':
      title = `Distance Milestone Challenge`;
      description = `Cover ${challengeTarget}km daily for 5 days`;
      break;
    default:
      title = `7-Day ${goal.type} Challenge`;
      description = `Meet your daily target of ${challengeTarget} for 5 out of 7 days`;
  }

  return {
    title,
    description,
    challengeType: 'individual',
    metric: goal.type,
    targetValue: challengeTarget,
    targetFrequency: 'daily',
    startDate,
    endDate,
    source: 'goal-based',
    relatedGoalId: goal._id,
    completionCriteria,
    requiredDays,
    reward: {
      points: 100,
      badge: `${goal.type}-challenge-badge`,
      title: `${goal.type} Challenger`
    }
  };
}

/**
 * Generate challenges based on Fitbit data patterns
 */
async function generateChallengesFromFitbitData(user, recentData) {
  const challenges = [];

  try {
    // Analyze steps pattern
    const avgSteps = recentData.reduce((sum, d) => sum + (d.steps || 0), 0) / Math.max(recentData.length, 1);
    if (avgSteps < 8000 && recentData.length >= 3) {
      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 6);

      challenges.push({
        title: '10K Steps Daily Challenge',
        description: 'Based on your Fitbit data, try hitting 10,000 steps daily for a week',
        challengeType: 'individual',
        metric: 'steps',
        targetValue: 10000,
        targetFrequency: 'daily',
        startDate,
        endDate,
        source: 'system',
        completionCriteria: 'daily-consistency',
        requiredDays: 5,
        reward: {
          points: 150,
          badge: 'fitbit-step-master',
          title: 'Fitbit Step Master'
        }
      });
    }

    // Analyze sleep pattern
    const avgSleep = recentData.reduce((sum, d) => sum + (d.sleep?.duration || 0), 0) / Math.max(recentData.length, 1);
    if (avgSleep < 7 && recentData.length >= 3) {
      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 6);

      challenges.push({
        title: '8-Hour Sleep Challenge',
        description: 'Improve your sleep quality by aiming for 8 hours nightly',
        challengeType: 'individual',
        metric: 'sleep',
        targetValue: 8,
        targetFrequency: 'daily',
        startDate,
        endDate,
        source: 'system',
        completionCriteria: 'daily-consistency',
        requiredDays: 5,
        reward: {
          points: 120,
          badge: 'sleep-improver',
          title: 'Sleep Improver'
        }
      });
    }
  } catch (error) {
    console.error('Error analyzing Fitbit data for challenges:', error);
  }

  return challenges;
}

/**
 * Generate starter challenges for users without goals
 */
function generateStarterChallenges() {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setHours(0, 0, 0, 0);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 6);

  return [
    {
      title: 'First Steps Challenge',
      description: 'Start your fitness journey by walking 5,000 steps daily for 5 days',
      challengeType: 'individual',
      metric: 'steps',
      targetValue: 5000,
      targetFrequency: 'daily',
      startDate,
      endDate,
      source: 'system',
      completionCriteria: 'daily-consistency',
      requiredDays: 5,
      reward: {
        points: 50,
        badge: 'first-steps',
        title: 'First Steps Champion'
      }
    },
    {
      title: 'Hydration Kickstart',
      description: 'Drink 1.5L of water daily for 5 days',
      challengeType: 'individual',
      metric: 'water',
      targetValue: 1500,
      targetFrequency: 'daily',
      startDate,
      endDate,
      source: 'system',
      completionCriteria: 'daily-consistency',
      requiredDays: 5,
      reward: {
        points: 50,
        badge: 'hydration-starter',
        title: 'Hydration Starter'
      }
    }
  ];
}

/**
 * Remove duplicate challenge suggestions
 */
function deduplicateChallenges(challenges) {
  const seen = new Set();
  return challenges.filter(challenge => {
    const key = `${challenge.metric}-${challenge.targetValue}-${challenge.startDate}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

module.exports = {
  suggestChallengesForUser,
  analyzeGoalPerformance,
  generateChallengeFromGoal
};