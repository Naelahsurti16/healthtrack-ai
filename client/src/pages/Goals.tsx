import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface Goal {
  _id: string;
  type: string;
  target: number;
  current: number;
  unit: string;
  startDate: string;
  endDate: string;
  frequency: string;
  status: string;
  progressPercent?: number;
}

const Goals: React.FC = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    type: 'steps',
    target: '',
    unit: '',
    endDate: '',
    frequency: 'daily',
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await api.get('/goals/progress');
      setGoals(response.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const goalData: any = {
        ...formData,
        target: parseFloat(formData.target),
      };
      
      // Only include endDate if it's provided
      if (!formData.endDate || formData.endDate.trim() === '') {
        delete goalData.endDate;
      }
      
      await api.post('/goals', goalData);
      setShowForm(false);
      setFormData({
        type: 'steps',
        target: '',
        unit: '',
        endDate: '',
        frequency: 'daily',
      });
      fetchGoals();
    } catch (error: any) {
      alert('Error creating goal: ' + (error.response?.data?.message || error.message));
    }
  };

  const deleteGoal = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      try {
        await api.delete(`/goals/${id}`);
        fetchGoals();
      } catch (error) {
        console.error('Error deleting goal:', error);
      }
    }
  };

  const goalTypes = [
    { value: 'steps', label: 'Steps', unit: 'steps' },
    { value: 'distance', label: 'Distance', unit: 'km' },
    { value: 'calories', label: 'Calories Burned', unit: 'kcal' },
    { value: 'water', label: 'Water Intake', unit: 'ml' },
    { value: 'sleep', label: 'Sleep Duration', unit: 'hours' },
    { value: 'workout', label: 'Workouts', unit: 'workouts' },
    { value: 'meditation', label: 'Meditation', unit: 'minutes' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const activeGoals = goals.filter(g => g.status === 'active');
  const completedGoals = goals.filter(g => g.status === 'completed');

  return (
    <div className="px-4 py-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Goals</h1>
          <p className="text-gray-600 mt-1">Set and track your health goals</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
        >
          {showForm ? 'Cancel' : '+ New Goal'}
        </button>
      </div>

      {/* Goal Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Create New Goal</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Goal Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => {
                    const selected = goalTypes.find(gt => gt.value === e.target.value);
                    setFormData({
                      ...formData,
                      type: e.target.value,
                      unit: selected?.unit || '',
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                >
                  {goalTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target</label>
                <input
                  type="number"
                  required
                  value={formData.target}
                  onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
            >
              Create Goal
            </button>
          </form>
        </div>
      )}

      {/* Active Goals */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Active Goals</h2>
        {activeGoals.length > 0 ? (
          <div className="space-y-4">
            {activeGoals.map((goal) => (
              <div key={goal._id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold capitalize">{goal.type.replace('-', ' ')}</h3>
                    <p className="text-sm text-gray-600">
                      Target: {goal.target} {goal.unit} • {goal.frequency}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteGoal(goal._id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress: {goal.current} / {goal.target} {goal.unit}</span>
                    <span>{Math.round(goal.progressPercent || 0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-primary-600 h-4 rounded-full transition-all"
                      style={{ width: `${Math.min(goal.progressPercent || 0, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Ends: {new Date(goal.endDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No active goals. Create one to get started!</p>
        )}
      </div>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Completed Goals</h2>
          <div className="space-y-4">
            {completedGoals.map((goal) => (
              <div key={goal._id} className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold capitalize flex items-center">
                      ✅ {goal.type.replace('-', ' ')}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Achieved: {goal.current} {goal.unit} / {goal.target} {goal.unit}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteGoal(goal._id)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
