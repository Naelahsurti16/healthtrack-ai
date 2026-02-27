const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Friend = require('../models/Friend');
const HealthPost = require('../models/HealthPost');
const Club = require('../models/Club');
const Leaderboard = require('../models/Leaderboard');
const HealthData = require('../models/HealthData');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/healthtrack';

async function seedSampleData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected for seeding sample data');

    const users = await User.find({});
    if (users.length === 0) {
      console.log('No users found. Please create at least 1 user account first by registering.');
      return;
    }
    
    // If only 1 user, we'll still create clubs and posts for that user
    if (users.length === 1) {
      console.log(`Found 1 user. Creating clubs and posts for this user...`);
    } else {
      console.log(`Found ${users.length} users. Creating friends, clubs, and posts...`);
    }

    console.log(`Found ${users.length} users. Seeding data...`);

    // 1. Create Friend Relationships (only if 2+ users)
    console.log('\n1. Creating friend relationships...');
    let friendPairs = [];
    if (users.length >= 2) {
      for (let i = 0; i < Math.min(users.length - 1, 10); i++) {
        for (let j = i + 1; j < Math.min(users.length, i + 3); j++) {
          friendPairs.push([users[i]._id, users[j]._id]);
        }
      }
    } else {
      console.log('  Skipping friend relationships (need at least 2 users)');
    }

    for (const [userId1, userId2] of friendPairs) {
      const existing = await Friend.findOne({
        $or: [
          { userId: userId1, friendId: userId2 },
          { userId: userId2, friendId: userId1 }
        ]
      });

      if (!existing) {
        const friend = new Friend({
          userId: userId1,
          friendId: userId2,
          status: 'accepted',
          requestedBy: userId1,
          acceptedAt: new Date()
        });
        await friend.save();
        console.log(`  Created friendship between ${users.find(u => u._id.toString() === userId1.toString())?.name} and ${users.find(u => u._id.toString() === userId2.toString())?.name}`);
      }
    }

    // 2. Create Clubs
    console.log('\n2. Creating clubs...');
    const clubCategories = [
      { name: 'Morning Runners Club', category: 'running', icon: '🏃', description: 'Early morning running enthusiasts' },
      { name: 'Yoga Warriors', category: 'yoga', icon: '🧘', description: 'Daily yoga practice community' },
      { name: 'Cycling Enthusiasts', category: 'cycling', icon: '🚴', description: 'Long distance cycling group' },
      { name: 'Fitness Fanatics', category: 'fitness', icon: '💪', description: 'Intense workout sessions' },
      { name: 'Wellness Circle', category: 'wellness', icon: '🌿', description: 'Holistic health and wellness' }
    ];

    const createdClubs = [];
    for (const clubData of clubCategories) {
      const existing = await Club.findOne({ name: clubData.name });
      if (!existing) {
        const club = new Club({
          ...clubData,
          createdBy: users[0]._id,
          members: [{ userId: users[0]._id, role: 'admin' }],
          totalMembers: 1,
          isPrivate: false
        });

        // Add random members
        const randomMembers = users.slice(1, Math.min(users.length, Math.floor(Math.random() * 5) + 2));
        for (const member of randomMembers) {
          club.addMember(member._id, 'member');
        }

        await club.save();
        createdClubs.push(club);
        console.log(`  Created club: ${club.name} with ${club.totalMembers} members`);
      } else {
        createdClubs.push(existing);
      }
    }

    // 3. Create Sample Posts
    console.log('\n3. Creating sample posts...');
    const postTypes = ['achievement', 'milestone', 'motivation', 'workout', 'progress', 'tip', 'question'];
    const postMessages = [
      'Just completed my first 10K run! 🎉',
      '30 days of consistent workouts - feeling stronger every day! 💪',
      'Morning yoga session complete. Starting the day right! 🧘',
      'Hit my step goal for the week! Walking towards better health 🚶',
      'Swimming laps at the pool - refreshing workout! 🏊',
      'Track your progress, celebrate small wins!',
      'Anyone else love early morning workouts?',
      'Meditation has transformed my stress levels ✨',
      'New personal best in cycling today! 🚴',
      'Hydration reminder: Drink more water! 💧',
      'Sleep quality improving with better routines 🌙',
      'Team workout sessions are the best motivation!'
    ];

    let postCount = 0;
    const numPosts = users.length >= 2 ? Math.min(users.length * 3, 30) : 15;
    for (let i = 0; i < numPosts; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      let randomClub = null;
      if (createdClubs.length > 0 && Math.random() > 0.5) {
        randomClub = createdClubs[Math.floor(Math.random() * createdClubs.length)];
        // Check if user is member of club, if not, make them a member
        const isMember = randomClub.members.some(m => m.userId.toString() === randomUser._id.toString());
        if (!isMember) {
          randomClub.addMember(randomUser._id, 'member');
          await randomClub.save();
        }
      }
      
      const randomType = postTypes[Math.floor(Math.random() * postTypes.length)];
      const randomMessage = postMessages[Math.floor(Math.random() * postMessages.length)];

      const postDate = new Date();
      postDate.setDate(postDate.getDate() - Math.floor(Math.random() * 7));
      postDate.setHours(Math.floor(Math.random() * 12), Math.floor(Math.random() * 60), 0, 0);

      const post = new HealthPost({
        userId: randomUser._id,
        content: randomMessage,
        type: randomType,
        clubId: randomClub ? randomClub._id : null,
        visibility: randomClub ? 'club' : 'public',
        isPublic: true,
        createdAt: postDate
      });

      // Add random likes (only if multiple users)
      if (users.length >= 2) {
        const numLikes = Math.floor(Math.random() * Math.min(users.length, 5)) + 1;
        const randomLikes = users.slice(0, numLikes);
        for (const liker of randomLikes) {
          if (liker._id.toString() !== randomUser._id.toString()) {
            post.likes.push({
              userId: liker._id,
              likedAt: postDate
            });
          }
        }
      }

      // Add random comments (only if multiple users)
      if (users.length >= 2 && Math.random() > 0.5) {
        const commentUser = users[Math.floor(Math.random() * users.length)];
        if (commentUser._id.toString() !== randomUser._id.toString()) {
          post.comments.push({
            userId: commentUser._id,
            content: ['Great job!', 'Keep it up!', 'Inspiring!', 'Well done!', 'Amazing progress!'][Math.floor(Math.random() * 5)],
            commentedAt: postDate
          });
        }
      }

      await post.save();
      postCount++;
      console.log(`  Created post ${postCount}: ${randomMessage.substring(0, 30)}...`);
    }

    // 4. Create Leaderboards with data
    console.log('\n4. Creating and populating leaderboards...');
    
    const now = new Date();
    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
    thisWeekStart.setHours(0, 0, 0, 0);
    const thisWeekEnd = new Date(thisWeekStart);
    thisWeekEnd.setDate(thisWeekEnd.getDate() + 7);

    // Get or create leaderboards
    let stepsLeaderboard = await Leaderboard.findOne({ name: 'Weekly Steps Leaderboard', period: 'weekly' });
    if (!stepsLeaderboard) {
      stepsLeaderboard = new Leaderboard({
        name: 'Weekly Steps Leaderboard',
        description: 'Compete for the highest weekly step count',
        type: 'activity',
        metric: 'steps',
        period: 'weekly',
        scope: 'global',
        startDate: thisWeekStart,
        endDate: thisWeekEnd
      });
      await stepsLeaderboard.save();
    }

    // Calculate scores for leaderboard
    const entries = [];
    for (const user of users) {
      if (user.privacy?.leaderboardVisibility === 'private') continue;

      const healthData = await HealthData.find({
        userId: user._id,
        date: { $gte: thisWeekStart, $lte: thisWeekEnd }
      });

      const totalSteps = healthData.reduce((sum, d) => sum + (d.steps || 0), 0);
      
      if (totalSteps > 0) {
        const displayName = user.privacy?.displayName || (user.privacy?.showRealName ? user.name : 'User');
        entries.push({
          userId: user._id,
          score: totalSteps,
          displayName: displayName,
          lastUpdated: new Date()
        });
      }
    }

    // Sort and assign ranks
    entries.sort((a, b) => b.score - a.score);
    entries.forEach((entry, index) => {
      entry.rank = index + 1;
      if (index === 0) entry.badge = '🥇';
      else if (index === 1) entry.badge = '🥈';
      else if (index === 2) entry.badge = '🥉';
    });

    stepsLeaderboard.entries = entries;
    await stepsLeaderboard.save();
    console.log(`  Updated Weekly Steps Leaderboard with ${entries.length} entries`);

    console.log('\n✅ Sample data seeding completed!');
    if (users.length >= 2) {
      console.log(`   - Friend relationships: ${friendPairs.length}`);
    }
    console.log(`   - Clubs: ${createdClubs.length}`);
    console.log(`   - Posts: ${postCount}`);
    console.log(`   - Leaderboard entries: ${entries.length}`);
    
  } catch (error) {
    console.error('Error seeding sample data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nMongoDB disconnected');
  }
}

seedSampleData();
