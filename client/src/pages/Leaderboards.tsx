import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface LeaderboardEntry {
  userId: string;
  rank: number;
  score: number;
  previousRank?: number;
  displayName: string;
  badge?: string;
  lastUpdated: string;
}

interface Leaderboard {
  _id: string;
  name: string;
  description: string;
  type: string;
  metric: string;
  period: string;
  scope: string;
  startDate: string;
  endDate: string;
  entries: LeaderboardEntry[];
  userRank?: number;
  userScore?: number;
  clubId?: {
    _id: string;
    name: string;
    category: string;
    icon: string;
  };
}

const Leaderboards: React.FC = () => {
  const [leaderboards, setLeaderboards] = useState<Leaderboard[]>([]);
  const [selectedLeaderboard, setSelectedLeaderboard] = useState<Leaderboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<{ type?: string; period?: string; scope?: string }>({});

  useEffect(() => {
    fetchLeaderboards();
  }, [filter]);

  const fetchLeaderboards = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.type) params.append('type', filter.type);
      if (filter.period) params.append('period', filter.period);
      if (filter.scope) params.append('scope', filter.scope);
      
      const response = await api.get(`/leaderboards?${params.toString()}`);
      setLeaderboards(response.data);
      
      if (response.data.length > 0 && !selectedLeaderboard) {
        const fullLeaderboard = await api.get(`/leaderboards/${response.data[0]._id}`);
        setSelectedLeaderboard(fullLeaderboard.data);
      }
    } catch (error) {
      console.error('Error fetching leaderboards:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaderboardSelect = async (id: string) => {
    try {
      const response = await api.get(`/leaderboards/${id}`);
      setSelectedLeaderboard(response.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  const updateRankings = async (id: string) => {
    try {
      await api.post(`/leaderboards/update-ranking/${id}`);
      alert('Rankings updated!');
      await handleLeaderboardSelect(id);
    } catch (error: any) {
      alert('Error updating rankings: ' + (error.response?.data?.message || error.message));
    }
  };

  const formatScore = (score: number, type: string, metric: string) => {
    if (type === 'improvement') {
      return `${score.toFixed(1)}%`;
    }
    if (metric === 'steps' || metric === 'active-minutes') {
      return score.toLocaleString();
    }
    if (metric === 'distance') {
      return `${(score / 1000).toFixed(2)} km`;
    }
    if (metric === 'calories') {
      return `${score.toLocaleString()} cal`;
    }
    return score.toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">🏆 Leaderboards</h1>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex flex-wrap gap-4">
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            value={filter.type || ''}
            onChange={(e) => setFilter({ ...filter, type: e.target.value || undefined })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
          >
            <option value="">All Types</option>
            <option value="activity">Activity</option>
            <option value="consistency">Consistency</option>
            <option value="improvement">Improvement</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Period</label>
          <select
            value={filter.period || ''}
            onChange={(e) => setFilter({ ...filter, period: e.target.value || undefined })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
          >
            <option value="">All Periods</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Scope</label>
          <select
            value={filter.scope || ''}
            onChange={(e) => setFilter({ ...filter, scope: e.target.value || undefined })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
          >
            <option value="">All Scopes</option>
            <option value="global">Global</option>
            <option value="friends">Friends</option>
            <option value="club">Club</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard List */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-semibold mb-4">Available Leaderboards</h2>
          <div className="space-y-2">
            {leaderboards.length === 0 ? (
              <p className="text-gray-500">No leaderboards available</p>
            ) : (
              leaderboards.map((lb) => (
                <div
                  key={lb._id}
                  onClick={() => handleLeaderboardSelect(lb._id)}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedLeaderboard?._id === lb._id
                      ? 'bg-primary-50 border-primary-500'
                      : 'bg-white border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <h3 className="font-semibold">{lb.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{lb.description}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {lb.type}
                    </span>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {lb.period}
                    </span>
                    {lb.clubId && (
                      <span className="text-xs bg-blue-100 px-2 py-1 rounded">
                        {lb.clubId.icon} {lb.clubId.name}
                      </span>
                    )}
                  </div>
                  {lb.userRank && (
                    <p className="text-sm font-medium text-primary-600 mt-2">
                      Your Rank: #{lb.userRank}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Leaderboard Rankings */}
        <div className="lg:col-span-2">
          {selectedLeaderboard ? (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold">{selectedLeaderboard.name}</h2>
                  <p className="text-gray-600 mt-1">{selectedLeaderboard.description}</p>
                </div>
                <button
                  onClick={() => updateRankings(selectedLeaderboard._id)}
                  className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 text-sm"
                >
                  🔄 Update Rankings
                </button>
              </div>

              <div className="mb-4 text-sm text-gray-600">
                Period: {new Date(selectedLeaderboard.startDate).toLocaleDateString()} - {new Date(selectedLeaderboard.endDate).toLocaleDateString()}
              </div>

              {selectedLeaderboard.entries.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No entries yet</p>
              ) : (
                <div className="space-y-2">
                  {/* Top 3 */}
                  {selectedLeaderboard.entries.slice(0, 3).map((entry, index) => (
                    <div
                      key={entry.userId}
                      className={`p-4 rounded-lg border-2 ${
                        index === 0
                          ? 'bg-yellow-50 border-yellow-300'
                          : index === 1
                          ? 'bg-gray-50 border-gray-300'
                          : index === 2
                          ? 'bg-orange-50 border-orange-300'
                          : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-2xl font-bold w-8 text-center">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${entry.rank}`}
                          </div>
                          <div>
                            <p className="font-semibold">{entry.displayName}</p>
                            {entry.previousRank && entry.previousRank !== entry.rank && (
                              <p className="text-xs text-gray-500">
                                {entry.rank < entry.previousRank ? '⬆️' : '⬇️'} From #{entry.previousRank}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">{formatScore(entry.score, selectedLeaderboard.type, selectedLeaderboard.metric)}</p>
                          {entry.badge && <p className="text-xl">{entry.badge}</p>}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Rest of the rankings */}
                  {selectedLeaderboard.entries.slice(3).map((entry) => (
                    <div
                      key={entry.userId}
                      className="p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-lg font-bold w-8 text-center">#{entry.rank}</div>
                          <div>
                            <p className="font-medium">{entry.displayName}</p>
                            {entry.previousRank && entry.previousRank !== entry.rank && (
                              <p className="text-xs text-gray-500">
                                {entry.rank < entry.previousRank ? '⬆️' : '⬇️'} From #{entry.previousRank}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatScore(entry.score, selectedLeaderboard.type, selectedLeaderboard.metric)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedLeaderboard.userRank && selectedLeaderboard.userRank > 3 && (
                <div className="mt-4 p-4 bg-primary-50 border-2 border-primary-300 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-primary-900">Your Rank: #{selectedLeaderboard.userRank}</p>
                      <p className="text-sm text-primary-700">
                        Score: {formatScore(selectedLeaderboard.userScore || 0, selectedLeaderboard.type, selectedLeaderboard.metric)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
              Select a leaderboard to view rankings
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboards;
