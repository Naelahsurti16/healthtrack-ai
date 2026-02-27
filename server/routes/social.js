const express = require('express');
const { body, validationResult } = require('express-validator');
const Friend = require('../models/Friend');
const Club = require('../models/Club');
const HealthPost = require('../models/HealthPost');
const User = require('../models/User');
const Badge = require('../models/Badge');
const Challenge = require('../models/Challenge');
const Goal = require('../models/Goal');
const HealthData = require('../models/HealthData');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/social/friends
// @desc    Get user's friends list and pending requests
// @access  Private
router.get('/friends', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const friends = await Friend.find({
      $or: [
        { userId, status: 'accepted' },
        { friendId: userId, status: 'accepted' }
      ]
    })
      .populate('userId', 'name privacy.displayName gamification')
      .populate('friendId', 'name privacy.displayName gamification')
      .sort({ acceptedAt: -1 });
    
    // Get pending friend requests (incoming - where current user is the receiver)
    const pendingIncoming = await Friend.find({
      friendId: userId,
      status: 'pending'
    })
      .populate('userId', 'name privacy.displayName privacy.showRealName gamification')
      .populate('requestedBy', 'name privacy.displayName')
      .sort({ createdAt: -1 });
    
    // Get pending outgoing requests (where current user sent the request)
    const pendingOutgoing = await Friend.find({
      userId: userId,
      status: 'pending'
    })
      .populate('friendId', 'name privacy.displayName privacy.showRealName gamification')
      .sort({ createdAt: -1 });
    
    const friendList = friends.map(f => {
      // Determine which user is the friend (the one that's not the current user)
      let friendUser;
      if (f.userId._id && f.userId._id.toString() === userId.toString()) {
        friendUser = f.friendId;
      } else if (f.friendId._id && f.friendId._id.toString() === userId.toString()) {
        friendUser = f.userId;
      } else {
        // Fallback: compare by string representation
        friendUser = f.userId.toString() === userId.toString() ? f.friendId : f.userId;
      }
      
      return {
        _id: f._id,
        friend: {
          _id: friendUser._id || friendUser,
          name: friendUser.name || friendUser,
          displayName: friendUser.privacy?.displayName || friendUser.name || 'User',
          points: friendUser.gamification?.points || 0,
          level: friendUser.gamification?.level || 1,
          totalBadges: friendUser.gamification?.totalBadges || 0
        },
        acceptedAt: f.acceptedAt
      };
    }).filter(f => {
      // Double-check: exclude if friend._id equals current user ID (shouldn't happen but safety check)
      const friendId = f.friend._id?.toString() || f.friend._id;
      return friendId !== userId.toString();
    });
    
    const pendingIncomingList = pendingIncoming.map(f => ({
      _id: f._id,
      user: {
        _id: f.userId._id,
        name: f.userId.name,
        displayName: f.userId.privacy?.displayName || (f.userId.privacy?.showRealName ? f.userId.name : 'User'),
        points: f.userId.gamification?.points || 0,
        level: f.userId.gamification?.level || 1,
        totalBadges: f.userId.gamification?.totalBadges || 0
      },
      createdAt: f.createdAt,
      requestedBy: f.requestedBy._id
    }));
    
    const pendingOutgoingList = pendingOutgoing.map(f => ({
      _id: f._id,
      user: {
        _id: f.friendId._id,
        name: f.friendId.name,
        displayName: f.friendId.privacy?.displayName || (f.friendId.privacy?.showRealName ? f.friendId.name : 'User'),
        points: f.friendId.gamification?.points || 0,
        level: f.friendId.gamification?.level || 1,
        totalBadges: f.friendId.gamification?.totalBadges || 0
      },
      createdAt: f.createdAt
    }));
    
    res.json({
      friends: friendList,
      pendingIncoming: pendingIncomingList,
      pendingOutgoing: pendingOutgoingList
    });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/social/friends/request
// @desc    Send friend request
// @access  Private
router.post('/friends/request', auth, [
  body('friendId').notEmpty().withMessage('Friend ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const userId = req.user._id;
    const { friendId } = req.body;
    
    const existing = await Friend.findOne({
      $or: [
        { userId, friendId },
        { userId: friendId, friendId: userId }
      ]
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Already friends or request pending' });
    }
    
    const friendRequest = new Friend({
      userId,
      friendId,
      status: 'pending',
      requestedBy: userId
    });
    
    await friendRequest.save();
    res.status(201).json({ message: 'Friend request sent', friendRequest });
  } catch (error) {
    console.error('Send friend request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/social/friends/accept/:id
// @desc    Accept friend request
// @access  Private
router.post('/friends/accept/:id', auth, async (req, res) => {
  try {
    const friendRequest = await Friend.findById(req.params.id);
    
    if (!friendRequest || friendRequest.friendId.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Friend request not found' });
    }
    
    if (friendRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request already processed' });
    }
    
    friendRequest.status = 'accepted';
    friendRequest.acceptedAt = new Date();
    await friendRequest.save();
    
    res.json({ message: 'Friend request accepted', friendRequest });
  } catch (error) {
    console.error('Accept friend request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/social/friends/:id
// @desc    Remove friend
// @access  Private
router.delete('/friends/:id', auth, async (req, res) => {
  try {
    const friend = await Friend.findById(req.params.id);
    
    if (!friend) {
      return res.status(404).json({ message: 'Friend relationship not found' });
    }
    
    if (friend.userId.toString() !== req.user._id.toString() && 
        friend.friendId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    await friend.deleteOne();
    res.json({ message: 'Friend removed' });
  } catch (error) {
    console.error('Remove friend error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/social/clubs
// @desc    Get clubs (user's clubs or public clubs)
// @access  Private
router.get('/clubs', auth, async (req, res) => {
  try {
    const { category, myClubs } = req.query;
    const userId = req.user._id;
    
    let query = {};
    if (category) query.category = category;
    if (myClubs === 'true') {
      query['members.userId'] = userId;
    } else {
      query.$or = [{ isPrivate: false }, { 'members.userId': userId }];
    }
    
    const clubs = await Club.find(query)
      .populate('createdBy', 'name privacy.displayName')
      .populate('leaderboardId', 'name type metric period')
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json(clubs);
  } catch (error) {
    console.error('Get clubs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/social/clubs
// @desc    Create a new club
// @access  Private
router.post('/clubs', auth, [
  body('name').notEmpty().trim().withMessage('Club name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').isIn(['yoga', 'running', 'cycling', 'swimming', 'gym', 'wellness', 'meditation', 'nutrition', 'fitness', 'other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const club = new Club({
      name: req.body.name,
      description: req.body.description,
      category: req.body.category,
      icon: req.body.icon || '🏃',
      createdBy: req.user._id,
      isPrivate: req.body.isPrivate || false,
      members: [{
        userId: req.user._id,
        role: 'admin',
        joinedAt: new Date()
      }],
      totalMembers: 1
    });
    
    if (club.isPrivate) {
      club.generateInviteCode();
    }
    
    await club.save();
    
    // Create club leaderboard if specified
    if (req.body.createLeaderboard) {
      const Leaderboard = require('../models/Leaderboard');
      const now = new Date();
      const nextWeek = new Date(now);
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      const leaderboard = new Leaderboard({
        name: `${club.name} Leaderboard`,
        description: `Weekly leaderboard for ${club.name}`,
        type: req.body.leaderboardType || 'activity',
        metric: req.body.leaderboardMetric || 'steps',
        period: 'weekly',
        scope: 'club',
        clubId: club._id,
        startDate: now,
        endDate: nextWeek
      });
      
      await leaderboard.save();
      club.leaderboardId = leaderboard._id;
      await club.save();
    }
    
    res.status(201).json(club);
  } catch (error) {
    console.error('Create club error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/social/clubs/:id/join
// @desc    Join a club
// @access  Private
router.post('/clubs/:id/join', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    
    if (club.isPrivate && club.inviteCode) {
      const { inviteCode } = req.body;
      if (inviteCode !== club.inviteCode) {
        return res.status(403).json({ message: 'Invalid invite code' });
      }
    }
    
    const added = club.addMember(req.user._id);
    if (!added) {
      return res.status(400).json({ message: 'Already a member' });
    }
    
    await club.save();
    res.json({ message: 'Joined club', club });
  } catch (error) {
    console.error('Join club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/social/clubs/:id/leave
// @desc    Leave a club
// @access  Private
router.delete('/clubs/:id/leave', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    
    // Check if user is a member
    const isMember = club.members.some(m => m.userId.toString() === req.user._id.toString());
    if (!isMember) {
      return res.status(400).json({ message: 'You are not a member of this club' });
    }
    
    // Don't allow leaving if user is the only admin
    const adminMembers = club.members.filter(m => m.role === 'admin');
    const userIsAdmin = club.members.some(m => 
      m.userId.toString() === req.user._id.toString() && m.role === 'admin'
    );
    
    if (userIsAdmin && adminMembers.length === 1 && club.members.length > 1) {
      return res.status(400).json({ message: 'Cannot leave club. Please assign another admin first.' });
    }
    
    // Remove member
    club.removeMember(req.user._id);
    await club.save();
    
    res.json({ message: 'Left club successfully' });
  } catch (error) {
    console.error('Leave club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/social/posts
// @desc    Get health posts (feed)
// @access  Private
router.get('/posts', auth, async (req, res) => {
  try {
    const { clubId, type, limit = 20 } = req.query;
    const userId = req.user._id;
    
    // Get friend IDs
    const friends = await Friend.find({
      $or: [
        { userId, status: 'accepted' },
        { friendId: userId, status: 'accepted' }
      ]
    });
    const friendIds = friends.map(f => 
      f.userId.toString() === userId.toString() ? f.friendId : f.userId
    );
    friendIds.push(userId);
    
    // Build query
    let query = {
      isPublic: true
    };
    
    if (clubId) {
      query.clubId = clubId;
      query.visibility = { $in: ['public', 'club'] };
    } else {
      query.$or = [
        { visibility: 'public' },
        { visibility: 'friends', userId: { $in: friendIds } },
        { userId: userId } // Own posts
      ];
    }
    
    if (type) query.type = type;
    
    const posts = await HealthPost.find(query)
      .populate('userId', 'name privacy.displayName privacy.showRealName gamification')
      .populate('clubId', 'name category icon')
      .populate('likes.userId', 'name privacy.displayName')
      .populate('comments.userId', 'name privacy.displayName')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    // Format for privacy (only show display names)
    const formattedPosts = posts.map(post => ({
      ...post.toObject(),
      authorName: post.userId?.privacy?.displayName || 
                 (post.userId?.privacy?.showRealName ? post.userId?.name : 'User'),
      likesCount: post.likes.length,
      commentsCount: post.comments.length,
      isLiked: post.likes.some(l => l.userId._id.toString() === userId.toString())
    }));
    
    res.json(formattedPosts);
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/social/posts
// @desc    Create a health post
// @access  Private
router.post('/posts', auth, [
  body('content').notEmpty().trim().isLength({ max: 500 }).withMessage('Content required (max 500 chars)'),
  body('type').optional().isIn(['achievement', 'milestone', 'motivation', 'workout', 'progress', 'tip', 'question'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const post = new HealthPost({
      userId: req.user._id,
      content: req.body.content,
      type: req.body.type || 'achievement',
      attachedData: req.body.attachedData || null,
      imageUrl: req.body.imageUrl || null, // Image URL from upload
      clubId: req.body.clubId || null,
      visibility: req.body.visibility || (req.body.clubId ? 'club' : 'public'),
      isPublic: req.body.visibility !== 'private'
    });
    
    await post.save();
    
    // Update club stats if posted to club
    if (post.clubId) {
      await Club.findByIdAndUpdate(post.clubId, { $inc: { totalPosts: 1 } });
    }
    
    // Award points for posting (optional gamification)
    if (req.user.gamification) {
      req.user.gamification.points = (req.user.gamification.points || 0) + 10;
      await req.user.save();
    }
    
    const populatedPost = await HealthPost.findById(post._id)
      .populate('userId', 'name privacy.displayName privacy.showRealName')
      .populate('clubId', 'name category icon');
    
    res.status(201).json(populatedPost);
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/social/posts/:id/like
// @desc    Like/unlike a post
// @access  Private
router.post('/posts/:id/like', auth, async (req, res) => {
  try {
    const post = await HealthPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const userId = req.user._id;
    const existingLike = post.likes.find(l => l.userId.toString() === userId.toString());
    
    if (existingLike) {
      // Unlike
      post.likes = post.likes.filter(l => l.userId.toString() !== userId.toString());
    } else {
      // Like
      post.likes.push({
        userId,
        likedAt: new Date()
      });
    }
    
    await post.save();
    res.json({ message: existingLike ? 'Post unliked' : 'Post liked', likesCount: post.likes.length });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/social/posts/:id/comment
// @desc    Add comment to a post
// @access  Private
router.post('/posts/:id/comment', auth, [
  body('content').notEmpty().trim().isLength({ max: 200 }).withMessage('Comment required (max 200 chars)')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const post = await HealthPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    post.comments.push({
      userId: req.user._id,
      content: req.body.content,
      commentedAt: new Date()
    });
    
    await post.save();
    
    const newComment = post.comments[post.comments.length - 1];
    await newComment.populate('userId', 'name privacy.displayName privacy.showRealName');
    
    res.status(201).json({ message: 'Comment added', comment: newComment });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/social/friends/recommendations
// @desc    Get friend recommendations based on similar activity/interests
// @access  Private
router.get('/friends/recommendations', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get all friend relationships (accepted, pending, etc.)
    const allFriendRelations = await Friend.find({
      $or: [
        { userId: userId },
        { friendId: userId }
      ]
    });
    
    // Collect all user IDs to exclude (friends, pending requests, blocked, etc.)
    const excludedIds = new Set();
    excludedIds.add(userId.toString()); // Exclude self
    
    allFriendRelations.forEach(f => {
      const otherUserId = f.userId.toString() === userId.toString() 
        ? f.friendId.toString() 
        : f.userId.toString();
      excludedIds.add(otherUserId); // Exclude anyone with any relationship status
    });
    
    // Find users with similar activity (same clubs, similar goals, etc.)
    const user = await User.findById(userId);
    const userClubs = await Club.find({ 'members.userId': userId });
    const clubMemberIds = userClubs.flatMap(c => c.members.map(m => m.userId.toString()))
      .filter(id => !excludedIds.has(id)); // Filter out excluded IDs
    
    // If no club members available, get all users (excluding excluded ones)
    let potentialFriends;
    if (clubMemberIds.length > 0) {
      potentialFriends = await User.find({
        _id: { $in: clubMemberIds },
        'privacy.profileVisibility': { $in: ['public', 'friends'] }
      })
        .select('name privacy.displayName privacy.showRealName gamification')
        .limit(10);
    } else {
      // Fallback: get any users not in excluded list
      potentialFriends = await User.find({
        _id: { $nin: Array.from(excludedIds) },
        'privacy.profileVisibility': { $in: ['public', 'friends'] }
      })
        .select('name privacy.displayName privacy.showRealName gamification')
        .limit(10);
    }
    
    // Enrich with club info
    const recommendations = await Promise.all(potentialFriends.map(async (user) => {
      const sharedClubs = await Club.find({
        'members.userId': { $all: [userId, user._id] }
      }).select('name category icon');
      
      return {
        _id: user._id,
        name: user.name,
        displayName: user.privacy?.displayName || (user.privacy?.showRealName ? user.name : 'User'),
        points: user.gamification?.points || 0,
        level: user.gamification?.level || 1,
        sharedClubs: sharedClubs.map(c => ({ name: c.name, category: c.category, icon: c.icon }))
      };
    }));
    
    res.json(recommendations);
  } catch (error) {
    console.error('Get friend recommendations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/social/activity-feed
// @desc    Get activity feed (achievements, badges, challenges)
// @access  Private
router.get('/activity-feed', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20 } = req.query;
    
    // Get friend IDs
    const friends = await Friend.find({
      $or: [
        { userId, status: 'accepted' },
        { friendId: userId, status: 'accepted' }
      ]
    });
    const friendIds = friends.map(f => 
      f.userId.toString() === userId.toString() ? f.friendId : f.userId
    );
    friendIds.push(userId);
    
    // Get recent achievements from friends
    const activities = [];
    
    // Badges earned
    const recentBadges = await Badge.find({
      userId: { $in: friendIds }
    })
      .populate('userId', 'name privacy.displayName privacy.showRealName')
      .sort({ earnedAt: -1 })
      .limit(10);
    
    recentBadges.forEach(badge => {
      activities.push({
        type: 'badge-earned',
        userId: badge.userId._id,
        userName: badge.userId.privacy?.displayName || 
                 (badge.userId.privacy?.showRealName ? badge.userId.name : 'User'),
        title: `${badge.name}`,
        description: badge.description,
        icon: badge.icon,
        timestamp: badge.earnedAt
      });
    });
    
    // Challenges completed
    const completedChallenges = await Challenge.find({
      'participants.userId': { $in: friendIds },
      'participants.completed': true
    })
      .populate('participants.userId', 'name privacy.displayName privacy.showRealName')
      .sort({ updatedAt: -1 })
      .limit(10);
    
    completedChallenges.forEach(challenge => {
      const participant = challenge.participants.find(p => 
        friendIds.includes(p.userId.toString()) && p.completed
      );
      if (participant) {
        const user = participant.userId;
        activities.push({
          type: 'challenge-completed',
          userId: user._id,
          userName: user.privacy?.displayName || (user.privacy?.showRealName ? user.name : 'User'),
          title: `Completed Challenge: ${challenge.title}`,
          description: challenge.description,
          icon: '🏆',
          timestamp: participant.completedAt
        });
      }
    });
    
    // Sort by timestamp and limit
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const limitedActivities = activities.slice(0, parseInt(limit));
    
    res.json(limitedActivities);
  } catch (error) {
    console.error('Get activity feed error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/social/privacy
// @desc    Update privacy settings
// @access  Private
router.put('/privacy', auth, [
  body('leaderboardVisibility').optional().isIn(['public', 'friends', 'private']),
  body('profileVisibility').optional().isIn(['public', 'friends', 'private']),
  body('showRealName').optional().isBoolean(),
  body('displayName').optional().isString().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (!user.privacy) {
      user.privacy = {
        leaderboardVisibility: 'public',
        profileVisibility: 'public',
        showRealName: true,
        displayName: null
      };
    }
    
    if (req.body.leaderboardVisibility) {
      user.privacy.leaderboardVisibility = req.body.leaderboardVisibility;
    }
    if (req.body.profileVisibility) {
      user.privacy.profileVisibility = req.body.profileVisibility;
    }
    if (req.body.showRealName !== undefined) {
      user.privacy.showRealName = req.body.showRealName;
    }
    if (req.body.displayName !== undefined) {
      user.privacy.displayName = req.body.displayName || null;
    }
    
    await user.save();
    res.json({ message: 'Privacy settings updated', privacy: user.privacy });
  } catch (error) {
    console.error('Update privacy error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
