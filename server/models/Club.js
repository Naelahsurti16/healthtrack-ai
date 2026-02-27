const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  // Club Identity
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['yoga', 'running', 'cycling', 'swimming', 'gym', 'wellness', 'meditation', 'nutrition', 'fitness', 'other'],
    required: true,
    default: 'fitness'
  },
  icon: {
    type: String,
    default: '🏃'
  },
  
  // Club Admin/Creator
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Club Members
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    contribution: {
      type: Number,
      default: 0
    }
  }],
  
  // Club Privacy
  isPrivate: {
    type: Boolean,
    default: false
  },
  inviteCode: {
    type: String,
    unique: true,
    sparse: true
  },
  
  // Club Stats (aggregated)
  totalMembers: {
    type: Number,
    default: 1
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  totalPosts: {
    type: Number,
    default: 0
  },
  
  // Club Leaderboard (linked)
  leaderboardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Leaderboard',
    default: null
  },
  
  // Metadata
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

clubSchema.index({ createdBy: 1 });
clubSchema.index({ 'members.userId': 1 });
clubSchema.index({ inviteCode: 1 });
clubSchema.index({ category: 1 });

// Method to generate invite code
clubSchema.methods.generateInviteCode = function() {
  this.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  return this.inviteCode;
};

// Method to add member
clubSchema.methods.addMember = function(userId, role = 'member') {
  const existingMember = this.members.find(m => m.userId.toString() === userId.toString());
  if (existingMember) {
    return false;
  }
  
  this.members.push({
    userId,
    role,
    joinedAt: new Date(),
    contribution: 0
  });
  this.totalMembers = this.members.length;
  return true;
};

// Method to remove member
clubSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(m => m.userId.toString() !== userId.toString());
  this.totalMembers = this.members.length;
};

module.exports = mongoose.model('Club', clubSchema);
