import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const PostDetail = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`/api/posts/${id}`);
      setPost(response.data);
    } catch (error) {
      console.error('Error fetching post:', error);
      toast.error('Failed to fetch post');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await axios.get(`/api/comments/post/${id}`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Failed to fetch comments');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // VULNERABLE: No input sanitization
      // VULNERABLE: No CSRF protection
      const user = JSON.parse(localStorage.getItem('user'));
      
      await axios.post('/api/comments', {
        content: newComment,
        postId: id,
        authorId: user?.id || '507f1f77bcf86cd799439011'
      });
      
      setNewComment('');
      fetchComments();
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const handleLike = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      
      await axios.post(`/api/posts/${id}/like`, {
        userId: user?.id || '507f1f77bcf86cd799439011'
      });
      
      fetchPost();
      toast.success('Post liked!');
    } catch (error) {
      console.error('Error liking post:', error);
      toast.error('Failed to like post');
    }
  };

  if (loading) {
    return <div className="container"><div className="text-center">Loading...</div></div>;
  }

  if (!post) {
    return <div className="container"><div className="alert alert-danger">Post not found</div></div>;
  }

  return (
    <div className="container">
      <div className="card">
        <h1>{post.title}</h1>
        <p>By: {post.author?.username || 'Unknown'} | Views: {post.views}</p>
        <div className="mb-3">
          <button onClick={handleLike} className="btn btn-success">
            Like ({post.likes?.length || 0})
          </button>
        </div>
        
        {/* VULNERABLE: Stored XSS - content not sanitized */}
        <div 
          className="post-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        ></div>
        
        {post.tags && post.tags.length > 0 && (
          <div className="mt-3">
            <strong>Tags: </strong>
            {post.tags.map(tag => (
              <span key={tag} className="badge badge-primary" style={{ marginRight: '5px' }}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Comments ({comments.length})</h2>
        
        <form onSubmit={handleCommentSubmit}>
          <div className="form-group">
            <textarea
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows="3"
            />
          </div>
          <button type="submit" className="btn">Add Comment</button>
        </form>

        <div className="mt-3">
          {comments.map(comment => (
            <div key={comment._id} className="card mb-3">
              <div className="d-flex justify-content-between">
                <strong>{comment.author?.username || 'Anonymous'}</strong>
                <small>{new Date(comment.createdAt).toLocaleString()}</small>
              </div>
              
              {/* VULNERABLE: Stored XSS - comment content not sanitized */}
              <div 
                className="comment-content"
                dangerouslySetInnerHTML={{ __html: comment.content }}
              ></div>
              
              <div className="mt-2">
                <button 
                  className="btn btn-sm"
                  onClick={() => {
                    // VULNERABLE: No authentication check
                    axios.post(`/api/comments/${comment._id}/like`, {
                      userId: '507f1f77bcf86cd799439011'
                    }).then(() => {
                      fetchComments();
                      toast.success('Comment liked!');
                    }).catch(error => {
                      console.error('Error liking comment:', error);
                      toast.error('Failed to like comment');
                    });
                  }}
                >
                  Like ({comment.likes?.length || 0})
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
