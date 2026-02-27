import React, { useState, useEffect } from 'react';
import api from '../services/api';

interface Club {
  _id: string;
  name: string;
  icon: string;
  category: string;
}

interface ClubActivity {
  _id: string;
  clubId: Club;
  createdBy: {
    _id: string;
    name: string;
  };
  title: string;
  description: string;
  activityType: string;
  scheduledDate: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  isOnline: boolean;
  maxParticipants?: number;
  participants: Array<{
    userId: { _id: string; name: string };
    status: string;
    joinedAt: string;
  }>;
  status: string;
  createdAt: string;
}

const ClubActivities: React.FC = () => {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClub, setSelectedClub] = useState<string>('');
  const [activities, setActivities] = useState<ClubActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    clubId: '',
    title: '',
    description: '',
    activityType: 'workout',
    scheduledDate: '',
    startTime: '',
    endTime: '',
    location: '',
    isOnline: false,
    maxParticipants: ''
  });

  useEffect(() => {
    fetchClubs();
  }, []);

  useEffect(() => {
    if (selectedClub) {
      fetchActivities(selectedClub);
    }
  }, [selectedClub]);

  const fetchClubs = async () => {
    try {
      const response = await api.get('/social/clubs?myClubs=true');
      setClubs(response.data);
      if (response.data.length > 0 && !selectedClub) {
        setSelectedClub(response.data[0]._id);
        setFormData({ ...formData, clubId: response.data[0]._id });
      }
    } catch (error) {
      console.error('Error fetching clubs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async (clubId: string) => {
    try {
      const response = await api.get(`/club-activities/club/${clubId}?upcoming=true`);
      setActivities(response.data);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        maxParticipants: formData.maxParticipants ? parseInt(formData.maxParticipants) : null
      };
      await api.post('/club-activities', dataToSend);
      alert('Activity created successfully!');
      setShowCreateForm(false);
      setFormData({
        clubId: selectedClub || '',
        title: '',
        description: '',
        activityType: 'workout',
        scheduledDate: '',
        startTime: '',
        endTime: '',
        location: '',
        isOnline: false,
        maxParticipants: ''
      });
      if (selectedClub) {
        await fetchActivities(selectedClub);
      }
    } catch (error: any) {
      alert('Error creating activity: ' + (error.response?.data?.message || error.message));
    }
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
      <h1 className="text-3xl font-bold mb-6">📅 Club Activities</h1>

      {clubs.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <p className="text-gray-500 mb-4">You need to join a club first to create activities.</p>
          <a href="/community" className="text-primary-600 hover:text-primary-700 underline">
            Go to Community to join clubs
          </a>
        </div>
      ) : (
        <>
          {/* Club Selector */}
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Club</label>
            <select
              value={selectedClub}
              onChange={(e) => {
                setSelectedClub(e.target.value);
                setFormData({ ...formData, clubId: e.target.value });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
            >
              {clubs.map((club) => (
                <option key={club._id} value={club._id}>
                  {club.icon} {club.name}
                </option>
              ))}
            </select>
          </div>

          {/* Create Activity Button */}
          <div className="mb-6">
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
            >
              {showCreateForm ? 'Cancel' : '+ Create New Activity'}
            </button>
          </div>

          {/* Create Activity Form */}
          {showCreateForm && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Create Club Activity</h2>
              <form onSubmit={handleCreateActivity}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Activity Type</label>
                    <select
                      value={formData.activityType}
                      onChange={(e) => setFormData({ ...formData, activityType: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="workout">Workout</option>
                      <option value="challenge">Challenge</option>
                      <option value="meetup">Meetup</option>
                      <option value="event">Event</option>
                      <option value="workshop">Workshop</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date *</label>
                    <input
                      type="date"
                      value={formData.scheduledDate}
                      onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="e.g., Central Park"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                    <input
                      type="number"
                      value={formData.maxParticipants}
                      onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Leave empty for unlimited"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isOnline}
                      onChange={(e) => setFormData({ ...formData, isOnline: e.target.checked })}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Online Activity</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
                >
                  Create Activity
                </button>
              </form>
            </div>
          )}

          {/* Activities List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Upcoming Activities</h2>
            {activities.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
                No activities scheduled yet. Create one to get started!
              </div>
            ) : (
              activities.map((activity) => (
                <div key={activity._id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{activity.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {activity.clubId.icon} {activity.clubId.name} • {activity.activityType}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      activity.status === 'upcoming' ? 'bg-green-100 text-green-800' :
                      activity.status === 'ongoing' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {activity.status}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-4">{activity.description}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <span className="font-medium">Date:</span>
                      <p className="text-gray-600">{new Date(activity.scheduledDate).toLocaleDateString()}</p>
                    </div>
                    {activity.startTime && (
                      <div>
                        <span className="font-medium">Time:</span>
                        <p className="text-gray-600">{activity.startTime}{activity.endTime ? ` - ${activity.endTime}` : ''}</p>
                      </div>
                    )}
                    {activity.location && (
                      <div>
                        <span className="font-medium">Location:</span>
                        <p className="text-gray-600">{activity.location}</p>
                      </div>
                    )}
                    {activity.maxParticipants && (
                      <div>
                        <span className="font-medium">Participants:</span>
                        <p className="text-gray-600">{activity.participants.length} / {activity.maxParticipants}</p>
                      </div>
                    )}
                  </div>

                  {activity.isOnline && (
                    <p className="text-sm text-blue-600 mb-4">🌐 Online Activity</p>
                  )}

                  <div className="flex justify-end items-center pt-4 border-t border-gray-200">
                    <span className="text-sm text-gray-600">
                      👥 {activity.participants.length} {activity.participants.length === 1 ? 'participant' : 'participants'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ClubActivities;
