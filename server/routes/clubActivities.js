const express = require('express');
const { body, validationResult } = require('express-validator');
const ClubActivity = require('../models/ClubActivity');
const Club = require('../models/Club');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/club-activities/club/:clubId
// @desc    Get activities for a specific club
// @access  Private
router.get('/club/:clubId', auth, async (req, res) => {
  try {
    const { status, upcoming } = req.query;
    let query = { clubId: req.params.clubId };
    
    if (status) {
      query.status = status;
    }
    
    if (upcoming === 'true') {
      query.scheduledDate = { $gte: new Date() };
      query.status = { $in: ['upcoming', 'ongoing'] };
    }
    
    const activities = await ClubActivity.find(query)
      .populate('createdBy', 'name privacy.displayName privacy.showRealName')
      .populate('participants.userId', 'name privacy.displayName privacy.showRealName')
      .sort({ scheduledDate: 1 })
      .limit(50);
    
    res.json(activities);
  } catch (error) {
    console.error('Get club activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/club-activities
// @desc    Create a new club activity
// @access  Private
router.post('/', auth, [
  body('clubId').notEmpty().withMessage('Club ID is required'),
  body('title').notEmpty().trim().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('scheduledDate').isISO8601().withMessage('Valid date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { clubId, title, description, activityType, scheduledDate, startTime, endTime, location, isOnline, maxParticipants } = req.body;
    
    // Verify user is member of the club
    const club = await Club.findById(clubId);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    
    const isMember = club.members.some(m => m.userId.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(403).json({ message: 'You must be a member of the club to create activities' });
    }
    
    const activity = new ClubActivity({
      clubId,
      createdBy: req.user._id,
      title,
      description,
      activityType: activityType || 'workout',
      scheduledDate,
      startTime,
      endTime,
      location,
      isOnline: isOnline || false,
      maxParticipants,
      status: scheduledDate > new Date() ? 'upcoming' : 'ongoing'
    });
    
    await activity.save();
    
    const populatedActivity = await ClubActivity.findById(activity._id)
      .populate('createdBy', 'name privacy.displayName privacy.showRealName')
      .populate('clubId', 'name category icon');
    
    res.status(201).json(populatedActivity);
  } catch (error) {
    console.error('Create club activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/club-activities/:id/join
// @desc    Join a club activity
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const { status } = req.body; // 'going', 'interested', 'not-going'
    const activity = await ClubActivity.findById(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    
    // Check if already a participant
    const existingParticipant = activity.participants.find(
      p => p.userId.toString() === req.user._id.toString()
    );
    
    if (existingParticipant) {
      existingParticipant.status = status || 'interested';
      existingParticipant.joinedAt = new Date();
    } else {
      // Check max participants
      if (activity.maxParticipants && activity.participants.length >= activity.maxParticipants) {
        return res.status(400).json({ message: 'Activity is full' });
      }
      
      activity.participants.push({
        userId: req.user._id,
        status: status || 'interested',
        joinedAt: new Date()
      });
    }
    
    await activity.save();
    
    const populatedActivity = await ClubActivity.findById(activity._id)
      .populate('participants.userId', 'name privacy.displayName privacy.showRealName');
    
    res.json({ message: 'Joined activity', activity: populatedActivity });
  } catch (error) {
    console.error('Join activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/club-activities/:id
// @desc    Update club activity
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const activity = await ClubActivity.findById(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    
    // Only creator or club admin can update
    if (activity.createdBy.toString() !== req.user._id.toString()) {
      const club = await Club.findById(activity.clubId);
      const isAdmin = club.members.some(m => 
        m.userId.toString() === req.user._id.toString() && m.role === 'admin'
      );
      
      if (!isAdmin) {
        return res.status(403).json({ message: 'Unauthorized' });
      }
    }
    
    Object.assign(activity, req.body);
    await activity.save();
    
    res.json({ message: 'Activity updated', activity });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/club-activities/:id
// @desc    Delete club activity
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const activity = await ClubActivity.findById(req.params.id);
    
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    
    // Only creator or club admin can delete
    if (activity.createdBy.toString() !== req.user._id.toString()) {
      const club = await Club.findById(activity.clubId);
      const isAdmin = club.members.some(m => 
        m.userId.toString() === req.user._id.toString() && m.role === 'admin'
      );
      
      if (!isAdmin) {
        return res.status(403).json({ message: 'Unauthorized' });
      }
    }
    
    await activity.deleteOne();
    res.json({ message: 'Activity deleted' });
  } catch (error) {
    console.error('Delete activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
