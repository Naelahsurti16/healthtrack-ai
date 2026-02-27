const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const HealthData = require('../models/HealthData');
const Leaderboard = require('../models/Leaderboard');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/healthtrack';

async function seedLeaderboardData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected for seeding');

    // Get all users
    const users = await User.find({});
    if (users.length === 0) {
      console.log('No users found. Please create users first.');
      return;
    }

    // Create sample health data for the past 7 days for all users
    const now = new Date();
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      dates.push(date);
    }

    console.log(`Creating sample health data for ${users.length} users...`);

    for (const user of users) {
      for (const date of dates) {
        // Check if data already exists
        const existing = await HealthData.findOne({
          userId: user._id,
          date: date
        });

        if (!existing) {
          // Generate random but realistic data
          const steps = Math.floor(Math.random() * 15000) + 3000; // 3000-18000 steps
          const distance = steps * 0.0008; // Approximate distance in km
          const calories = Math.floor(steps * 0.04) + 1500; // Calories based on steps
          const waterIntake = Math.floor(Math.random() * 2000) + 500; // 500-2500 ml
          const sleepDuration = Math.floor(Math.random() * 3) + 6; // 6-9 hours
          const activeMinutes = Math.floor(steps / 100) + Math.floor(Math.random() * 30);

          const healthData = new HealthData({
            userId: user._id,
            date: date,
            steps: steps,
            distance: distance,
            caloriesBurned: calories,
            waterIntake: waterIntake,
            sleep: {
              duration: sleepDuration,
              quality: ['good', 'fair', 'excellent'][Math.floor(Math.random() * 3)]
            },
            activeMinutes: activeMinutes,
            heartRate: {
              resting: Math.floor(Math.random() * 20) + 60,
              average: Math.floor(Math.random() * 30) + 70,
              max: Math.floor(Math.random() * 40) + 100
            }
          });

          await healthData.save();
        }
      }
    }

    console.log('Sample health data created!');

    // Create or update leaderboards with rankings
    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
    thisWeekStart.setHours(0, 0, 0, 0);

    const thisWeekEnd = new Date(thisWeekStart);
    thisWeekEnd.setDate(thisWeekEnd.getDate() + 7);

    const leaderboards = await Leaderboard.find({
      status: 'active',
      startDate: { $lte: now },
      endDate: { $gte: now }
    });

    if (leaderboards.length === 0) {
      // Create default leaderboards
      const defaultLeaderboards = [
        {
          name: 'Weekly Steps Leaderboard',
          description: 'Compete for the highest weekly step count',
          type: 'activity',
          metric: 'steps',
          period: 'weekly',
          scope: 'global',
          startDate: thisWeekStart,
          endDate: thisWeekEnd
        },
        {
          name: 'Weekly Consistency Challenge',
          description: 'Most consistent daily activity',
          type: 'consistency',
          metric: 'steps',
          period: 'weekly',
          scope: 'global',
          startDate: thisWeekStart,
          endDate: thisWeekEnd
        }
      ];

      for (const lbData of defaultLeaderboards) {
        const leaderboard = new Leaderboard(lbData);
        await leaderboard.save();
        leaderboards.push(leaderboard);
      }
    }

    // Update rankings for all active leaderboards
    console.log(`Updating ${leaderboards.length} leaderboards...`);

    for (const leaderboard of leaderboards) {
      const eligibleUsers = await User.find({
        'privacy.leaderboardVisibility': { $in: ['public', 'friends'] }
      });

      const entries = [];
      
      for (const user of eligibleUsers) {
        const healthData = await HealthData.find({
          userId: user._id,
          date: { $gte: leaderboard.startDate, $lte: leaderboard.endDate }
        });

        let score = 0;
        if (leaderboard.type === 'activity') {
          switch (leaderboard.metric) {
            case 'steps':
              score = healthData.reduce((sum, d) => sum + (d.steps || 0), 0);
              break;
            case 'distance':
              score = healthData.reduce((sum, d) => sum + (d.distance || 0), 0);
              break;
            case 'calories':
              score = healthData.reduce((sum, d) => sum + (d.caloriesBurned || 0), 0);
              break;
            case 'active-minutes':
              score = healthData.reduce((sum, d) => sum + (d.activeMinutes || 0), 0);
              break;
          }
        } else if (leaderboard.type === 'consistency') {
          const targetValue = leaderboard.metric === 'steps' ? 10000 : 2000;
          score = healthData.filter(d => {
            if (leaderboard.metric === 'steps') return (d.steps || 0) >= targetValue;
            if (leaderboard.metric === 'water') return (d.waterIntake || 0) >= targetValue;
            return true;
          }).length;
        }

        if (score > 0) {
          const displayName = user.privacy?.displayName || (user.privacy?.showRealName ? user.name : 'User');
          entries.push({
            userId: user._id,
            score: score,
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

      leaderboard.entries = entries;
      await leaderboard.save();
      console.log(`Updated ${leaderboard.name}: ${entries.length} entries`);
    }

    console.log('✅ Leaderboard data seeded successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
}

seedLeaderboardData();
