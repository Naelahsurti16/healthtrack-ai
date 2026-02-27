import React, { useState, useEffect } from 'react';
import api from '../services/api';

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

  useEffect(() => {
    fetchTodayData();
  }, []);

  const fetchTodayData = async () => {
    try {
      const response = await api.get('/health/today');
      setData(response.data);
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
      alert('Data saved successfully!');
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

  const addMeal = () => {
    const meal = {
      name: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
    };
    setData({ ...data, meals: [...data.meals, meal] });
  };

  const updateMeal = (index: number, field: string, value: any) => {
    const meals = [...data.meals];
    meals[index] = { ...meals[index], [field]: value };
    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    setData({ ...data, meals, caloriesConsumed: totalCalories });
  };

  const removeMeal = (index: number) => {
    const meals = data.meals.filter((_, i) => i !== index);
    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    setData({ ...data, meals, caloriesConsumed: totalCalories });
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
        <button
          onClick={saveData}
          disabled={saving}
          className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save All'}
        </button>
      </div>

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
            <div className="mb-4">
              <p className="text-lg font-semibold">
                Total Calories: {data.caloriesConsumed} kcal
              </p>
            </div>
            <div className="space-y-4">
              {data.meals.map((meal, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-2">
                    <input
                      type="text"
                      placeholder="Meal name"
                      value={meal.name}
                      onChange={(e) => updateMeal(index, 'name', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="Calories"
                      value={meal.calories}
                      onChange={(e) => updateMeal(index, 'calories', parseInt(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="Protein (g)"
                      value={meal.protein || 0}
                      onChange={(e) => updateMeal(index, 'protein', parseFloat(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="Carbs (g)"
                      value={meal.carbs || 0}
                      onChange={(e) => updateMeal(index, 'carbs', parseFloat(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                    <input
                      type="number"
                      placeholder="Fats (g)"
                      value={meal.fats || 0}
                      onChange={(e) => updateMeal(index, 'fats', parseFloat(e.target.value) || 0)}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                    />
                  </div>
                  <button
                    onClick={() => removeMeal(index)}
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
        </div>
      )}
    </div>
  );
};

export default HealthTracking;
