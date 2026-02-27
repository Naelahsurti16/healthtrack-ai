const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const HealthData = require('../models/HealthData');
const fitbitService = require('../services/fitbitService');
const crypto = require('crypto');

/**
 * @route   GET /api/fitbit/auth
 * @desc    Get Fitbit authorization URL
 * @access  Private
 */
router.get('/auth', auth, async (req, res) => {
  try {
    const state = crypto.randomBytes(16).toString('hex');
    
    // Store state in session or user record for verification
    req.user.fitbit = req.user.fitbit || {};
    req.user.fitbit.authState = state;
    await req.user.save();
    
    const authUrl = fitbitService.getAuthorizationUrl(state);
    res.json({ authUrl, state });
  } catch (error) {
    console.error('Fitbit auth error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

/**
 * @route   GET /api/fitbit/callback
 * @desc    Handle Fitbit OAuth callback - Auto-connect if token provided
 * @access  Public (but requires token in query for auto-connect)
 */
router.get('/callback', async (req, res) => {
  try {
    const { code, state, token } = req.query;
    
    if (!code) {
      return res.status(400).send('Authorization code not provided');
    }
    
    // If token is provided, try to auto-connect
    if (token) {
      try {
        // Verify token and get user
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_jwt_key');
        const User = require('../models/User');
        const user = await User.findById(decoded.userId);
        
        if (user) {
          // Auto-connect
          const fitbitService = require('../services/fitbitService');
          const tokenData = await fitbitService.exchangeCodeForToken(code);
          
          const expiresAt = new Date();
          expiresAt.setSeconds(expiresAt.getSeconds() + tokenData.expiresIn);
          
          user.fitbit = {
            accessToken: tokenData.accessToken,
            refreshToken: tokenData.refreshToken,
            expiresAt,
            userId: tokenData.userId,
            connected: true,
            lastSync: null
          };
          
          await user.save();
          
          // Auto-sync data
          try {
            await fitbitService.syncFitbitData(user);
          } catch (syncErr) {
            console.error('Auto-sync error:', syncErr);
          }
          
          // Redirect to app with success
          return res.redirect(`http://localhost:3000/track?fitbit=connected`);
        }
      } catch (autoConnectError) {
        console.error('Auto-connect error:', autoConnectError);
        // Fall through to manual code display
      }
    }
    
    // Manual code entry fallback
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Fitbit Authorization - Processing</title>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: Arial, sans-serif;
              text-align: center;
              padding: 50px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              min-height: 100vh;
              margin: 0;
            }
            .container {
              background: white;
              color: #333;
              padding: 40px;
              border-radius: 10px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.3);
              max-width: 500px;
              margin: 0 auto;
            }
            h1 { color: #667eea; }
            .spinner {
              border: 4px solid #f3f3f3;
              border-top: 4px solid #667eea;
              border-radius: 50%;
              width: 40px;
              height: 40px;
              animation: spin 1s linear infinite;
              margin: 20px auto;
            }
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🔄 Processing Fitbit Authorization</h1>
            <div class="spinner"></div>
            <p>Please copy the authorization code and paste it in the app:</p>
            <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0; word-break: break-all;">
              <strong>Code:</strong><br>
              <code id="code">${code}</code>
            </div>
            <p style="font-size: 14px; color: #666;">
              Or return to the app and use the "Connect with Code" option.
            </p>
          </div>
          <script>
            // Try to send message to parent/opener window
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'FITBIT_AUTH_CODE', 
                code: '${code}', 
                state: '${state || ''}' 
              }, '*');
              setTimeout(() => {
                document.querySelector('.container').innerHTML = '<h1>✅ Authorization code sent!</h1><p>You can close this window.</p>';
              }, 1000);
            }
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Fitbit callback error:', error);
    res.status(500).send(`
      <html>
        <head><title>Fitbit Connection Error</title></head>
        <body style="font-family: Arial; text-align: center; padding: 50px;">
          <h1>❌ Connection Error</h1>
          <p>Failed to process Fitbit authorization: ${error.message}</p>
          <p>Please try again.</p>
        </body>
      </html>
    `);
  }
});

/**
 * @route   POST /api/fitbit/connect
 * @desc    Connect Fitbit account using authorization code
 * @access  Private
 */
