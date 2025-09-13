import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await axios.get('/api/posts');
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast.error('Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    
    try {
      // VULNERABLE: Reflected XSS through search parameter
      const response = await axios.get(`/api/posts?search=${encodeURIComponent(searchTerm)}`);
      setPosts(response.data);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Search failed');
    }
  };

  const handleTagFilter = async (tag) => {
    try {
      const response = await axios.get(`/api/posts?tag=${tag}`);
      setPosts(response.data);
      setSelectedTag(tag);
    } catch (error) {
      console.error('Tag filter error:', error);
      toast.error('Filter failed');
    }
  };

  const handleLike = async (postId) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      await axios.post(`/api/posts/${postId}/like`, {
        userId: user?.id || '507f1f77bcf86cd799439011'
      });
      
      fetchPosts();
      toast.success('Post liked!');
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Failed to like post');
    }
  };

  if (loading) {
    return <div className="container"><div className="text-center">Loading posts...</div></div>;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>All Posts</h1>
        
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '80%', display: 'inline-block' }}
            />
            <button type="submit" className="btn" style={{ width: '18%', marginLeft: '2%' }}>
              Search
            </button>
          </div>
        </form>
        
        {/* VULNERABLE: Reflected XSS */}
        {searchTerm && (
          <div className="alert alert-info">
            Search results for: <strong dangerouslySetInnerHTML={{ __html: searchTerm }}></strong>
          </div>
        )}
        
        <div className="mb-3">
          <button 
            onClick={() => { fetchPosts(); setSelectedTag(''); }}
            className={`btn ${selectedTag === '' ? 'btn-primary' : ''}`}
          >
            All Posts
          </button>
          <button 
            onClick={() => handleTagFilter('security')}
            className={`btn ${selectedTag === 'security' ? 'btn-primary' : ''}`}
            style={{ marginLeft: '5px' }}
          >
            Security
          </button>
          <button 
            onClick={() => handleTagFilter('vulnerability')}
            className={`btn ${selectedTag === 'vulnerability' ? 'btn-primary' : ''}`}
            style={{ marginLeft: '5px' }}
          >
            Vulnerability
          </button>
          <button 
            onClick={() => handleTagFilter('education')}
            className={`btn ${selectedTag === 'education' ? 'btn-primary' : ''}`}
            style={{ marginLeft: '5px' }}
          >
            Education
          </button>
        </div>
      </div>

      <div className="grid">
        {posts.map(post => (
          <div key={post._id} className="card">
            <h3>{post.title}</h3>
            <p>By: {post.author?.username || 'Unknown'} | {new Date(post.createdAt).toLocaleDateString()}</p>
            <p>Views: {post.views} | Likes: {post.likes?.length || 0}</p>
            
            {/* VULNERABLE: Stored XSS - content not sanitized */}
            <div 
              className="post-preview"
              dangerouslySetInnerHTML={{ __html: post.content.substring(0, 200) + '...' }}
            ></div>
            
            {post.tags && post.tags.length > 0 && (
              <div className="mt-2">
                {post.tags.map(tag => (
                  <span key={tag} className="badge badge-primary" style={{ marginRight: '5px' }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            <div className="mt-3">
              <a href={`/posts/${post._id}`} className="btn">Read More</a>
              <button 
                onClick={() => handleLike(post._id)}
                className="btn btn-success"
                style={{ marginLeft: '10px' }}
              >
                Like ({post.likes?.length || 0})
              </button>
            </div>
          </div>
        ))}
      </div>

      {posts.length === 0 && (
        <div className="card text-center">
          <h3>No posts found</h3>
          <p>Try adjusting your search criteria or create a new post.</p>
        </div>
      )}
    </div>
  );
};

export default Posts;
