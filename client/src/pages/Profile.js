import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const Profile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    fetchUser();
    fetchUserPosts();
  }, [id]);

  const fetchUser = async () => {
    try {
      // VULNERABLE: IDOR - can access any user profile
      const response = await axios.get(`/api/users/${id}`);
      setUser(response.data);
      setEditData({
        firstName: response.data.profile?.firstName || '',
        lastName: response.data.profile?.lastName || '',
        bio: response.data.profile?.bio || ''
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      toast.error('Failed to fetch user profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await axios.get(`/api/users/${id}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching user posts:', error);
      toast.error('Failed to fetch user posts');
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      // VULNERABLE: No authentication check
      // VULNERABLE: No authorization check
      // VULNERABLE: No CSRF protection
      await axios.put(`/api/users/${id}`, {
        profile: editData
      });
      
      setIsEditing(false);
      fetchUser();
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    fetchUser();
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      // VULNERABLE: No authentication check
      // VULNERABLE: No authorization check
      await axios.delete(`/api/users/${id}`);
      toast.success('User deleted successfully');
      window.location.href = '/';
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  if (loading) {
    return <div className="container"><div className="text-center">Loading profile...</div></div>;
  }

  if (!user) {
    return <div className="container"><div className="alert alert-danger">User not found</div></div>;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>User Profile</h1>
        
        <div className="alert alert-warning">
          <strong>Vulnerabilities:</strong>
          <ul>
            <li>Insecure Direct Object Reference (IDOR)</li>
            <li>No authentication required</li>
            <li>No authorization checks</li>
            <li>Can view/edit/delete any user profile</li>
          </ul>
        </div>

        <div className="row">
          <div className="col-md-6">
            <h2>Profile Information</h2>
            
            {isEditing ? (
              <div>
                <div className="form-group">
                  <label htmlFor="firstName">First Name:</label>
                  <input
                    type="text"
                    id="firstName"
                    value={editData.firstName}
                    onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="lastName">Last Name:</label>
                  <input
                    type="text"
                    id="lastName"
                    value={editData.lastName}
                    onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="bio">Bio:</label>
                  <textarea
                    id="bio"
                    value={editData.bio}
                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                    rows="4"
                  />
                </div>
                
                <button onClick={handleSave} className="btn btn-success">Save</button>
                <button onClick={handleCancel} className="btn" style={{ marginLeft: '10px' }}>Cancel</button>
              </div>
            ) : (
              <div>
                <p><strong>Username:</strong> {user.username}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role}</p>
                <p><strong>First Name:</strong> {user.profile?.firstName || 'Not set'}</p>
                <p><strong>Last Name:</strong> {user.profile?.lastName || 'Not set'}</p>
                <p><strong>Bio:</strong> {user.profile?.bio || 'No bio available'}</p>
                <p><strong>Member Since:</strong> {new Date(user.createdAt).toLocaleDateString()}</p>
                
                <div className="mt-3">
                  <button onClick={handleEdit} className="btn">Edit Profile</button>
                  <button onClick={handleDelete} className="btn btn-danger" style={{ marginLeft: '10px' }}>
                    Delete User
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="col-md-6">
            <h2>User Statistics</h2>
            <p><strong>Posts:</strong> {posts.length}</p>
            <p><strong>Total Views:</strong> {posts.reduce((sum, post) => sum + post.views, 0)}</p>
            <p><strong>Total Likes:</strong> {posts.reduce((sum, post) => sum + (post.likes?.length || 0), 0)}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>User Posts</h2>
        {posts.length === 0 ? (
          <p>This user hasn't created any posts yet.</p>
        ) : (
          <div className="grid">
            {posts.map(post => (
              <div key={post._id} className="card">
                <h3>{post.title}</h3>
                <p>{post.content.substring(0, 100)}...</p>
                <p>Views: {post.views} | Likes: {post.likes?.length || 0}</p>
                <a href={`/posts/${post._id}`} className="btn">Read More</a>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2>IDOR Exploitation Examples</h2>
        <div className="alert alert-danger">
          <strong>Try accessing different user profiles:</strong>
          <ul>
            <li>Change the user ID in the URL: <code>/profile/507f1f77bcf86cd799439011</code></li>
            <li>Try sequential IDs: <code>/profile/1</code>, <code>/profile/2</code>, etc.</li>
            <li>Use MongoDB ObjectId patterns</li>
            <li>Access admin profiles to see sensitive information</li>
          </ul>
        </div>
        
        <div className="alert alert-info">
          <strong>What you can do:</strong>
          <ul>
            <li>View any user's personal information</li>
            <li>Edit any user's profile</li>
            <li>Delete any user account</li>
            <li>Access admin-only information</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Profile;
