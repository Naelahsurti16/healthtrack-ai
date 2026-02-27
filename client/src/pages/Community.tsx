import React, { useState, useEffect } from 'react';
import api, { getServerURL } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Friend {
  _id: string;
  friend: {
    _id: string;
    name: string;
    displayName: string;
    points: number;
    level: number;
    totalBadges: number;
  };
  acceptedAt: string;
}

interface PendingRequest {
  _id: string;
  user: {
    _id: string;
    name: string;
    displayName: string;
    points: number;
    level: number;
    totalBadges: number;
  };
  createdAt: string;
  requestedBy?: string;
}

interface Club {
  _id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  totalMembers: number;
  totalPosts: number;
  isPrivate: boolean;
  members?: Array<{
    userId: string;
    role: string;
  }>;
  createdBy: {
    _id: string;
    name: string;
  };
}

interface HealthPost {
  _id: string;
  userId: {
    _id: string;
    name: string;
  };
  authorName: string;
  content: string;
  type: string;
  imageUrl?: string;
  attachedData?: {
    metric: string;
    value: number;
    achievement: string;
    badge: string;
  };
  clubId?: {
    _id: string;
    name: string;
    category: string;
    icon: string;
  };
  likes: Array<{ userId: string; likedAt: string }>;
  comments: Array<{ userId: string; content: string; commentedAt: string }>;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
  createdAt: string;
}

interface FriendRecommendation {
  _id: string;
  name: string;
  displayName: string;
  points: number;
  level: number;
  sharedClubs: Array<{ name: string; category: string; icon: string }>;
}

interface Activity {
  type: string;
  userId: string;
  userName: string;
  title: string;
  description: string;
  icon: string;
  timestamp: string;
}

