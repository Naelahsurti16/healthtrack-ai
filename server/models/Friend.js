const mongoose = require('mongoose');

const friendSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  friendId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'blocked'],
    default: 'pending'
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  acceptedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

friendSchema.index({ userId: 1, friendId: 1 }, { unique: true });
friendSchema.index({ friendId: 1, status: 1 });
friendSchema.index({ userId: 1, status: 1 });

friendSchema.pre('save', function(next) {
  if (this.userId.toString() === this.friendId.toString()) {
    const error = new Error('Cannot add yourself as a friend');
    return next(error);
  }
  next();
});

module.exports = mongoose.model('Friend', friendSchema);
