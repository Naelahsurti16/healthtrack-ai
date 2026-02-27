const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema({
  // Challenge Identity
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  challengeType: {
    type: String,
    enum: ['individual', 'social', 'streak', 'consistency', 'milestone'],
    required: true,
    default: 'individual'
  },
  
  // Challenge Metrics
  metric: {
    type: String,
    enum: ['steps', 'distance', 'calories', 'water', 'sleep', 'workout', 'heart-rate', 'meditation'],
    required: true
  },
  targetValue: {
    type: Number,
    required: true,
    min: 0
  },
  targetFrequency: {
    type: String,
    enum: ['daily', 'total', 'average'],
    default: 'daily'
  },
  
  // Time Constraints (Required for Challenges)
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  
  // Challenge Source
  source: {
    type: String,
    enum: ['system', 'user-created', 'goal-based'],
    default: 'system'
  },
  relatedGoalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Goal',
    default: null
  },
  
  // Social Features (for social challenges)
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: {
      type: Date,
      default: null
    }
  }],
  
  // Rewards
  reward: {
    points: {
      type: Number,
      default: 0,
      min: 0
    },
    badge: {
      type: String,
      default: null
    },
    title: String
  },
  
  // Challenge Status
  status: {
    type: String,
    enum: ['upcoming', 'active', 'completed', 'expired'],
    default: 'upcoming'
  },
  
  // Completion Criteria
  completionCriteria: {
    type: String,
    enum: ['target-value', 'daily-consistency', 'streak', 'average'],
    default: 'target-value'
  },
  requiredDays: {
    type: Number,
    default: 1,
    min: 1
  }, // For streak/consistency challenges
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
challengeSchema.index({ status: 1, endDate: 1 });
challengeSchema.index({ 'participants.userId': 1, status: 1 });
challengeSchema.index({ relatedGoalId: 1 });
challengeSchema.index({ startDate: 1, endDate: 1 });

// Method to check if challenge is active
challengeSchema.methods.isActive = function() {
  const now = new Date();
  return this.startDate <= now && this.endDate >= now && this.status === 'active';
};

// Method to check if challenge is expired
challengeSchema.methods.isExpired = function() {
  return new Date() > this.endDate;
};

// Method to get remaining time
challengeSchema.methods.getRemainingTime = function() {
  const now = new Date();
  const remaining = this.endDate - now;
  return Math.max(0, remaining);
};

module.exports = mongoose.model('Challenge', challengeSchema);