const Community: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'feed' | 'clubs' | 'friends' | 'activity'>('feed');
  const [posts, setPosts] = useState<HealthPost[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [clubActivities, setClubActivities] = useState<any>({}); // Map of clubId to activities
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingIncoming, setPendingIncoming] = useState<PendingRequest[]>([]);
  const [pendingOutgoing, setPendingOutgoing] = useState<PendingRequest[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostType, setNewPostType] = useState('achievement');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postImage, setPostImage] = useState<File | null>(null);
  const [postImagePreview, setPostImagePreview] = useState<string | null>(null);
  const [friendRecommendations, setFriendRecommendations] = useState<FriendRecommendation[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      switch (activeTab) {
        case 'feed':
          await fetchPosts();
          break;
        case 'clubs':
          await fetchClubs();
          break;
        case 'friends':
          await fetchFriends();
          break;
        case 'activity':
          await fetchActivityFeed();
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPosts = async () => {
    const response = await api.get('/social/posts?limit=20');
    setPosts(response.data);
  };

  const fetchClubs = async () => {
    const response = await api.get('/social/clubs');
    const clubsData = response.data;
    setClubs(clubsData);
    
    // Fetch activities for each club the user is a member of
    const activitiesMap: any = {};
    const userId = user ? ((user as any)._id || user.id) : null;
    for (const club of clubsData) {
      const isMember = club.members?.some((m: any) => {
        const memberId = typeof m.userId === 'object' ? m.userId._id : m.userId;
        return memberId?.toString() === userId?.toString();
      });
      
      if (isMember) {
        try {
          const activitiesRes = await api.get(`/club-activities/club/${club._id}?upcoming=true`);
          activitiesMap[club._id] = activitiesRes.data;
        } catch (error) {
          console.error(`Error fetching activities for club ${club._id}:`, error);
          activitiesMap[club._id] = [];
        }
      }
    }
    setClubActivities(activitiesMap);
  };

  const fetchFriends = async () => {
    const [friendsRes, recommendationsRes] = await Promise.all([
      api.get('/social/friends'),
      api.get('/social/friends/recommendations')
    ]);
    // Handle both old format (array) and new format (object with friends, pendingIncoming, pendingOutgoing)
    if (Array.isArray(friendsRes.data)) {
      setFriends(friendsRes.data);
      setPendingIncoming([]);
      setPendingOutgoing([]);
    } else {
      setFriends(friendsRes.data.friends || []);
      setPendingIncoming(friendsRes.data.pendingIncoming || []);
      setPendingOutgoing(friendsRes.data.pendingOutgoing || []);
    }
    setFriendRecommendations(recommendationsRes.data);
  };

  const fetchActivityFeed = async () => {
    const response = await api.get('/social/activity-feed?limit=20');
    setActivities(response.data);
  };

  const handleLike = async (postId: string) => {
    try {
      await api.post(`/social/posts/${postId}/like`);
      await fetchPosts();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleComment = async (postId: string, content: string) => {
    try {
      await api.post(`/social/posts/${postId}/comment`, { content });
      await fetchPosts();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }
      setPostImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async () => {
    try {
      let imageUrl = null;
      
      // Upload image first if selected
      if (postImage) {
        setUploadingImage(true);
        const formData = new FormData();
        formData.append('image', postImage);
        const uploadRes = await api.post('/upload/post-image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrl = uploadRes.data.imageUrl;
        setUploadingImage(false);
      }
      
      await api.post('/social/posts', {
        content: newPostContent,
        type: newPostType,
        imageUrl: imageUrl
      });
      
      setNewPostContent('');
      setPostImage(null);
      setPostImagePreview(null);
      setShowCreatePost(false);
      await fetchPosts();
    } catch (error: any) {
      setUploadingImage(false);
      alert('Error creating post: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleSendFriendRequest = async (friendId: string) => {
    try {
      await api.post('/social/friends/request', { friendId });
      alert('Friend request sent!');
      await fetchFriends();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleAcceptFriendRequest = async (requestId: string) => {
    try {
      await api.post(`/social/friends/accept/${requestId}`);
      alert('Friend request accepted!');
      await fetchFriends();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeclineFriendRequest = async (requestId: string) => {
    try {
      await api.delete(`/social/friends/${requestId}`);
      alert('Friend request declined');
      await fetchFriends();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleJoinClub = async (clubId: string) => {
    try {
      await api.post(`/social/clubs/${clubId}/join`, {});
      alert('Joined club successfully!');
      await fetchClubs();
    } catch (error: any) {
      alert('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleLeaveClub = async (clubId: string) => {
    if (window.confirm('Are you sure you want to leave this club?')) {
      try {
        await api.delete(`/social/clubs/${clubId}/leave`);
        alert('Left club successfully!');
        await fetchClubs();
      } catch (error: any) {
        alert('Error: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const isClubMember = (club: Club): boolean => {
    if (!user || !club.members) return false;
    const userId = (user as any)._id || user.id; // Support both _id and id
    return club.members.some((m: any) => {
      const memberId = typeof m.userId === 'object' ? m.userId._id : m.userId;
      return memberId?.toString() === userId?.toString();
    });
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
      <h1 className="text-3xl font-bold mb-6">🌍 Community</h1>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'feed', label: '📱 Feed', icon: '📱' },
            { id: 'clubs', label: '🏃 Clubs', icon: '🏃' },
            { id: 'friends', label: '👥 Friends', icon: '👥' },
            { id: 'activity', label: '🎯 Activity', icon: '🎯' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Tab */}
      {activeTab === 'feed' && (
        <div>
          <button
            onClick={() => setShowCreatePost(!showCreatePost)}
            className="mb-4 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
          >
            {showCreatePost ? 'Cancel' : '+ Create Post'}
          </button>

          {showCreatePost && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">Create New Post</h3>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select
                  value={newPostType}
                  onChange={(e) => setNewPostType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="achievement">Achievement</option>
                  <option value="milestone">Milestone</option>
                  <option value="motivation">Motivation</option>
                  <option value="workout">Workout</option>
                  <option value="progress">Progress</option>
                  <option value="tip">Tip</option>
                  <option value="question">Question</option>
                </select>
              </div>
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share your health achievement, motivation, or ask a question..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4"
                rows={4}
                maxLength={500}
              />
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Attach Image (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {postImagePreview && (
                  <div className="mt-2">
                    <img src={postImagePreview} alt="Preview" className="max-w-full h-48 object-contain rounded-md border border-gray-300" />
                    <button
                      onClick={() => {
                        setPostImage(null);
                        setPostImagePreview(null);
                      }}
                      className="mt-2 text-sm text-red-600 hover:text-red-700"
                    >
                      Remove Image
                    </button>
                  </div>
                )}
              </div>
              <button
                onClick={handleCreatePost}
                disabled={!newPostContent.trim() || uploadingImage}
                className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:bg-gray-300"
              >
                {uploadingImage ? 'Uploading...' : 'Post'}
              </button>
            </div>
          )}

          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
                No posts yet. Be the first to post!
              </div>
            ) : (
              posts.map((post) => (
                <div key={post._id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold">{post.authorName}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(post.createdAt).toLocaleString()}
                        {post.clubId && ` · ${post.clubId.icon} ${post.clubId.name}`}
                      </p>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">{post.type}</span>
                  </div>
                  
                  <p className="mb-4">{post.content}</p>
                  
                  {post.imageUrl && (
                    <div className="mb-4">
                      <img 
                        src={`${getServerURL()}${post.imageUrl}`} 
                        alt="Post" 
                        className="max-w-full h-auto rounded-md border border-gray-300"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  {post.attachedData && (
                    <div className="bg-primary-50 p-3 rounded-md mb-4">
                      <p className="font-semibold text-primary-900">{post.attachedData.achievement}</p>
                      {post.attachedData.badge && <span className="text-2xl">{post.attachedData.badge}</span>}
                    </div>
                  )}

                  <div className="flex gap-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleLike(post._id)}
                      className={`flex items-center gap-2 ${post.isLiked ? 'text-red-600' : 'text-gray-600'}`}
                    >
                      ❤️ {post.likesCount}
                    </button>
                    <button className="flex items-center gap-2 text-gray-600">
                      💬 {post.commentsCount}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Clubs Tab */}
      {activeTab === 'clubs' && (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clubs.length === 0 ? (
              <div className="col-span-full bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
                No clubs available. Create one to get started!
              </div>
            ) : (
              clubs.map((club) => {
                const isMember = isClubMember(club);
                const clubActivitiesList = clubActivities[club._id] || [];
                
                return (
                  <div key={club._id} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-4xl">{club.icon}</div>
                      <div className="flex gap-2">
                        {club.isPrivate && <span className="text-xs bg-gray-200 px-2 py-1 rounded">Private</span>}
                        {isMember && <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Member</span>}
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{club.name}</h3>
                    <p className="text-gray-600 text-sm mb-4">{club.description}</p>
                    <div className="flex gap-2 mb-4">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">{club.category}</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        👥 {club.totalMembers} members
                      </span>
                    </div>
                    
                    {/* Club Activities (only show if member) */}
                    {isMember && clubActivitiesList.length > 0 && (
                      <div className="mb-4 border-t border-gray-200 pt-4">
                        <h4 className="text-sm font-semibold mb-2">📅 Upcoming Activities ({clubActivitiesList.length})</h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {clubActivitiesList.slice(0, 3).map((activity: any) => (
                            <div key={activity._id} className="text-xs bg-blue-50 p-2 rounded border border-blue-100">
                              <p className="font-medium text-blue-900">{activity.title}</p>
                              <p className="text-blue-700">
                                {new Date(activity.scheduledDate).toLocaleDateString()}
                                {activity.startTime && ` • ${activity.startTime}`}
                              </p>
                            </div>
                          ))}
                        </div>
                        {clubActivitiesList.length > 3 && (
                          <p className="text-xs text-gray-500 mt-2">+{clubActivitiesList.length - 3} more activities</p>
                        )}
                      </div>
                    )}
                    
                    {isMember ? (
                      <button
                        onClick={() => handleLeaveClub(club._id)}
                        className="w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                      >
                        Leave Club
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinClub(club._id)}
                        className="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
                      >
                        Join Club
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <div className="space-y-6">
          {/* Pending Incoming Friend Requests */}
          {pendingIncoming.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">📥 Friend Requests ({pendingIncoming.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingIncoming.map((request) => (
                  <div key={request._id} className="border-2 border-yellow-300 rounded-lg p-4 bg-yellow-50">
                    <h3 className="font-semibold">{request.user.displayName}</h3>
                    <p className="text-sm text-gray-600">Level {request.user.level}</p>
                    <p className="text-sm text-gray-600">⭐ {request.user.points} points</p>
                    <p className="text-sm text-gray-600">🏆 {request.user.totalBadges} badges</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Sent {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleAcceptFriendRequest(request._id)}
                        className="flex-1 bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 text-sm"
                      >
                        ✓ Accept
                      </button>
                      <button
                        onClick={() => handleDeclineFriendRequest(request._id)}
                        className="flex-1 bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 text-sm"
                      >
                        ✗ Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Outgoing Friend Requests */}
          {pendingOutgoing.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">📤 Sent Friend Requests ({pendingOutgoing.length})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingOutgoing.map((request) => (
                  <div key={request._id} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                    <h3 className="font-semibold">{request.user.displayName}</h3>
                    <p className="text-sm text-gray-600">Level {request.user.level}</p>
                    <p className="text-sm text-gray-600">⭐ {request.user.points} points</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Sent {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-blue-600 mt-2">⏳ Pending...</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friend Recommendations */}
          {friendRecommendations.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">💡 Recommended Friends</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {friendRecommendations.map((rec) => (
                  <div key={rec._id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold">{rec.displayName}</h3>
                    <p className="text-sm text-gray-600">Level {rec.level}</p>
                    <p className="text-sm text-gray-600">⭐ {rec.points} points</p>
                    {rec.sharedClubs.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Shared Clubs:</p>
                        {rec.sharedClubs.map((club, idx) => (
                          <span key={idx} className="text-xs bg-blue-100 px-2 py-1 rounded mr-1">
                            {club.icon} {club.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <button
                      onClick={() => handleSendFriendRequest(rec._id)}
                      className="mt-3 w-full bg-primary-600 text-white px-3 py-1 rounded-md hover:bg-primary-700 text-sm"
                    >
                      Send Friend Request
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Your Friends */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Your Friends ({friends.length})</h2>
            {friends.length === 0 ? (
              <p className="text-gray-500">No friends yet. Start connecting!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {friends.map((friend) => (
                  <div key={friend._id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold">{friend.friend.displayName}</h3>
                    <p className="text-sm text-gray-600">Level {friend.friend.level}</p>
                    <p className="text-sm text-gray-600">⭐ {friend.friend.points} points</p>
                    <p className="text-sm text-gray-600">🏆 {friend.friend.totalBadges} badges</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Friends since {new Date(friend.acceptedAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Activity Feed Tab */}
      {activeTab === 'activity' && (
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-6 text-center text-gray-500">
              No recent activity
            </div>
          ) : (
            activities.map((activity, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{activity.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{activity.userName}</h3>
                    <p className="text-lg font-medium text-primary-600 mt-1">{activity.title}</p>
                    <p className="text-gray-600 mt-1">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Community;
