import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface TodayData {
  steps: number;
  distance: number;
  caloriesBurned: number;
  waterIntake: number;
  sleep?: { duration: number; quality: string };
  heartRate?: { average: number };
  stressLevel: number;
  mood: string;
}

interface Alert {
  type: string;
  category: string;
  message: string;
  description: string;
  severity: string;
}

const Dashboard: React.FC = () => {
  const [todayData, setTodayData] = useState<TodayData | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [todayRes, alertsRes] = await Promise.all([
        api.get('/health/today'),
        api.get('/alerts'),
      ]);
      setTodayData(todayRes.data);
      setAlerts(alertsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const stats = [
    { label: 'Steps', value: todayData?.steps || 0, icon: '👣', color: 'bg-blue-500', link: '/track' },
    { label: 'Distance', value: `${(todayData?.distance || 0).toFixed(1)} km`, icon: '🚶', color: 'bg-green-500', link: '/track' },
    { label: 'Calories', value: todayData?.caloriesBurned || 0, icon: '🔥', color: 'bg-orange-500', link: '/track' },
    { label: 'Water', value: `${(todayData?.waterIntake || 0) / 1000}L`, icon: '💧', color: 'bg-cyan-500', link: '/track' },
    { label: 'Sleep', value: `${todayData?.sleep?.duration?.toFixed(1) || 0}h`, icon: '😴', color: 'bg-purple-500', link: '/track' },
    { label: 'Heart Rate', value: `${todayData?.heartRate?.average || 0} bpm`, icon: '❤️', color: 'bg-red-500', link: '/track' },
  ];

  const moodEmojis: { [key: string]: string } = {
    'very-happy': '😄',
    'happy': '😊',
    'neutral': '😐',
    'sad': '😢',
    'very-sad': '😭',
    'anxious': '😰',
    'stressed': '😓',
  };

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's your health overview for today.</p>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.slice(0, 3).map((alert, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg ${
                alert.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                alert.type === 'info' ? 'bg-blue-50 border border-blue-200' :
                'bg-green-50 border border-green-200'
              }`}
            >
              <div className="flex">
                <div className="flex-shrink-0">
                  {alert.type === 'warning' ? '⚠️' : alert.type === 'info' ? 'ℹ️' : '✅'}
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium">{alert.message}</h3>
                  <p className="text-sm mt-1">{alert.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {stats.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} rounded-full p-4 text-3xl`}>
                {stat.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Mood and Stress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Mood</h2>
          <div className="text-6xl text-center mb-2">
            {moodEmojis[todayData?.mood || 'neutral']}
          </div>
          <p className="text-center text-gray-600 capitalize">
            {todayData?.mood?.replace('-', ' ') || 'Not set'}
          </p>
          <Link
            to="/track"
            className="block mt-4 text-center text-primary-600 hover:text-primary-700"
          >
            Update mood →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Stress Level</h2>
          <div className="mb-2">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Low</span>
              <span>High</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full ${
                  (todayData?.stressLevel || 5) <= 3 ? 'bg-green-500' :
                  (todayData?.stressLevel || 5) <= 6 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${((todayData?.stressLevel || 5) / 10) * 100}%` }}
              ></div>
            </div>
          </div>
          <p className="text-center text-2xl font-bold text-gray-900">
            {todayData?.stressLevel || 5}/10
          </p>
          <Link
            to="/track"
            className="block mt-4 text-center text-primary-600 hover:text-primary-700"
          >
            Track stress →
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/track"
            className="text-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <div className="text-3xl mb-2">📝</div>
            <div className="text-sm font-medium">Log Activity</div>
          </Link>
          <Link
            to="/goals"
            className="text-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <div className="text-3xl mb-2">🎯</div>
            <div className="text-sm font-medium">Set Goals</div>
          </Link>
          <Link
            to="/analytics"
            className="text-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <div className="text-3xl mb-2">📈</div>
            <div className="text-sm font-medium">View Analytics</div>
          </Link>
          <Link
            to="/medical"
            className="text-center p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <div className="text-3xl mb-2">🏥</div>
            <div className="text-sm font-medium">Medical Records</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
