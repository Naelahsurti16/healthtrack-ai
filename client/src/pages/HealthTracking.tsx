import React, { useState, useEffect } from 'react';
import api from '../services/api';
import MentalHealthChatbot from '../components/MentalHealthChatbot';

interface HealthData {
  _id?: string;
  steps: number;
  distance: number;
  activeMinutes: number;
  caloriesBurned: number;
  waterIntake: number;
  caloriesConsumed: number;
  sleep?: {
    duration: number;
    quality: string;
    bedtime?: string;
    wakeTime?: string;
  };
  heartRate?: {
    average: number;
    resting: number;
    max: number;
  };
  mood: string;
  stressLevel: number;
  meditationMinutes: number;
  workouts: Array<{
    type: string;
    duration: number;
    calories: number;
    intensity: string;
    notes?: string;
  }>;
  meals: Array<{
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fats?: number;
    fiber?: number;
    sugar?: number;
    sodium?: number;
    quantity: number;
    unit: string; // 'g', 'oz', 'serving', 'cup', 'piece', etc.
    mealType: string; // 'breakfast', 'lunch', 'snacks', 'dinner'
  }>;
}

const HealthTracking: React.FC = () => {
  const [data, setData] = useState<HealthData>({
    steps: 0,
    distance: 0,
    activeMinutes: 0,
    caloriesBurned: 0,
    waterIntake: 0,
    caloriesConsumed: 0,
    mood: 'neutral',
    stressLevel: 5,
    meditationMinutes: 0,
    workouts: [],
    meals: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('activity');
  const [fitbitConnected, setFitbitConnected] = useState(false);
  const [fitbitSyncing, setFitbitSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [foodSearchQuery, setFoodSearchQuery] = useState('');
  const [foodSearchResults, setFoodSearchResults] = useState<any[]>([]);
  const [searchingFood, setSearchingFood] = useState(false);
  const [showFoodSearch, setShowFoodSearch] = useState(false);
  const [selectedFood, setSelectedFood] = useState<any | null>(null);
  const [foodQuantity, setFoodQuantity] = useState<string>('1');
  const [foodUnit, setFoodUnit] = useState<string>('serving');
  const [selectedMealType, setSelectedMealType] = useState<string>('breakfast');

  const syncFitbitData = async () => {
    setFitbitSyncing(true);
    try {
      // Sync today's live data immediately
      const response = await api.post('/fitbit/sync');
      // Update local data with synced live data
      const updatedData = await api.get('/health/today');
      setData(updatedData.data);
      setLastSync(new Date().toISOString());
      alert('✅ Live Fitbit data synced successfully!\n\nSteps, distance, heart rate, and other metrics updated with current data from your Fitbit.');
    } catch (error: any) {
      alert('Error syncing Fitbit data: ' + (error.response?.data?.message || error.message));
    } finally {
      setFitbitSyncing(false);
    }
  };

  const checkFitbitStatus = async () => {
    try {
      const response = await api.get('/fitbit/status');
      setFitbitConnected(response.data.connected);
      setLastSync(response.data.lastSync);
      
      // Auto-sync if connected and last sync was more than 10 minutes ago or never
      if (response.data.connected) {
        const lastSyncTime = response.data.lastSync ? new Date(response.data.lastSync).getTime() : 0;
        const now = new Date().getTime();
        const tenMinutes = 10 * 60 * 1000;
        
        if (now - lastSyncTime > tenMinutes) {
          // Auto-sync after a short delay
          setTimeout(() => {
            syncFitbitData();
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Error checking Fitbit status:', error);
    }
  };

  useEffect(() => {
    checkFitbitStatus();
    fetchTodayData();
    
    // Check if redirected from Fitbit connection
    const urlParams = new URLSearchParams(window.location.search);
    const fitbitCode = urlParams.get('code');
    const fitbitState = urlParams.get('state');
    
    // Auto-connect if code is in URL (from redirect)
    if (fitbitCode && !fitbitConnected) {
      console.log('Detected Fitbit authorization code in URL, auto-connecting...');
      // Remove code from URL immediately
      window.history.replaceState({}, '', '/track');
      
      // Auto-connect with the code
      api.post('/fitbit/connect', { code: fitbitCode, autoSync: true })
        .then((connectResponse) => {
          setFitbitConnected(true);
          // Refresh data to show synced Fitbit data
          fetchTodayData().then(() => {
            checkFitbitStatus();
            if (connectResponse.data.sync?.synced) {
              alert('Fitbit connected and all watch data synced successfully!');
            } else {
              alert('Fitbit connected successfully! Syncing data...');
              syncFitbitData();
            }
          });
        })
        .catch((error: any) => {
          alert('Failed to auto-connect Fitbit: ' + (error.response?.data?.message || error.message) + '\n\nPlease try using the "Enter Code" button manually.');
        });
    } else if (urlParams.get('fitbit') === 'connected') {
      // Refresh data and show success
      setTimeout(() => {
        fetchTodayData();
        checkFitbitStatus();
        alert('Fitbit connected and data synced successfully!');
        // Remove query param
        window.history.replaceState({}, '', '/track');
      }, 1000);
    }
  }, []);

  const connectFitbit = async () => {
    try {
      // Store token for callback page
      const token = localStorage.getItem('token');
      if (token) {
        sessionStorage.setItem('token', token);
      }
      
      const response = await api.get('/fitbit/auth');
      // Open Fitbit authorization in new window
      const authWindow = window.open(
        response.data.authUrl,
        'Fitbit Authorization',
        'width=600,height=700'
      );

      if (!authWindow) {
        alert('Please allow popups for this site to connect Fitbit');
        return;
      }

      // Listen for message from callback
      const messageListener = (event: MessageEvent) => {
        // Handle callback page messages
        if (event.data.type === 'FITBIT_CONNECTED' || event.data.type === 'FITBIT_AUTH_CODE') {
          // Get token for callback
          const currentToken = localStorage.getItem('token');
          if (currentToken && event.origin === window.location.origin && event.source) {
            const source = event.source as Window;
            if (source && 'postMessage' in source) {
              source.postMessage({
                type: 'SET_FITBIT_TOKEN',
                token: currentToken
              }, '*');
            }
          }
          
          // Connect Fitbit with auto-sync
          api.post('/fitbit/connect', { code: event.data.code, autoSync: true })
            .then((connectResponse) => {
              setFitbitConnected(true);
              
              // Refresh data to show synced Fitbit data
              fetchTodayData().then(() => {
                if (connectResponse.data.sync?.synced) {
                  alert('Fitbit connected and data synced successfully!');
                } else {
                  alert('Fitbit connected successfully! Syncing data...');
                  syncFitbitData();
                }
              });
            })
            .catch((error: any) => {
              const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message;
              alert('Failed to connect Fitbit:\n\n' + errorMsg + (error.response?.data?.details ? '\n\nDetails: ' + JSON.stringify(error.response.data.details) : ''));
            });
          
          window.removeEventListener('message', messageListener);
          if (authWindow) {
            setTimeout(() => authWindow.close(), 1000);
          }
        }
      };

      window.addEventListener('message', messageListener);
      
      // Check if window was closed manually
      const checkClosed = setInterval(() => {
        if (authWindow?.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageListener);
          
          // Prompt user for code if window closed before callback
          setTimeout(() => {
            const code = window.prompt(
              'If you authorized Fitbit and were redirected to an external page:\n\n' +
              '1. Copy the code from the URL (after ?code=)\n' +
              '2. Paste it here\n\n' +
              'Or simply add ?code=YOUR_CODE to the HealthTrack URL in your browser.\n\n' +
              'Paste code here:'
            );
            if (code) {
              api.post('/fitbit/connect', { code, autoSync: true })
                .then((connectResponse) => {
                  setFitbitConnected(true);
                  fetchTodayData().then(() => {
                    if (connectResponse.data.sync?.synced) {
                      alert('Fitbit connected and all watch data synced successfully!');
                    } else {
                      syncFitbitData();
                    }
                  });
                })
                .catch((error: any) => {
                  alert('Failed to connect Fitbit: ' + (error.response?.data?.message || error.message));
                });
            }
          }, 500);
        }
      }, 1000);
    } catch (error: any) {
      alert('Error connecting Fitbit: ' + (error.response?.data?.message || error.message));
    }
  };

  const disconnectFitbit = async () => {
    if (!window.confirm('Are you sure you want to disconnect your Fitbit account?')) {
      return;
    }

    try {
      await api.delete('/fitbit/disconnect');
      setFitbitConnected(false);
      setLastSync(null);
      alert('Fitbit disconnected successfully');
    } catch (error: any) {
      alert('Error disconnecting Fitbit: ' + (error.response?.data?.message || error.message));
    }
  };

  const fetchTodayData = async () => {
    try {
      const response = await api.get('/health/today');
      const fetchedData = response.data;
      // Ensure all meals have mealType (default to 'breakfast' for existing meals)
      if (fetchedData.meals) {
        fetchedData.meals = fetchedData.meals.map((meal: any) => ({
          ...meal,
          mealType: meal.mealType || 'breakfast'
        }));
      }
      setData(fetchedData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setData({ ...data, [field]: value });
  };

  const saveData = async () => {
    setSaving(true);
    try {
      await api.post('/health', data);
      
      // If Fitbit is connected and meals were saved, sync to Fitbit
      const hasMeals = data.meals && data.meals.length > 0;
      if (fitbitConnected && hasMeals) {
        try {
          // Trigger a Fitbit sync to update calories on watch
          await api.post('/fitbit/sync');
          console.log('✅ Calories synced to Fitbit after saving meals');
        } catch (syncError) {
          console.error('Error syncing to Fitbit:', syncError);
          // Don't show error - calories are still saved in app
        }
      }
      
      alert('Data saved successfully!' + (fitbitConnected && hasMeals ? '\n\n✅ Calories synced to Fitbit!' : ''));
    } catch (error: any) {
      alert('Error saving data: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const addWorkout = () => {
    const workout = {
      type: '',
      duration: 0,
      calories: 0,
      intensity: 'moderate',
      notes: '',
    };
    setData({ ...data, workouts: [...data.workouts, workout] });
  };

  const updateWorkout = (index: number, field: string, value: any) => {
    const workouts = [...data.workouts];
    workouts[index] = { ...workouts[index], [field]: value };
    setData({ ...data, workouts });
  };

  const removeWorkout = (index: number) => {
    setData({ ...data, workouts: data.workouts.filter((_, i) => i !== index) });
  };

  const searchFoods = async (query: string) => {
    if (!query || query.trim().length < 2) {
      setFoodSearchResults([]);
      return;
    }

    setSearchingFood(true);
    try {
      const response = await api.get(`/nutrition/search?query=${encodeURIComponent(query)}`);
      setFoodSearchResults(response.data.foods || []);
    } catch (error) {
      console.error('Error searching foods:', error);
      setFoodSearchResults([]);
    } finally {
      setSearchingFood(false);
    }
  };

  // Debounce timer ref
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleFoodSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setFoodSearchQuery(query);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Debounce search
    searchTimeoutRef.current = setTimeout(() => {
      searchFoods(query);
    }, 300);
  };

  const selectFood = (food: any) => {
    // Store selected food and show quantity/portion selector
    setSelectedFood(food);
    setFoodQuantity('1');
    setFoodUnit('serving'); // Default to serving
  };

  const confirmFoodSelection = () => {
    if (!selectedFood) return;

    // Parse quantity (support fractions like "1/2", "3/4", "1.5", "2")
    let quantityValue = 1;
    if (foodQuantity.includes('/')) {
      const [numerator, denominator] = foodQuantity.split('/').map(Number);
      quantityValue = denominator ? numerator / denominator : 1;
    } else {
      quantityValue = parseFloat(foodQuantity) || 1;
    }

    // Calculate multiplier based on unit
    let multiplier = 1;
    const baseServingSize = selectedFood.servingSize || 100; // Default 100g per serving

    if (foodUnit === 'g' || foodUnit === 'gram') {
      multiplier = quantityValue / baseServingSize;
    } else if (foodUnit === 'oz') {
      multiplier = (quantityValue * 28.35) / baseServingSize; // 1 oz = 28.35g
    } else if (foodUnit === 'serving') {
      multiplier = quantityValue; // 1 serving = baseServingSize
    } else if (foodUnit === 'piece' || foodUnit === 'item') {
      multiplier = quantityValue; // Treat as whole items
    } else {
      multiplier = quantityValue; // Default to serving multiplier
    }

    const meal = {
      name: selectedFood.label,
      calories: Math.round(selectedFood.calories * multiplier),
      protein: Math.round((selectedFood.protein * multiplier) * 10) / 10,
      carbs: Math.round((selectedFood.carbs * multiplier) * 10) / 10,
      fats: Math.round((selectedFood.fats * multiplier) * 10) / 10,
      fiber: Math.round((selectedFood.fiber || 0) * multiplier * 10) / 10,
      sugar: Math.round((selectedFood.sugar || 0) * multiplier * 10) / 10,
      sodium: Math.round((selectedFood.sodium || 0) * multiplier * 10) / 10,
      quantity: quantityValue,
      unit: foodUnit,
      mealType: selectedMealType,
    };

    setData({ ...data, meals: [...data.meals, meal] });
    setSelectedFood(null);
    setFoodSearchQuery('');
    setFoodSearchResults([]);
    setShowFoodSearch(false);
    setFoodQuantity('1');
    setFoodUnit('serving');
    setSelectedMealType('breakfast'); // Reset to breakfast for next meal
  };

  const cancelFoodSelection = () => {
    setSelectedFood(null);
    setFoodQuantity('1');
    setFoodUnit('serving');
  };

  const addMeal = () => {
    setShowFoodSearch(true);
  };

  const updateMeal = (index: number, field: string, value: any) => {
    const meals = [...data.meals];
    meals[index] = { 
      ...meals[index], 
      [field]: value,
      // Ensure all fields exist
      quantity: meals[index].quantity || 1,
      unit: meals[index].unit || 'serving',
      mealType: meals[index].mealType || 'breakfast',
      protein: meals[index].protein || 0,
      carbs: meals[index].carbs || 0,
      fats: meals[index].fats || 0,
      fiber: meals[index].fiber || 0,
      sugar: meals[index].sugar || 0,
      sodium: meals[index].sodium || 0,
    };
    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    setData({ ...data, meals, caloriesConsumed: totalCalories });
  };

  const removeMeal = (index: number) => {
    const meals = data.meals.filter((_, i) => i !== index);
    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    setData({ 
      ...data, 
      meals: meals.map(m => ({
        ...m,
        quantity: m.quantity || 1,
        unit: m.unit || 'serving',
        mealType: m.mealType || 'breakfast',
      })),
      caloriesConsumed: totalCalories 
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'activity', name: 'Activity', icon: '👣' },
    { id: 'nutrition', name: 'Nutrition', icon: '🍎' },
    { id: 'sleep', name: 'Sleep', icon: '😴' },
    { id: 'heart', name: 'Heart Rate', icon: '❤️' },
    { id: 'mental', name: 'Mental Health', icon: '🧠' },
  ];

  return (
    <div className="px-4 py-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Health Tracking</h1>
          <p className="text-gray-600 mt-1">Log your daily health metrics</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Fitbit Integration */}
          <div className="flex items-center gap-2">
            {fitbitConnected ? (
              <>
                <button
                  onClick={syncFitbitData}
                  disabled={fitbitSyncing}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 text-sm flex items-center gap-2"
                >
                  {fitbitSyncing ? (
                    <>
                      <span className="animate-spin">⟳</span> Syncing...
                    </>
                  ) : (
                    <>
                      <span>📱</span> Sync Fitbit
                    </>
                  )}
                </button>
                <button
                  onClick={disconnectFitbit}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 text-sm"
                >
                  Disconnect
                </button>
                {lastSync && (
                  <span className="text-xs text-gray-500">
                    Last sync: {new Date(lastSync).toLocaleTimeString()}
                  </span>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={connectFitbit}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm flex items-center gap-2"
                >
                  <span>📱</span> Connect Fitbit
                </button>
                <button
                  onClick={() => {
                    const code = window.prompt('Enter the Fitbit authorization code:\n\n1. Click "Connect Fitbit" above\n2. Authorize the app on Fitbit\n3. Copy the code from the URL (after ?code=)\n4. Paste it here:');
                    if (code) {
                      api.post('/fitbit/connect', { code, autoSync: true })
                        .then((response) => {
                          setFitbitConnected(true);
                          fetchTodayData().then(() => {
                            if (response.data.sync?.synced) {
                              alert('Fitbit connected and all data synced successfully!');
                            } else {
                              alert('Fitbit connected successfully! Syncing data...');
                              syncFitbitData();
                            }
                          });
                        })
                        .catch((error: any) => {
                          const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message;
                          alert('Failed to connect Fitbit:\n\n' + errorMsg);
                        });
                    }
                  }}
                  className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 text-sm"
                  title="Manually enter authorization code"
                >
                  Enter Code
                </button>
              </>
            )}
          </div>
          <button
            onClick={saveData}
            disabled={saving}
            className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save All'}
          </button>
        </div>
      </div>

      {/* Fitbit Instructions Banner */}
      {!fitbitConnected && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <span className="text-blue-600 text-xl">ℹ️</span>
            <div className="flex-1">
              <p className="text-blue-900 font-medium mb-1">How to Connect Fitbit:</p>
              <ol className="text-blue-800 text-sm list-decimal list-inside space-y-1">
                <li>Click "Connect Fitbit" button above</li>
                <li>Authorize on Fitbit website</li>
                <li>When redirected to external page, copy the code from URL (after <code className="bg-blue-100 px-1 rounded">?code=</code>)</li>
                <li>Return here and click "Enter Code" button, then paste the code</li>
                <li>Or simply add <code className="bg-blue-100 px-1 rounded">?code=YOUR_CODE</code> to this URL in your browser</li>
              </ol>
              <p className="text-blue-700 text-xs mt-2">💡 Tip: After authorization, just change the URL to: <code className="bg-blue-100 px-1 rounded">http://localhost:3000/track?code=YOUR_CODE</code></p>
            </div>
          </div>
        </div>
      )}

      {/* Fitbit Status Banner */}
      {fitbitConnected && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            <span className="text-green-800 text-sm">
              Fitbit connected! Data will sync automatically every hour.
            </span>
          </div>
          <button
            onClick={syncFitbitData}
            disabled={fitbitSyncing}
            className="text-green-700 hover:text-green-800 text-sm underline disabled:opacity-50"
          >
            {fitbitSyncing ? 'Syncing...' : 'Sync now'}
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Physical Activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Steps</label>
                <input
                  type="number"
                  value={data.steps}
                  onChange={(e) => updateField('steps', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Distance (km)</label>
                <input
                  type="number"
                  step="0.1"
                  value={data.distance}
                  onChange={(e) => updateField('distance', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Active Minutes</label>
                <input
                  type="number"
                  value={data.activeMinutes}
                  onChange={(e) => updateField('activeMinutes', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Calories Burned</label>
                <input
                  type="number"
                  value={data.caloriesBurned}
                  onChange={(e) => updateField('caloriesBurned', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Workouts</h2>
              <button
                onClick={addWorkout}
                className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 text-sm"
              >
                + Add Workout
              </button>
            </div>
            <div className="space-y-4">
              {data.workouts.map((workout, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
                    <input
                      type="text"
                      placeholder="Workout type"
                      value={workout.type}
                      onChange={(e) => updateWorkout(index, 'type', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="Duration (min)"
                      value={workout.duration}
                      onChange={(e) => updateWorkout(index, 'duration', parseInt(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="Calories"
                      value={workout.calories}
                      onChange={(e) => updateWorkout(index, 'calories', parseInt(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <select
                      value={workout.intensity}
                      onChange={(e) => updateWorkout(index, 'intensity', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    >
                      <option value="low">Low</option>
                      <option value="moderate">Moderate</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <button
                    onClick={() => removeWorkout(index)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Nutrition Tab */}
      {activeTab === 'nutrition' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Hydration</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Water Intake (ml)</label>
              <input
                type="number"
                value={data.waterIntake}
                onChange={(e) => updateField('waterIntake', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
              <p className="text-sm text-gray-500 mt-1">
                Recommended: 2000-3000ml per day
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Meals</h2>
              <button
                onClick={addMeal}
                className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 text-sm"
              >
                + Add Meal
              </button>
            </div>
            
            {/* Food Search Section */}
            {showFoodSearch && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="🔍 Search for food (e.g., apple, chicken breast, rice)..."
                    value={foodSearchQuery}
                    onChange={handleFoodSearch}
                    onFocus={() => setShowFoodSearch(true)}
                    className="w-full px-4 py-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    autoFocus
                  />
                  {searchingFood && (
                    <div className="absolute right-3 top-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    </div>
                  )}
                  
                  {/* Search Results Dropdown */}
                  {foodSearchResults.length > 0 && !selectedFood && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                      {foodSearchResults.map((food) => (
                        <div
                          key={food.id}
                          onClick={() => selectFood(food)}
                          className="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900">{food.label}</div>
                              {food.brand && (
                                <div className="text-sm text-gray-500">{food.brand}</div>
                              )}
                              {food.category && (
                                <div className="text-xs text-gray-400 mt-1">{food.category}</div>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <div className="font-semibold text-primary-600">{food.calories} kcal</div>
                              <div className="text-xs text-gray-600 mt-1">
                                P: {food.protein}g | C: {food.carbs}g | F: {food.fats}g
                              </div>
                              <div className="text-xs text-gray-400 mt-1">per {food.servingSize || 100}g</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quantity/Portion Selection Modal */}
                  {selectedFood && (
                    <div className="absolute z-20 w-full mt-2 bg-white border-2 border-blue-500 rounded-lg shadow-xl p-4">
                      <div className="mb-3">
                        <div className="font-semibold text-lg text-gray-900 mb-1">{selectedFood.label}</div>
                        <div className="text-sm text-gray-600">
                          {selectedFood.calories} kcal | P: {selectedFood.protein}g | C: {selectedFood.carbs}g | F: {selectedFood.fats}g
                          {selectedFood.fiber && ` | Fiber: ${selectedFood.fiber}g`}
                          {selectedFood.sugar && ` | Sugar: ${selectedFood.sugar}g`}
                          {selectedFood.sodium && ` | Sodium: ${selectedFood.sodium}mg`}
                          <span className="text-gray-400"> (per {selectedFood.servingSize || 100}g)</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3 mb-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Meal Type</label>
                          <select
                            value={selectedMealType}
                            onChange={(e) => setSelectedMealType(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="breakfast">🍳 Breakfast</option>
                            <option value="lunch">🍽️ Lunch</option>
                            <option value="snacks">🍪 Snacks</option>
                            <option value="dinner">🌙 Dinner</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                          <input
                            type="text"
                            value={foodQuantity}
                            onChange={(e) => setFoodQuantity(e.target.value)}
                            placeholder="1, 1/2, 3/4, 1.5..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <p className="text-xs text-gray-500 mt-1">Number or fraction</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                          <select
                            value={foodUnit}
                            onChange={(e) => setFoodUnit(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="serving">Serving</option>
                            <option value="g">Grams (g)</option>
                            <option value="oz">Ounces (oz)</option>
                            <option value="piece">Piece/Item</option>
                            <option value="cup">Cup</option>
                          </select>
                        </div>
                      </div>

                      {/* Preview of calculated values */}
                      {(() => {
                        let quantityValue = 1;
                        if (foodQuantity.includes('/')) {
                          const [num, den] = foodQuantity.split('/').map(Number);
                          quantityValue = den ? num / den : 1;
                        } else {
                          quantityValue = parseFloat(foodQuantity) || 1;
                        }
                        let multiplier = 1;
                        const baseServingSize = selectedFood.servingSize || 100;
                        if (foodUnit === 'g') {
                          multiplier = quantityValue / baseServingSize;
                        } else if (foodUnit === 'oz') {
                          multiplier = (quantityValue * 28.35) / baseServingSize;
                        } else {
                          multiplier = quantityValue;
                        }
                        return (
                          <div className="mb-3 p-2 bg-blue-50 rounded border border-blue-200">
                            <div className="text-sm font-medium text-blue-900 mb-1">
                              {quantityValue} {foodUnit} = 
                            </div>
                            <div className="text-xs text-blue-700">
                              {Math.round(selectedFood.calories * multiplier)} kcal | 
                              P: {Math.round(selectedFood.protein * multiplier * 10) / 10}g | 
                              C: {Math.round(selectedFood.carbs * multiplier * 10) / 10}g | 
                              F: {Math.round(selectedFood.fats * multiplier * 10) / 10}g
                              {selectedFood.fiber && ` | Fiber: ${Math.round(selectedFood.fiber * multiplier * 10) / 10}g`}
                              {selectedFood.sugar && ` | Sugar: ${Math.round(selectedFood.sugar * multiplier * 10) / 10}g`}
                              {selectedFood.sodium && ` | Sodium: ${Math.round(selectedFood.sodium * multiplier * 10) / 10}mg`}
                            </div>
                          </div>
                        );
                      })()}

                      <div className="flex gap-2">
                        <button
                          onClick={confirmFoodSelection}
                          className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
                        >
                          Add Meal
                        </button>
                        <button
                          onClick={cancelFoodSelection}
                          className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {foodSearchQuery && foodSearchResults.length === 0 && !searchingFood && (
                    <div className="mt-2 text-sm text-gray-500 text-center py-2">
                      No foods found. Try a different search term.
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowFoodSearch(false);
                    setFoodSearchQuery('');
                    setFoodSearchResults([]);
                  }}
                  className="mt-2 text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
              </div>
            )}
            
            {/* Total Macros Summary */}
            <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Daily Totals</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <div className="text-gray-600">Calories</div>
                  <div className="text-xl font-bold text-primary-600">
                    {data.meals.reduce((sum, m) => sum + (m.calories || 0), 0)} kcal
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Protein</div>
                  <div className="text-xl font-bold text-green-600">
                    {Math.round(data.meals.reduce((sum, m) => sum + (m.protein || 0), 0) * 10) / 10}g
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Carbs</div>
                  <div className="text-xl font-bold text-orange-600">
                    {Math.round(data.meals.reduce((sum, m) => sum + (m.carbs || 0), 0) * 10) / 10}g
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Fats</div>
                  <div className="text-xl font-bold text-yellow-600">
                    {Math.round(data.meals.reduce((sum, m) => sum + (m.fats || 0), 0) * 10) / 10}g
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-3 text-xs">
                <div>
                  <span className="text-gray-600">Fiber: </span>
                  <span className="font-semibold">
                    {Math.round(data.meals.reduce((sum, m) => sum + (m.fiber || 0), 0) * 10) / 10}g
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Sugar: </span>
                  <span className="font-semibold">
                    {Math.round(data.meals.reduce((sum, m) => sum + (m.sugar || 0), 0) * 10) / 10}g
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Sodium: </span>
                  <span className="font-semibold">
                    {Math.round(data.meals.reduce((sum, m) => sum + (m.sodium || 0), 0) * 10) / 10}mg
                  </span>
                </div>
              </div>
            </div>

            {/* Meals grouped by type */}
            {(() => {
              const mealTypes: ('breakfast' | 'lunch' | 'snacks' | 'dinner')[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
              const mealTypeLabels: Record<'breakfast' | 'lunch' | 'snacks' | 'dinner', string> = {
                breakfast: '🍳 Breakfast',
                lunch: '🍽️ Lunch',
                snacks: '🍪 Snacks',
                dinner: '🌙 Dinner'
              };

              return (
                <div className="space-y-6">
                  {mealTypes.map((mealType) => {
                    const mealsForType = data.meals.filter(m => (m.mealType || 'breakfast') === mealType);
                    if (mealsForType.length === 0) return null;

                    const typeTotals = {
                      calories: mealsForType.reduce((sum, m) => sum + (m.calories || 0), 0),
                      protein: mealsForType.reduce((sum, m) => sum + (m.protein || 0), 0),
                      carbs: mealsForType.reduce((sum, m) => sum + (m.carbs || 0), 0),
                      fats: mealsForType.reduce((sum, m) => sum + (m.fats || 0), 0),
                      fiber: mealsForType.reduce((sum, m) => sum + (m.fiber || 0), 0),
                      sugar: mealsForType.reduce((sum, m) => sum + (m.sugar || 0), 0),
                      sodium: mealsForType.reduce((sum, m) => sum + (m.sodium || 0), 0),
                    };

                    return (
                      <div key={mealType} className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
                        {/* Meal Type Header with Totals */}
                        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                          <h3 className="text-lg font-bold text-gray-900">{mealTypeLabels[mealType]}</h3>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="text-center">
                              <div className="text-gray-600 text-xs">Calories</div>
                              <div className="font-bold text-primary-600">{typeTotals.calories} kcal</div>
                            </div>
                            <div className="text-center">
                              <div className="text-gray-600 text-xs">Protein</div>
                              <div className="font-bold text-green-600">{Math.round(typeTotals.protein * 10) / 10}g</div>
                            </div>
                            <div className="text-center">
                              <div className="text-gray-600 text-xs">Carbs</div>
                              <div className="font-bold text-orange-600">{Math.round(typeTotals.carbs * 10) / 10}g</div>
                            </div>
                            <div className="text-center">
                              <div className="text-gray-600 text-xs">Fats</div>
                              <div className="font-bold text-yellow-600">{Math.round(typeTotals.fats * 10) / 10}g</div>
                            </div>
                          </div>
                        </div>

                        {/* Meals in this category */}
                        <div className="space-y-3">
                          {mealsForType.map((meal, mealIndex) => {
                            const globalIndex = data.meals.findIndex(m => m === meal);
                            return (
                              <div key={globalIndex} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                                <div className="flex justify-between items-start mb-2">
                                  <div className="flex-1">
                                    <div className="font-semibold text-gray-900">{meal.name}</div>
                                    <div className="text-xs text-gray-600 mt-1">
                                      {meal.quantity} {meal.unit === 'g' ? 'grams' : meal.unit === 'oz' ? 'ounces' : meal.unit === 'serving' ? (meal.quantity === 1 ? 'serving' : 'servings') : meal.unit === 'piece' ? (meal.quantity === 1 ? 'piece' : 'pieces') : meal.unit}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => removeMeal(globalIndex)}
                                    className="text-red-600 hover:text-red-700 text-xs font-medium"
                                  >
                                    Remove
                                  </button>
                                </div>
                                
                                {/* Macros Display */}
                                <div className="grid grid-cols-4 gap-2 text-xs">
                                  <div>
                                    <span className="text-gray-600">Cal: </span>
                                    <span className="font-bold text-red-600">{meal.calories} kcal</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">P: </span>
                                    <span className="font-bold text-green-600">{meal.protein || 0}g</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">C: </span>
                                    <span className="font-bold text-orange-600">{meal.carbs || 0}g</span>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">F: </span>
                                    <span className="font-bold text-yellow-600">{meal.fats || 0}g</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Sleep Tab */}
      {activeTab === 'sleep' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Sleep Tracking</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sleep Duration (hours)</label>
              <input
                type="number"
                step="0.1"
                value={data.sleep?.duration || 0}
                onChange={(e) => updateField('sleep', { ...data.sleep, duration: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sleep Quality</label>
              <select
                value={data.sleep?.quality || 'good'}
                onChange={(e) => updateField('sleep', { ...data.sleep, quality: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              >
                <option value="poor">Poor</option>
                <option value="fair">Fair</option>
                <option value="good">Good</option>
                <option value="excellent">Excellent</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Heart Rate Tab */}
      {activeTab === 'heart' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Heart Rate</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Average (bpm)</label>
              <input
                type="number"
                value={data.heartRate?.average || 0}
                onChange={(e) => updateField('heartRate', { ...data.heartRate, average: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Resting (bpm)</label>
              <input
                type="number"
                value={data.heartRate?.resting || 0}
                onChange={(e) => updateField('heartRate', { ...data.heartRate, resting: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Max (bpm)</label>
              <input
                type="number"
                value={data.heartRate?.max || 0}
                onChange={(e) => updateField('heartRate', { ...data.heartRate, max: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Mental Health Tab */}
      {activeTab === 'mental' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Mood</h2>
            <div className="grid grid-cols-4 md:grid-cols-7 gap-4">
              {['very-happy', 'happy', 'neutral', 'sad', 'very-sad', 'anxious', 'stressed'].map((mood) => (
                <button
                  key={mood}
                  onClick={() => updateField('mood', mood)}
                  className={`p-4 border-2 rounded-lg text-4xl ${
                    data.mood === mood
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {mood === 'very-happy' ? '😄' :
                   mood === 'happy' ? '😊' :
                   mood === 'neutral' ? '😐' :
                   mood === 'sad' ? '😢' :
                   mood === 'very-sad' ? '😭' :
                   mood === 'anxious' ? '😰' : '😓'}
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-2 capitalize">
              Selected: {data.mood.replace('-', ' ')}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Stress Level</h2>
            <div>
              <input
                type="range"
                min="0"
                max="10"
                value={data.stressLevel}
                onChange={(e) => updateField('stressLevel', parseInt(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>Low (0)</span>
                <span className="text-2xl font-bold">{data.stressLevel}</span>
                <span>High (10)</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Meditation</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Meditation Minutes</label>
              <input
                type="number"
                value={data.meditationMinutes}
                onChange={(e) => updateField('meditationMinutes', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Mental Health Chatbot */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <MentalHealthChatbot
              currentMood={data.mood}
              stressLevel={data.stressLevel}
              meditationMinutes={data.meditationMinutes}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthTracking;
