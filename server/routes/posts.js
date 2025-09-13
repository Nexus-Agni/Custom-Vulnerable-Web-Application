const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// VULNERABLE: Get all posts (no authentication required)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search, tag } = req.query;
    
    let query = {};
    
    // VULNERABLE: Search functionality with potential NoSQL injection
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (tag) {
      query.tags = { $in: [tag] };
    }
    
    const posts = await Post.find(query)
      .populate('author', 'username email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    res.json(posts);
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      error: 'Failed to fetch posts',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Get post by ID (IDOR)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const post = await Post.findById(id)
      .populate('author', 'username email profile')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'username'
        }
      });
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // VULNERABLE: Increment view count without validation
    post.views += 1;
    await post.save();
    
    res.json(post);
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      error: 'Failed to fetch post',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Create post (CSRF vulnerability)
router.post('/', async (req, res) => {
  try {
    const { title, content, tags, isPublic } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No CSRF protection
    // VULNERABLE: Minimal input validation
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }
    
    // VULNERABLE: No content sanitization
    const post = new Post({
      title,
      content, // VULNERABLE: Raw content without sanitization
      tags: tags || [],
      isPublic: isPublic !== false,
      author: req.body.authorId || '507f1f77bcf86cd799439011' // VULNERABLE: Hardcoded author ID
    });
    
    await post.save();
    
    res.status(201).json({
      message: 'Post created successfully',
      post: post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      error: 'Failed to create post',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Update post (no authorization)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No CSRF protection
    
    const post = await Post.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: false }
    );
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    res.json({
      message: 'Post updated successfully',
      post: post
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      error: 'Failed to update post',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Delete post (no authorization)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const post = await Post.findByIdAndDelete(id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // VULNERABLE: Delete comments without proper cleanup
    await Comment.deleteMany({ post: id });
    
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      error: 'Failed to delete post',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Like post (CSRF vulnerability)
router.post('/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No CSRF protection
    
    const post = await Post.findById(id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // VULNERABLE: No validation of userId
    if (!post.likes.includes(userId)) {
      post.likes.push(userId);
      await post.save();
    }
    
    res.json({
      message: 'Post liked successfully',
      likes: post.likes.length
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({
      error: 'Failed to like post',
      message: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
