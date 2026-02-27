import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [badges, setBadges] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [badgesRes, statsRes] = await Promise.all([
        api.get('/gamification/badges'),
        api.get('/gamification/stats'),
      ]);
      setBadges(badgesRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkBadges = async () => {
    try {
      await api.post('/gamification/check-badges');
      fetchProfileData();
      alert('Badges checked! You may have earned new badges.');
    } catch (error) {
      console.error('Error checking badges:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-1">Your health journey and achievements</p>
      </div>

      {/* User Info */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Name</p>
            <p className="text-lg font-semibold">{user?.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="text-lg font-semibold">{user?.email}</p>
          </div>
          {user?.age && (
            <div>
              <p className="text-sm text-gray-600">Age</p>
              <p className="text-lg font-semibold">{user.age} years</p>
            </div>
          )}
          {user?.height && (
            <div>
              <p className="text-sm text-gray-600">Height</p>
              <p className="text-lg font-semibold">{user.height} cm</p>
            </div>
          )}
          {user?.weight && (
            <div>
              <p className="text-sm text-gray-600">Weight</p>
              <p className="text-lg font-semibold">{user.weight} kg</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-4xl mb-2">🏆</div>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBadges}</p>
              <p className="text-sm text-gray-600">Total Badges</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-4xl mb-2">🔥</div>
              <p className="text-3xl font-bold text-gray-900">{stats.currentStreak}</p>
              <p className="text-sm text-gray-600">Day Streak</p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="text-center">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-3xl font-bold text-gray-900">{stats.weeklyActivity}</p>
              <p className="text-sm text-gray-600">Weekly Activity</p>
            </div>
          </div>
        </div>
      )}

      {/* Badges */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Badges & Achievements</h2>
          <button
            onClick={checkBadges}
            className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 text-sm"
          >
            Check for New Badges
          </button>
        </div>
        {badges.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {badges.map((badge) => (
              <div
                key={badge._id}
                className="border-2 border-gray-200 rounded-lg p-4 text-center hover:border-primary-500 transition-colors"
              >
                <div className="text-4xl mb-2">{badge.icon}</div>
                <p className="font-semibold text-sm">{badge.name}</p>
                <p className="text-xs text-gray-500 mt-1">{badge.description}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {new Date(badge.earnedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No badges yet. Keep tracking your health to earn badges!</p>
        )}
      </div>
    </div>
  );
};

export default Profile;
