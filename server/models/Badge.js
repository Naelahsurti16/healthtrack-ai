const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  badgeType: {
    type: String,
    required: true,
    enum: [
      'first-steps', 'step-master', 'distance-champion', 'calorie-burner',
      'hydration-hero', 'sleep-guru', 'workout-warrior', 'streak-master',
      'goal-achiever', 'goal-milestone-5', 'goal-milestone-10', 'goal-perfectionist',
      'steps-goal-badge', 'distance-goal-badge', 'water-goal-badge', 'sleep-goal-badge', 'calories-goal-badge',
      'heart-healthy', 'meditation-master', 'consistency-king'
    ]
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  icon: String,
  earnedAt: {
    type: Date,
    default: Date.now
  }
});

badgeSchema.index({ userId: 1, earnedAt: -1 });

module.exports = mongoose.model('Badge', badgeSchema);
