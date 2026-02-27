const axios = require('axios');

// Fitbit API Configuration
const FITBIT_CLIENT_ID = process.env.FITBIT_CLIENT_ID || '23TW8L';
const FITBIT_CLIENT_SECRET = process.env.FITBIT_CLIENT_SECRET || 'e947e01377bcd6f10c2554ff1be980ee';
const FITBIT_REDIRECT_URI = process.env.FITBIT_REDIRECT_URI || 'http://localhost:5000/api/fitbit/callback';
const FITBIT_AUTH_URL = 'https://www.fitbit.com/oauth2/authorize';
const FITBIT_TOKEN_URL = 'https://api.fitbit.com/oauth2/token';
const FITBIT_API_BASE = 'https://api.fitbit.com/1/user/-';

/**
 * Get Fitbit Authorization URL
 */
function getAuthorizationUrl(state) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: FITBIT_CLIENT_ID,
    redirect_uri: FITBIT_REDIRECT_URI,
    scope: 'activity heartrate sleep location nutrition profile',
    state: state
  });
  return `${FITBIT_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange authorization code for access token
 */
async function exchangeCodeForToken(code) {
  try {
    const credentials = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString('base64');
    
    const response = await axios.post(FITBIT_TOKEN_URL, new URLSearchParams({
      code,
      grant_type: 'authorization_code',
      redirect_uri: FITBIT_REDIRECT_URI
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`
      }
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresIn: response.data.expires_in,
      userId: response.data.user_id
    };
  } catch (error) {
    console.error('Error exchanging Fitbit code for token:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Refresh access token
 */
async function refreshAccessToken(refreshToken) {
  try {
    const credentials = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString('base64');
    
    const response = await axios.post(FITBIT_TOKEN_URL, new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    }), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`
      }
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token || refreshToken,
      expiresIn: response.data.expires_in
    };
  } catch (error) {
    console.error('Error refreshing Fitbit token:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Get valid access token (refresh if expired)
 */
async function getValidAccessToken(user) {
  if (!user.fitbit?.accessToken) {
    throw new Error('Fitbit not connected');
  }

  // Check if token is expired (with 5 minute buffer)
  const expiresAt = new Date(user.fitbit.expiresAt);
  const now = new Date();
  const bufferTime = 5 * 60 * 1000; // 5 minutes

  if (expiresAt.getTime() - now.getTime() < bufferTime) {
    // Token expired or about to expire, refresh it
    const tokenData = await refreshAccessToken(user.fitbit.refreshToken);
    const newExpiresAt = new Date(now.getTime() + tokenData.expiresIn * 1000);
    
    user.fitbit.accessToken = tokenData.accessToken;
    user.fitbit.refreshToken = tokenData.refreshToken;
    user.fitbit.expiresAt = newExpiresAt;
    await user.save();

    return tokenData.accessToken;
  }

  return user.fitbit.accessToken;
}

/**
 * Make authenticated API request to Fitbit
 */
async function makeFitbitRequest(user, endpoint, method = 'GET') {
  const accessToken = await getValidAccessToken(user);
  
  try {
    const response = await axios({
      method,
      url: `${FITBIT_API_BASE}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });
    return response.data;
  } catch (error) {
    console.error(`Fitbit API error (${endpoint}):`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Get today's activity data from Fitbit
 */
async function getTodayActivity(user) {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const data = await makeFitbitRequest(user, `/activities/date/${today}.json`);
    
    return {
      steps: data.summary?.steps || 0,
      distance: data.summary?.distances?.find(d => d.activity === 'total')?.distance || 0, // in km
      activeMinutes: (data.summary?.lightlyActiveMinutes || 0) + (data.summary?.fairlyActiveMinutes || 0) + (data.summary?.veryActiveMinutes || 0),
      caloriesBurned: data.summary?.caloriesOut || 0
    };
  } catch (error) {
    console.error('Error fetching Fitbit activity:', error);
    throw error;
  }
}

/**
 * Get today's heart rate data from Fitbit
 */
async function getTodayHeartRate(user) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const data = await makeFitbitRequest(user, `/activities/heart/date/${today}/1d.json`);
    
    const restingHeartRate = data['activities-heart']?.[0]?.value?.restingHeartRate;
    const heartRateZones = data['activities-heart']?.[0]?.value?.heartRateZones || [];
    
    // Calculate average and max from zones
    let totalHeartRate = 0;
    let count = 0;
    let maxHeartRate = 0;

    heartRateZones.forEach(zone => {
      if (zone.max) maxHeartRate = Math.max(maxHeartRate, zone.max);
    });

    // Get intraday heart rate data for more accurate average
    try {
      const intradayData = await makeFitbitRequest(user, `/activities/heart/date/${today}/1d/1min.json`);
      const heartRateValues = intradayData['activities-heart-intraday']?.dataset || [];
      
      if (heartRateValues.length > 0) {
        totalHeartRate = heartRateValues.reduce((sum, entry) => sum + entry.value, 0);
        count = heartRateValues.length;
        maxHeartRate = Math.max(maxHeartRate, ...heartRateValues.map(e => e.value));
      }
    } catch (intradayError) {
      console.log('Intraday heart rate data not available, using zones');
    }

    return {
      average: count > 0 ? Math.round(totalHeartRate / count) : restingHeartRate || 0,
      resting: restingHeartRate || 0,
      max: maxHeartRate || 0,
      measurements: [] // Can be populated with intraday data if needed
    };
  } catch (error) {
    console.error('Error fetching Fitbit heart rate:', error);
    throw error;
  }
}

/**
 * Get today's sleep data from Fitbit
 */
