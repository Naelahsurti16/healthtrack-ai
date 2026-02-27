import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [badges, setBadges] = useState<any[]>([]);
  const [allBadges, setAllBadges] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showLocked, setShowLocked] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const [badgesRes, allBadgesRes, statsRes] = await Promise.all([
        api.get('/gamification/badges'),
        api.get('/gamification/badges/all'),
        api.get('/gamification/stats'),
      ]);
      setBadges(badgesRes.data);
      setAllBadges(allBadgesRes.data);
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
          <div className="flex gap-3">
            <button
              onClick={() => setShowLocked(!showLocked)}
              className={`px-4 py-2 rounded-md text-sm ${
                showLocked 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {showLocked ? 'Hide Locked' : 'Show All'}
            </button>
            <button
              onClick={checkBadges}
              className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 text-sm"
            >
              Check for New Badges
            </button>
          </div>
        </div>
        
        {allBadges.length > 0 ? (
          <div>
            {/* Stats Summary */}
            <div className="mb-4 text-sm text-gray-600">
              <span className="font-semibold text-primary-600">{badges.length}</span> earned • 
              <span className="font-semibold text-gray-400"> {allBadges.length - badges.length}</span> locked
            </div>
            
            {/* Badges Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {(showLocked ? allBadges : allBadges.filter((b: any) => b.earned)).map((badge: any) => {
                const isEarned = badge.earned || false;
                return (
                  <div
                    key={badge.badgeType || badge._id}
                    className={`border-2 rounded-lg p-4 text-center transition-all relative ${
                      isEarned
                        ? 'border-green-300 bg-green-50 hover:border-green-500'
                        : 'border-gray-200 bg-gray-50 opacity-60 hover:border-gray-400'
                    }`}
                    title={isEarned ? `Earned: ${badge.earnedAt ? new Date(badge.earnedAt).toLocaleDateString() : 'Recently'}` : `Requirement: ${badge.requirement || badge.description}`}
                  >
                    <div className={`text-4xl mb-2 ${!isEarned ? 'grayscale opacity-50' : ''}`}>
                      {badge.icon}
                    </div>
                    {!isEarned && (
                      <div className="absolute top-2 right-2">
                        <span className="text-xs bg-gray-600 text-white px-2 py-1 rounded-full">🔒</span>
                      </div>
                    )}
                    <p className={`font-semibold text-sm ${!isEarned ? 'text-gray-500' : 'text-gray-900'}`}>
                      {badge.name}
                    </p>
                    <p className={`text-xs mt-1 ${!isEarned ? 'text-gray-400' : 'text-gray-600'}`}>
                      {badge.description}
                    </p>
                    {isEarned && badge.earnedAt && (
                      <p className="text-xs text-green-600 mt-2 font-medium">
                        ✓ {new Date(badge.earnedAt).toLocaleDateString()}
                      </p>
                    )}
                    {!isEarned && badge.requirement && (
                      <p className="text-xs text-gray-500 mt-2 italic">
                        {badge.requirement}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Category Filter (optional enhancement) */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                💡 <strong>Tip:</strong> Complete goals to unlock goal-specific badges! Each goal type has its own achievement badge.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">No badges available. Keep tracking your health to earn badges!</p>
        )}
      </div>
    </div>
  );
};

export default Profile;
