const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  age: {
    type: Number,
    min: 1,
    max: 150
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say']
  },
  height: {
    type: Number, // in cm
    min: 0
  },
  weight: {
    type: Number, // in kg
    min: 0
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extremely-active'],
    default: 'moderately-active'
  },
  goals: {
    type: [String],
    default: []
  },
  // Fitbit Integration
  fitbit: {
    accessToken: String,
    refreshToken: String,
    expiresAt: Date,
    userId: String, // Fitbit user ID
    connected: { type: Boolean, default: false },
    lastSync: Date,
    authState: String // For OAuth state verification
  },
  // Gamification & Social (additive, doesn't affect existing data)
  gamification: {
    points: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    totalBadges: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 }
  },
  // Privacy & Social Settings
  privacy: {
    leaderboardVisibility: { type: String, enum: ['public', 'friends', 'private'], default: 'public' },
    profileVisibility: { type: String, enum: ['public', 'friends', 'private'], default: 'public' },
    showRealName: { type: Boolean, default: true },
    displayName: { type: String, default: null }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure gamification and privacy fields have defaults for existing users
userSchema.pre('save', function(next) {
  if (!this.gamification) {
    this.gamification = {
      points: 0,
      level: 1,
      totalBadges: 0,
      currentStreak: 0,
      longestStreak: 0
    };
  }
  if (!this.privacy) {
    this.privacy = {
      leaderboardVisibility: 'public',
      profileVisibility: 'public',
      showRealName: true,
      displayName: null
    };
  }
  next();
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
