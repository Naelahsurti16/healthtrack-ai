const mongoose = require('mongoose');

const leaderboardSchema = new mongoose.Schema({
  // Leaderboard Identity
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  
  // Leaderboard Type
  type: {
    type: String,
    enum: ['activity', 'consistency', 'improvement'],
    required: true
  },
  
  // Specific Metric
  metric: {
    type: String,
    enum: ['steps', 'distance', 'active-minutes', 'calories', 'water', 'sleep', 'streak', 'improvement'],
    required: true
  },
  
  // Time Period (determines reset frequency)
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    required: true,
    default: 'weekly'
  },
  
  // Scope (who can participate)
  scope: {
    type: String,
    enum: ['global', 'friends', 'club'],
    required: true,
    default: 'global'
  },
  
  // Time Boundaries
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'completed', 'reset'],
    default: 'active'
  },
  
  // Club ID (if club-based)
  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    default: null
  },
  
  // Entries (user rankings)
  entries: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rank: {
      type: Number,
      required: true,
      min: 1
    },
    score: {
      type: Number,
      required: true,
      default: 0
    },
    previousRank: Number,
    displayName: String,
    badge: String,
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastReset: {
    type: Date,
    default: Date.now
  },
  resetCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

leaderboardSchema.index({ type: 1, period: 1, status: 1 });
leaderboardSchema.index({ startDate: 1, endDate: 1 });
leaderboardSchema.index({ 'entries.userId': 1 });
leaderboardSchema.index({ clubId: 1 });

// Method to reset leaderboard
leaderboardSchema.methods.reset = async function() {
  this.entries = [];
  this.status = 'reset';
  this.resetCount += 1;
  this.lastReset = new Date();
  await this.save();
};

module.exports = mongoose.model('Leaderboard', leaderboardSchema);
