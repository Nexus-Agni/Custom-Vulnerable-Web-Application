import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setUser(userData);
    fetchUserPosts();
    fetchStats();
  }, []);

  const fetchUserPosts = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      const response = await axios.get(`/api/users/${userData.id}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching user posts:', error);
      toast.error('Failed to fetch posts');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/admin/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  if (!user) {
    return <div className="container"><div className="text-center">Please log in to view dashboard</div></div>;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Dashboard</h1>
        <p>Welcome back, {user.username}!</p>
        
        <div className="alert alert-info">
          <strong>User Info:</strong><br />
          Username: {user.username}<br />
          Email: {user.email}<br />
          Role: {user.role}
        </div>
      </div>

      <div className="card">
        <h2>Your Posts</h2>
        {posts.length === 0 ? (
          <p>You haven't created any posts yet.</p>
        ) : (
          <div className="grid">
            {posts.map(post => (
              <div key={post._id} className="card">
                <h3>{post.title}</h3>
                <p>{post.content.substring(0, 100)}...</p>
                <p>Views: {post.views} | Likes: {post.likes?.length || 0}</p>
                <a href={`/posts/${post._id}`} className="btn">View Post</a>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Site Statistics</h2>
        <div className="grid">
          <div className="card text-center">
            <h3>{stats.totalUsers || 0}</h3>
            <p>Total Users</p>
          </div>
          <div className="card text-center">
            <h3>{stats.totalPosts || 0}</h3>
            <p>Total Posts</p>
          </div>
          <div className="card text-center">
            <h3>{stats.totalComments || 0}</h3>
            <p>Total Comments</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Recent Activity</h2>
        <div className="grid">
          <div className="card">
            <h3>Recent Users</h3>
            <ul>
              {(stats.recentUsers || []).map(user => (
                <li key={user._id}>{user.username} - {new Date(user.createdAt).toLocaleDateString()}</li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3>Recent Posts</h3>
            <ul>
              {(stats.recentPosts || []).map(post => (
                <li key={post._id}>{post.title} - {new Date(post.createdAt).toLocaleDateString()}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
