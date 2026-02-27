const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const cron = require('node-cron');
const User = require('./models/User');
const Goal = require('./models/Goal');
const Challenge = require('./models/Challenge');
const Leaderboard = require('./models/Leaderboard');
const Club = require('./models/Club');
const fitbitService = require('./services/fitbitService');
const HealthData = require('./models/HealthData');
const challengeSuggestion = require('./services/challengeSuggestion');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/health', require('./routes/health'));
app.use('/api/goals', require('./routes/goals'));
app.use('/api/challenges', require('./routes/challenges'));
app.use('/api/leaderboards', require('./routes/leaderboards'));
app.use('/api/social', require('./routes/social'));
app.use('/api/club-activities', require('./routes/clubActivities'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/medical', require('./routes/medical'));
app.use('/api/gamification', require('./routes/gamification'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/fitbit', require('./routes/fitbit'));
app.use('/api/nutrition', require('./routes/nutrition'));

// Make io available globally for routes
app.set('io', io);

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/healthtrack')
.then(() => console.log('MongoDB connected'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  console.error('Please ensure MongoDB is running or update MONGODB_URI in server/.env');
  console.error('You can use MongoDB Atlas (free): https://www.mongodb.com/cloud/atlas');
});

const PORT = process.env.PORT || 5000;
// Listen on all network interfaces (0.0.0.0) to allow mobile devices to connect
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Access from network: http://10.47.98.123:${PORT}`);
  console.log(`Access locally: http://localhost:${PORT}`);
});

// Automatic Fitbit data sync job (runs every hour)
cron.schedule('0 * * * *', async () => {
  try {
    console.log('Running automatic Fitbit sync job...');
    const users = await User.find({ 'fitbit.connected': true });
    
    for (const user of users) {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Sync Fitbit data
        const fitbitData = await fitbitService.syncFitbitData(user);
        
        // Update health data
        let healthData = await HealthData.findOne({ userId: user._id, date: today });
        if (!healthData) {
          healthData = new HealthData({ userId: user._id, date: today });
        }
        
        // Merge Fitbit data
        if (fitbitData.steps && fitbitData.steps > 0) {
          healthData.steps = Math.max(healthData.steps || 0, fitbitData.steps);
        }
        if (fitbitData.distance && fitbitData.distance > 0) {
          healthData.distance = Math.max(healthData.distance || 0, fitbitData.distance);
        }
        if (fitbitData.activeMinutes && fitbitData.activeMinutes > 0) {
          healthData.activeMinutes = Math.max(healthData.activeMinutes || 0, fitbitData.activeMinutes);
        }
        if (fitbitData.caloriesBurned && fitbitData.caloriesBurned > 0) {
          healthData.caloriesBurned = Math.max(healthData.caloriesBurned || 0, fitbitData.caloriesBurned);
        }
        if (fitbitData.waterIntake && fitbitData.waterIntake > 0) {
          healthData.waterIntake = Math.max(healthData.waterIntake || 0, fitbitData.waterIntake);
        }
        if (fitbitData.heartRate) {
          healthData.heartRate = fitbitData.heartRate;
        }
        if (fitbitData.sleep) {
          healthData.sleep = fitbitData.sleep;
        }
        
        await healthData.save();
        console.log(`Synced Fitbit data for user ${user._id}`);
      } catch (error) {
        console.error(`Error syncing Fitbit data for user ${user._id}:`, error.message);
      }
    }
    
    console.log(`Fitbit sync job completed. Synced ${users.length} users.`);
  } catch (error) {
    console.error('Error in Fitbit sync job:', error);
  }
});

// Daily job: Update goal progress and evaluate challenges (runs daily at midnight)
cron.schedule('0 0 * * *', async () => {
  try {
    console.log('Running daily goal progress and challenge evaluation job...');
    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    // Update goal progress for all active goals
    const activeGoals = await Goal.find({ status: 'active' });
    console.log(`Updating progress for ${activeGoals.length} active goals...`);

    for (const goal of activeGoals) {
      try {
        const healthData = await HealthData.findOne({
          userId: goal.userId,
          date: today
        });

        if (healthData) {
          let current = 0;
          switch (goal.type) {
            case 'steps':
              current = healthData.steps || 0;
              break;
            case 'distance':
              current = healthData.distance || 0;
              break;
            case 'calories':
              current = healthData.caloriesBurned || 0;
              break;
            case 'water':
              current = healthData.waterIntake || 0;
              break;
            case 'sleep':
              current = healthData.sleep?.duration || 0;
              break;
            case 'workout':
              current = healthData.workouts?.length || 0;
              break;
            case 'meditation':
              current = healthData.meditationMinutes || 0;
              break;
          }

          goal.current = current;
          goal.lastProgressUpdate = new Date();

          // Check if goal is completed (if it has an end date or frequency-based)
          if (goal.endDate && new Date() >= goal.endDate) {
            if (current >= goal.target) {
              goal.status = 'completed';
            } else {
              goal.status = 'failed';
            }
          } else if (!goal.endDate) {
            // Long-term goal: mark as completed if target is met, but keep it active
            // The user can manually complete or reset the goal
          }

          await goal.save();
        }
      } catch (error) {
        console.error(`Error updating goal ${goal._id}:`, error.message);
      }
    }

    // Evaluate active challenges
    const activeChallenges = await Challenge.find({
      status: { $in: ['active', 'upcoming'] },
      endDate: { $gte: today }
    });
    console.log(`Evaluating ${activeChallenges.length} active challenges...`);

    for (const challenge of activeChallenges) {
      try {
        // Update challenge status if needed
        if (challenge.startDate <= now && challenge.status === 'upcoming') {
          challenge.status = 'active';
        }

        // Check completion for each participant
        const ChallengeRoutes = require('./routes/challenges');
        for (const participant of challenge.participants) {
          if (!participant.completed) {
            // Calculate progress (reusing logic from routes)
            const healthData = await HealthData.find({
              userId: participant.userId,
              date: { $gte: challenge.startDate, $lte: now }
            }).sort({ date: 1 });

            // Simple completion check (can be enhanced)
            let totalValue = 0;
            let daysMet = 0;
            
            healthData.forEach(data => {
              let value = 0;
              switch (challenge.metric) {
                case 'steps': value = data.steps || 0; break;
                case 'distance': value = data.distance || 0; break;
                case 'calories': value = data.caloriesBurned || 0; break;
                case 'water': value = data.waterIntake || 0; break;
                case 'sleep': value = data.sleep?.duration || 0; break;
                case 'workout': value = data.workouts?.length || 0; break;
              }
              totalValue += value;
              if (value >= challenge.targetValue) daysMet++;
            });

            // Update participant progress
            if (challenge.targetFrequency === 'total') {
              participant.progress = totalValue;
            } else {
              participant.progress = daysMet;
            }

            // Check if challenge is complete
            const isComplete = challenge.targetFrequency === 'total'
              ? totalValue >= challenge.targetValue
              : daysMet >= challenge.requiredDays;

            if (isComplete && !participant.completed) {
              participant.completed = true;
              participant.completedAt = new Date();
              
              // Award rewards if challenge is completed
              if (challenge.reward.points > 0) {
                // Update user points (if you have a points system)
                // await User.findByIdAndUpdate(participant.userId, { $inc: { points: challenge.reward.points } });
              }
            }
          }
        }

        // Mark challenge as completed if all participants completed or expired
        if (now > challenge.endDate) {
          challenge.status = 'expired';
        }

        await challenge.save();
      } catch (error) {
        console.error(`Error evaluating challenge ${challenge._id}:`, error.message);
      }
    }

    console.log('Daily goal and challenge evaluation job completed.');
  } catch (error) {
    console.error('Error in daily goal/challenge job:', error);
  }
});

// Weekly job: Generate challenge suggestions based on goals and Fitbit data (runs every Monday)
cron.schedule('0 9 * * 1', async () => {
  try {
    console.log('Running weekly challenge suggestion job...');
    const users = await User.find({});
    
    for (const user of users) {
      try {
        const suggestions = await challengeSuggestion.suggestChallengesForUser(user._id, 3);
        // Store suggestions or notify users
        // For now, suggestions are generated on-demand via API
        console.log(`Generated ${suggestions.length} challenge suggestions for user ${user._id}`);
      } catch (error) {
        console.error(`Error generating suggestions for user ${user._id}:`, error.message);
      }
    }
    
    console.log('Weekly challenge suggestion job completed.');
  } catch (error) {
    console.error('Error in weekly challenge suggestion job:', error);
  }
});

// Daily job: Update leaderboard rankings (runs daily at 6 AM)
cron.schedule('0 6 * * *', async () => {
  try {
    console.log('Running daily leaderboard update job...');
    const now = new Date();
    
    const activeLeaderboards = await Leaderboard.find({
      status: 'active',
      startDate: { $lte: now },
      endDate: { $gte: now }
    });
    
    console.log(`Updating ${activeLeaderboards.length} active leaderboards...`);
    
    // Note: Full ranking logic is in routes/leaderboards.js
    // This job can trigger manual updates via the API endpoint
    // or use the same logic extracted to a service module
    
    console.log('Daily leaderboard update job completed (use API endpoint for full update).');
  } catch (error) {
    console.error('Error in daily leaderboard update job:', error);
  }
});

// Weekly job: Reset leaderboards and create new ones (runs Monday 12:01 AM)
cron.schedule('1 0 * * 1', async () => {
  try {
    console.log('Running weekly leaderboard reset job...');
    const now = new Date();
    
    // Reset weekly leaderboards that ended
    const expiredLeaderboards = await Leaderboard.find({
      status: 'active',
      period: 'weekly',
      endDate: { $lt: now }
    });
    
    for (const leaderboard of expiredLeaderboards) {
      await leaderboard.reset();
      console.log(`Reset leaderboard: ${leaderboard.name}`);
    }
    
    // Create new weekly leaderboards
    const nextWeekStart = new Date();
    nextWeekStart.setDate(nextWeekStart.getDate() + (1 + 7 - nextWeekStart.getDay()) % 7);
    nextWeekStart.setHours(0, 0, 0, 0);
    
    const nextWeekEnd = new Date(nextWeekStart);
    nextWeekEnd.setDate(nextWeekEnd.getDate() + 7);
    
    // Create default global leaderboards
    const defaultLeaderboards = [
      {
        name: 'Weekly Steps Leaderboard',
        description: 'Compete for the highest weekly step count',
        type: 'activity',
        metric: 'steps',
        period: 'weekly',
        scope: 'global',
        startDate: nextWeekStart,
        endDate: nextWeekEnd
      },
      {
        name: 'Weekly Consistency Challenge',
        description: 'Most consistent daily activity',
        type: 'consistency',
        metric: 'steps',
        period: 'weekly',
        scope: 'global',
        startDate: nextWeekStart,
        endDate: nextWeekEnd
      }
    ];
    
    for (const lbData of defaultLeaderboards) {
      const existing = await Leaderboard.findOne({
        name: lbData.name,
        startDate: nextWeekStart
      });
      
      if (!existing) {
        const newLeaderboard = new Leaderboard(lbData);
        await newLeaderboard.save();
        console.log(`Created new leaderboard: ${newLeaderboard.name}`);
      }
    }
    
    console.log('Weekly leaderboard reset job completed.');
  } catch (error) {
    console.error('Error in weekly leaderboard reset job:', error);
  }
});

module.exports = { app, io };