async function getTodaySleep(user) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const data = await makeFitbitRequest(user, `/sleep/date/${today}.json`);
    
    const sleepRecord = data.sleep?.[0];
    if (!sleepRecord) {
      return null;
    }

    const durationMs = sleepRecord.duration || 0;
    const durationHours = durationMs / (1000 * 60 * 60);
    
    const levels = sleepRecord.levels?.summary || {};
    const deepSleepMinutes = levels.deep?.minutes || 0;
    const remSleepMinutes = levels.rem?.minutes || 0;
    const lightSleepMinutes = levels.light?.minutes || 0;

    // Determine sleep quality based on duration and efficiency
    const efficiency = sleepRecord.efficiency || 0;
    let quality = 'fair';
    if (durationHours >= 7 && efficiency >= 85) quality = 'excellent';
    else if (durationHours >= 6 && efficiency >= 75) quality = 'good';
    else if (durationHours < 5 || efficiency < 60) quality = 'poor';

    return {
      duration: parseFloat(durationHours.toFixed(2)),
      quality,
      bedtime: sleepRecord.startTime ? new Date(sleepRecord.startTime) : undefined,
      wakeTime: sleepRecord.endTime ? new Date(sleepRecord.endTime) : undefined,
      deepSleep: parseFloat((deepSleepMinutes / 60).toFixed(2)),
      remSleep: parseFloat((remSleepMinutes / 60).toFixed(2)),
      lightSleep: parseFloat((lightSleepMinutes / 60).toFixed(2))
    };
  } catch (error) {
    console.error('Error fetching Fitbit sleep:', error);
    // Sleep data might not be available for today yet
    return null;
  }
}

/**
 * Get today's water intake from Fitbit
 */
async function getTodayWater(user) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const data = await makeFitbitRequest(user, `/foods/log/water/date/${today}.json`);
    
    // Fitbit returns water in ml
    const waterIntake = data.summary?.water || 0;
    return waterIntake;
  } catch (error) {
    console.error('Error fetching Fitbit water intake:', error);
    // Return 0 if error (water might not be logged)
    return 0;
  }
}

/**
 * Sync calories consumed to Fitbit
 * Note: Fitbit doesn't have a direct "set total calories" API
 * We'll log a custom food entry with the total calories consumed
 */
async function syncCaloriesToFitbit(user, caloriesConsumed) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const accessToken = await getValidAccessToken(user);
    
    // Fitbit requires logging individual food items
    // Since we have total calories, we'll log it as a custom food entry
    // First, check if there's already a food log entry today
    try {
      const existingFoods = await makeFitbitRequest(user, `/foods/log/date/${today}.json`);
      
      // Calculate total calories already logged in Fitbit
      const existingCalories = existingFoods.summary?.calories || 0;
      
      // Calculate difference - how many calories to add
      const caloriesToAdd = caloriesConsumed - existingCalories;
      
      if (caloriesToAdd > 0) {
        // Log a custom food entry for the difference
        // Fitbit's LogFood API requires a foodId, so we'll use a simple approach
        // We'll create a manual food entry with approximate macros
        
        // For now, we'll just log it as a note/summary
        // Fitbit doesn't allow direct calorie logging without a food item
        // The best approach is to let the user see calories in the app
        // and manually log in Fitbit, OR use Health Connect (Android)
        
        console.log(`[Fitbit] Calories consumed (${caloriesConsumed}) vs Fitbit logged (${existingCalories})`);
        console.log(`[Fitbit] Note: Fitbit requires individual food items to be logged. Total calories should be viewed in the app.`);
        
        // Return success but note that Fitbit doesn't support direct calorie logging
        return { 
          synced: false, 
          message: 'Fitbit requires individual food items to be logged. Calories are saved in the app.',
          caloriesConsumed,
          existingCalories
        };
      }
      
      return { 
        synced: true, 
        caloriesConsumed,
        existingCalories 
      };
    } catch (error) {
      console.error('Error checking Fitbit food logs:', error);
      return { 
        synced: false, 
        message: 'Could not sync calories to Fitbit. Calories saved in app.',
        caloriesConsumed 
      };
    }
  } catch (error) {
    console.error('Error syncing calories to Fitbit:', error);
    // Don't throw - calories are still saved in the app
    return { 
      synced: false, 
      message: 'Error syncing to Fitbit. Calories saved in app.',
      caloriesConsumed 
    };
  }
}

/**
 * Sync all Fitbit data for today (current live data)
 * Fetches real-time activity, heart rate, sleep, and water data for today's date
 */
async function syncFitbitData(user) {
  try {
    // Always fetch today's current live data (not past records)
    const today = new Date().toISOString().split('T')[0];
    console.log(`[Fitbit Sync] Fetching today's (${today}) live data from Fitbit...`);
    
    const activityData = await getTodayActivity(user);
    const heartRateData = await getTodayHeartRate(user);
    const sleepData = await getTodaySleep(user);
    const waterIntake = await getTodayWater(user);

    // Update last sync time
    user.fitbit.lastSync = new Date();
    await user.save();

    return {
      ...activityData,
      heartRate: heartRateData,
      sleep: sleepData,
      waterIntake
    };
  } catch (error) {
    console.error('Error syncing Fitbit data:', error);
    throw error;
  }
}

module.exports = {
  getAuthorizationUrl,
  exchangeCodeForToken,
  refreshAccessToken,
  getValidAccessToken,
  syncFitbitData,
  getTodayActivity,
  getTodayHeartRate,
  getTodaySleep,
  getTodayWater,
  syncCaloriesToFitbit
};
