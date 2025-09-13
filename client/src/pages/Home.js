import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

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

  return (
    <div>
      <div className="card">
        <h1>Welcome to Vulnerable MERN App</h1>
        <p>This application contains intentional security vulnerabilities for educational purposes only.</p>
        
        <div className="alert alert-warning">
          <strong>⚠️ WARNING:</strong> This application is intentionally vulnerable and should only be used in isolated, controlled environments for educational purposes.
        </div>
      </div>

      <div className="card">
        <h2>Search Posts</h2>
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
      </div>

      <div className="card">
        <h2>Recent Posts</h2>
        <div className="grid">
          {posts.slice(0, 6).map(post => (
            <div key={post._id} className="card">
              <h3>{post.title}</h3>
              <p>By: {post.author?.username || 'Unknown'}</p>
              <p>{post.content.substring(0, 100)}...</p>
              <a href={`/posts/${post._id}`} className="btn">Read More</a>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Vulnerabilities Included</h2>
        <ul>
          <li>NoSQL Injection in authentication</li>
          <li>Cross-Site Scripting (XSS) in comments and search</li>
          <li>Insecure file upload without validation</li>
          <li>Command injection in ping functionality</li>
          <li>Weak session management</li>
          <li>Insecure Direct Object References</li>
          <li>Cross-Site Request Forgery (CSRF)</li>
          <li>Information disclosure through verbose errors</li>
        </ul>
      </div>
    </div>
  );
};

export default Home;
