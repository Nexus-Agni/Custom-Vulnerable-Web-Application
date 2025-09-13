import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Admin = () => {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [settings, setSettings] = useState({});
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // VULNERABLE: No authentication check
      // VULNERABLE: No authorization check
      const [statsRes, usersRes, postsRes, commentsRes, settingsRes] = await Promise.all([
        axios.get('/api/admin/dashboard'),
        axios.get('/api/admin/users'),
        axios.get('/api/admin/posts'),
        axios.get('/api/admin/comments'),
        axios.get('/api/admin/settings')
      ]);
      
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setPosts(postsRes.data);
      setComments(commentsRes.data);
      setSettings(settingsRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to fetch admin data');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await axios.delete(`/api/admin/users/${userId}`);
      toast.success('User deleted successfully');
      fetchDashboardData();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role: newRole });
      toast.success('User role updated successfully');
      fetchDashboardData();
    } catch (error) {
      console.error('Error updating user role:', error);
      toast.error('Failed to update user role');
    }
  };

  const handleModeratePost = async (postId, action) => {
    try {
      await axios.put(`/api/admin/posts/${postId}/moderate`, { action });
      toast.success(`Post ${action}d successfully`);
      fetchDashboardData();
    } catch (error) {
      console.error('Error moderating post:', error);
      toast.error('Failed to moderate post');
    }
  };

  const handleModerateComment = async (commentId, action) => {
    try {
      await axios.put(`/api/admin/comments/${commentId}/moderate`, { action });
      toast.success(`Comment ${action}d successfully`);
      fetchDashboardData();
    } catch (error) {
      console.error('Error moderating comment:', error);
      toast.error('Failed to moderate comment');
    }
  };

  const handleUpdateSettings = async () => {
    try {
      await axios.put('/api/admin/settings', settings);
      toast.success('Settings updated successfully');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Admin Panel</h1>
        
        <div className="alert alert-danger">
          <strong>⚠️ CRITICAL VULNERABILITY:</strong> This admin panel has no authentication or authorization!
          Anyone can access and modify all system settings, users, and content.
        </div>

        <div className="tabs">
          <button 
            className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`btn ${activeTab === 'users' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('users')}
            style={{ marginLeft: '5px' }}
          >
            Users
          </button>
          <button 
            className={`btn ${activeTab === 'posts' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('posts')}
            style={{ marginLeft: '5px' }}
          >
            Posts
          </button>
          <button 
            className={`btn ${activeTab === 'comments' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('comments')}
            style={{ marginLeft: '5px' }}
          >
            Comments
          </button>
          <button 
            className={`btn ${activeTab === 'settings' ? 'btn-primary' : ''}`}
            onClick={() => setActiveTab('settings')}
            style={{ marginLeft: '5px' }}
          >
            Settings
          </button>
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <div className="card">
          <h2>Dashboard Overview</h2>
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
      )}

      {activeTab === 'users' && (
        <div className="card">
          <h2>User Management</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>
                      <select 
                        value={user.role}
                        onChange={(e) => handleUpdateUserRole(user._id, e.target.value)}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button 
                        onClick={() => handleDeleteUser(user._id)}
                        className="btn btn-danger btn-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'posts' && (
        <div className="card">
          <h2>Post Management</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map(post => (
                  <tr key={post._id}>
                    <td>{post.title}</td>
                    <td>{post.author?.username}</td>
                    <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button 
                        onClick={() => handleModeratePost(post._id, 'approve')}
                        className="btn btn-success btn-sm"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleModeratePost(post._id, 'reject')}
                        className="btn btn-warning btn-sm"
                        style={{ marginLeft: '5px' }}
                      >
                        Reject
                      </button>
                      <button 
                        onClick={() => handleModeratePost(post._id, 'delete')}
                        className="btn btn-danger btn-sm"
                        style={{ marginLeft: '5px' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'comments' && (
        <div className="card">
          <h2>Comment Management</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Content</th>
                  <th>Author</th>
                  <th>Post</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {comments.map(comment => (
                  <tr key={comment._id}>
                    <td>{comment.content.substring(0, 50)}...</td>
                    <td>{comment.author?.username}</td>
                    <td>{comment.post?.title}</td>
                    <td>{new Date(comment.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button 
                        onClick={() => handleModerateComment(comment._id, 'approve')}
                        className="btn btn-success btn-sm"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleModerateComment(comment._id, 'reject')}
                        className="btn btn-warning btn-sm"
                        style={{ marginLeft: '5px' }}
                      >
                        Reject
                      </button>
                      <button 
                        onClick={() => handleModerateComment(comment._id, 'delete')}
                        className="btn btn-danger btn-sm"
                        style={{ marginLeft: '5px' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="card">
          <h2>System Settings</h2>
          <div className="form-group">
            <label htmlFor="siteName">Site Name:</label>
            <input
              type="text"
              id="siteName"
              value={settings.siteName || ''}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
            />
          </div>
          
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={settings.allowRegistration !== false}
                onChange={(e) => setSettings({ ...settings, allowRegistration: e.target.checked })}
              />
              {' '}Allow Registration
            </label>
          </div>
          
          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={settings.requireEmailVerification || false}
                onChange={(e) => setSettings({ ...settings, requireEmailVerification: e.target.checked })}
              />
              {' '}Require Email Verification
            </label>
          </div>
          
          <button onClick={handleUpdateSettings} className="btn btn-success">
            Update Settings
          </button>
        </div>
      )}

      <div className="card">
        <h2>Admin Panel Vulnerabilities</h2>
        <div className="alert alert-danger">
          <strong>Critical Security Issues:</strong>
          <ul>
            <li>No authentication required</li>
            <li>No authorization checks</li>
            <li>No CSRF protection</li>
            <li>Full system control accessible to anyone</li>
            <li>Can delete all users and content</li>
            <li>Can modify system settings</li>
            <li>Can promote any user to admin</li>
          </ul>
        </div>
        
        <div className="alert alert-info">
          <strong>What attackers can do:</strong>
          <ul>
            <li>Delete all user accounts</li>
            <li>Promote themselves to admin</li>
            <li>Modify system settings</li>
            <li>Delete all posts and comments</li>
            <li>Access sensitive user information</li>
            <li>Take complete control of the system</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Admin;