router.post('/connect', auth, async (req, res) => {
  try {
    const { code, autoSync } = req.body;
    
    if (!code) {
      return res.status(400).json({ message: 'Authorization code required' });
    }

    const tokenData = await fitbitService.exchangeCodeForToken(code);
    
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + tokenData.expiresIn);
    
    // Update user with Fitbit tokens
    req.user.fitbit = {
      accessToken: tokenData.accessToken,
      refreshToken: tokenData.refreshToken,
      expiresAt,
      userId: tokenData.userId,
      connected: true,
      lastSync: null
    };
    
    await req.user.save();
    
    // Auto-sync data if requested
    let syncResult = null;
    if (autoSync !== false) {
      try {
        const fitbitData = await fitbitService.syncFitbitData(req.user);
        
        // Get or create today's health data
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let healthData = await HealthData.findOne({ userId: req.user._id, date: today });
        
        // Preserve existing user-entered data (meals, workouts, mood, etc.)
        const existingMeals = healthData?.meals || [];
        const existingWorkouts = healthData?.workouts || [];
        const existingMood = healthData?.mood || 'neutral';
        const existingStressLevel = healthData?.stressLevel || 5;
        const existingMeditationMinutes = healthData?.meditationMinutes || 0;
        const existingCaloriesConsumed = healthData?.caloriesConsumed || 0;
        
        if (!healthData) {
          healthData = new HealthData({ userId: req.user._id, date: today });
        }
        
        // Update health data with Fitbit's current live data (today's data)
        // Always use Fitbit's current values to ensure we get live data, not past records
        if (fitbitData.steps !== undefined) {
          healthData.steps = fitbitData.steps || 0; // Use current Fitbit value
        }
        if (fitbitData.distance !== undefined) {
          healthData.distance = fitbitData.distance || 0; // Use current Fitbit value
        }
        if (fitbitData.activeMinutes !== undefined) {
          healthData.activeMinutes = fitbitData.activeMinutes || 0; // Use current Fitbit value
        }
        if (fitbitData.caloriesBurned !== undefined) {
          healthData.caloriesBurned = fitbitData.caloriesBurned || 0; // Use current Fitbit value
        }
        if (fitbitData.waterIntake !== undefined) {
          healthData.waterIntake = fitbitData.waterIntake || 0; // Use current Fitbit value
        }
        if (fitbitData.heartRate) {
          healthData.heartRate = fitbitData.heartRate; // Always update with current heart rate
        }
        if (fitbitData.sleep) {
          healthData.sleep = fitbitData.sleep; // Always update with current sleep data
        }
        
        // Preserve user-entered data (meals, workouts, mood, etc.)
        // Always preserve meals and workouts arrays (even if empty, to prevent clearing)
        healthData.meals = existingMeals;
        healthData.workouts = existingWorkouts;
        healthData.mood = existingMood;
        healthData.stressLevel = existingStressLevel;
        healthData.meditationMinutes = existingMeditationMinutes;
        // Recalculate caloriesConsumed from meals if meals exist
        if (existingMeals.length > 0) {
          healthData.caloriesConsumed = existingMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
        } else {
          healthData.caloriesConsumed = existingCaloriesConsumed;
        }
        
        // Mark arrays as modified to ensure Mongoose saves them
        healthData.markModified('meals');
        healthData.markModified('workouts');
        
        console.log(`[Fitbit Sync] Synced today's live data at ${new Date().toISOString()}:`, {
          steps: healthData.steps,
          distance: healthData.distance,
          activeMinutes: healthData.activeMinutes,
          caloriesBurned: healthData.caloriesBurned,
          mealsCount: healthData.meals?.length || 0,
          meals: healthData.meals?.map(m => m.name) || []
        });
        
        await healthData.save();
        
        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
          io.emit('healthDataUpdate', { userId: req.user._id.toString(), data: healthData });
        }
        
        syncResult = { synced: true, data: fitbitData };
      } catch (syncError) {
        console.error('Auto-sync error:', syncError);
        syncResult = { synced: false, error: syncError.message };
      }
    }
    
    res.json({ 
      message: 'Fitbit connected successfully',
      connected: true,
      userId: tokenData.userId,
      sync: syncResult
    });
  } catch (error) {
    console.error('Fitbit connect error:', error);
    // Extract detailed error message from Fitbit API
    let errorMessage = error.message;
    if (error.response?.data) {
      if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else if (error.response.data.errors) {
        errorMessage = error.response.data.errors.map(e => e.message || e.errorType).join(', ');
      } else if (error.response.data.error_description) {
        errorMessage = error.response.data.error_description;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    }
    res.status(500).json({ 
      message: 'Failed to connect Fitbit', 
      error: errorMessage,
      details: error.response?.data || null
    });
  }
});

