const mongoose = require('mongoose');

const clubActivitySchema = new mongoose.Schema({
  clubId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  activityType: {
    type: String,
    enum: ['workout', 'challenge', 'meetup', 'event', 'workshop', 'other'],
    default: 'workout'
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  startTime: {
    type: String, // e.g., "09:00"
    required: false
  },
  endTime: {
    type: String, // e.g., "10:00"
    required: false
  },
  location: {
    type: String,
    default: null
  },
  isOnline: {
    type: Boolean,
    default: false
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['going', 'interested', 'not-going'],
      default: 'interested'
    }
  }],
  maxParticipants: {
    type: Number,
    default: null // null means unlimited
  },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

clubActivitySchema.index({ clubId: 1, scheduledDate: 1 });
clubActivitySchema.index({ status: 1, scheduledDate: 1 });

module.exports = mongoose.model('ClubActivity', clubActivitySchema);
