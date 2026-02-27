const mongoose = require('mongoose');

const healthPostSchema = new mongoose.Schema({
  // Post Author
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Post Content
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  
  // Post Type
  type: {
    type: String,
    enum: ['achievement', 'milestone', 'motivation', 'workout', 'progress', 'tip', 'question'],
    default: 'achievement'
  },
  
  // Attached Media/Stats (non-sensitive aggregated data only)
  attachedData: {
    metric: String, // e.g., 'steps', 'distance', 'badge'
    value: Number, // Aggregated value only (e.g., total steps, not individual data points)
    achievement: String, // e.g., 'Completed 10K steps!'
    badge: String // Badge icon/name if related to achievement
  },
  // Image attachment
  imageUrl: {
    type: String,
    default: null
  },
  
  // Club/Topic (if posted to a club)
  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    default: null
  },
  
  // Engagement
  likes: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    likedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  comments: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    commentedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Visibility
  isPublic: {
    type: Boolean,
    default: true
  },
  visibility: {
    type: String,
    enum: ['public', 'friends', 'club', 'private'],
    default: 'public'
  },
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
healthPostSchema.index({ userId: 1, createdAt: -1 });
healthPostSchema.index({ clubId: 1, createdAt: -1 });
healthPostSchema.index({ type: 1, createdAt: -1 });
healthPostSchema.index({ visibility: 1, createdAt: -1 });
healthPostSchema.index({ isPublic: 1, createdAt: -1 });

// TTL index - auto-delete posts older than 90 days (optional, can be removed)
// healthPostSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

module.exports = mongoose.model('HealthPost', healthPostSchema);