/**
 * @route   GET /api/fitbit/status
 * @desc    Get Fitbit connection status
 * @access  Private
 */
router.get('/status', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const connected = user.fitbit?.connected || false;
    
    res.json({
      connected,
      lastSync: user.fitbit?.lastSync || null,
      userId: user.fitbit?.userId || null
    });
  } catch (error) {
    console.error('Fitbit status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/fitbit/sync
 * @desc    Sync Fitbit data to health tracking
 * @access  Private
 */
router.post('/sync', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.fitbit?.connected) {
      return res.status(400).json({ message: 'Fitbit not connected' });
    }

    // Sync data from Fitbit
    const fitbitData = await fitbitService.syncFitbitData(user);
    
    // Get or create today's health data
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let healthData = await HealthData.findOne({ userId: user._id, date: today });
    
    // Preserve existing user-entered data (meals, workouts, mood, etc.)
    const existingMeals = healthData?.meals || [];
    const existingWorkouts = healthData?.workouts || [];
    const existingMood = healthData?.mood || 'neutral';
    const existingStressLevel = healthData?.stressLevel || 5;
    const existingMeditationMinutes = healthData?.meditationMinutes || 0;
    const existingCaloriesConsumed = healthData?.caloriesConsumed || 0;
    
    console.log(`[Fitbit Sync] Before sync - Meals count: ${existingMeals.length}`, existingMeals.map(m => m.name));
    
    if (!healthData) {
      healthData = new HealthData({ userId: user._id, date: today });
    }
    
    // Update health data with Fitbit's current live data (today's data)
    // Always use Fitbit's current values to ensure we get live data, not past records
    if (fitbitData.steps !== undefined) {
      healthData.steps = fitbitData.steps || 0; // Use current Fitbit value
    }
    if (fitbitData.distance !== undefined) {
      healthData.distance = fitbitData.distance || 0; // Use current Fitbit value
    }
    if (fitbitData.activeMinutes !== undefined) {
      healthData.activeMinutes = fitbitData.activeMinutes || 0; // Use current Fitbit value
    }
    if (fitbitData.caloriesBurned !== undefined) {
      healthData.caloriesBurned = fitbitData.caloriesBurned || 0; // Use current Fitbit value
    }
    if (fitbitData.waterIntake !== undefined) {
      healthData.waterIntake = fitbitData.waterIntake || 0; // Use current Fitbit value
    }
    if (fitbitData.heartRate) {
      healthData.heartRate = fitbitData.heartRate; // Always update with current heart rate
    }
    if (fitbitData.sleep) {
      healthData.sleep = fitbitData.sleep; // Always update with current sleep data
    }
    
    // Preserve user-entered data (meals, workouts, mood, etc.)
    // Always preserve meals and workouts arrays (even if empty, to prevent clearing)
    healthData.meals = existingMeals;
    healthData.workouts = existingWorkouts;
    healthData.mood = existingMood;
    healthData.stressLevel = existingStressLevel;
    healthData.meditationMinutes = existingMeditationMinutes;
    // Recalculate caloriesConsumed from meals if meals exist
    if (existingMeals.length > 0) {
      healthData.caloriesConsumed = existingMeals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
    } else {
      healthData.caloriesConsumed = existingCaloriesConsumed;
    }
    
    console.log(`[Fitbit Sync] Synced today's live data at ${new Date().toISOString()}:`, {
      steps: healthData.steps,
      distance: healthData.distance,
      activeMinutes: healthData.activeMinutes,
      caloriesBurned: healthData.caloriesBurned,
      mealsCount: healthData.meals?.length || 0,
      meals: healthData.meals?.map(m => m.name) || []
    });
    
    await healthData.save();
    
    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.emit('healthDataUpdate', { userId: user._id.toString(), data: healthData });
    }
    
    res.json({
      message: 'Fitbit data synced successfully',
      data: fitbitData,
      healthData
    });
  } catch (error) {
    console.error('Fitbit sync error:', error);
    res.status(500).json({ message: 'Failed to sync Fitbit data', error: error.message });
  }
});

/**
 * @route   DELETE /api/fitbit/disconnect
 * @desc    Disconnect Fitbit account
 * @access  Private
 */
router.delete('/disconnect', auth, async (req, res) => {
  try {
    req.user.fitbit = {
      connected: false,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      userId: null,
      lastSync: null
    };
    
    await req.user.save();
    
    res.json({ message: 'Fitbit disconnected successfully' });
  } catch (error) {
    console.error('Fitbit disconnect error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
