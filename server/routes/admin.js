const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// VULNERABLE: Admin dashboard (client-side protection only)
router.get('/dashboard', async (req, res) => {
  try {
    // VULNERABLE: No server-side authentication check
    // VULNERABLE: No server-side authorization check
    
    const stats = {
      totalUsers: await User.countDocuments(),
      totalPosts: await Post.countDocuments(),
      totalComments: await Comment.countDocuments(),
      recentUsers: await User.find().sort({ createdAt: -1 }).limit(5),
      recentPosts: await Post.find().sort({ createdAt: -1 }).limit(5)
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      error: 'Failed to load admin dashboard',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Get all users for admin (no authentication)
router.get('/users', async (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const users = await User.find({});
    
    res.json(users); // VULNERABLE: Returns all user data including passwords
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({
      error: 'Failed to fetch users',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Delete user (no authorization)
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // VULNERABLE: Delete user posts and comments without proper cleanup
    await Post.deleteMany({ author: id });
    await Comment.deleteMany({ author: id });
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({
      error: 'Failed to delete user',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Update user role (no authorization)
router.put('/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No role validation
    
    const user = await User.findByIdAndUpdate(
      id,
      { role: role },
      { new: true, runValidators: false }
    );
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      message: 'User role updated successfully',
      user: user
    });
  } catch (error) {
    console.error('Admin update role error:', error);
    res.status(500).json({
      error: 'Failed to update user role',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Get all posts for moderation (no authentication)
router.get('/posts', async (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const posts = await Post.find({})
      .populate('author', 'username email')
      .sort({ createdAt: -1 });
    
    res.json(posts);
  } catch (error) {
    console.error('Admin get posts error:', error);
    res.status(500).json({
      error: 'Failed to fetch posts',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Moderate post (no authorization)
router.put('/posts/:id/moderate', async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const post = await Post.findById(id);
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    switch (action) {
      case 'approve':
        post.isApproved = true;
        break;
      case 'reject':
        post.isApproved = false;
        break;
      case 'delete':
        await Post.findByIdAndDelete(id);
        return res.json({ message: 'Post deleted successfully' });
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
    
    await post.save();
    
    res.json({
      message: `Post ${action}d successfully`,
      post: post
    });
  } catch (error) {
    console.error('Admin moderate post error:', error);
    res.status(500).json({
      error: 'Failed to moderate post',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Get all comments for moderation (no authentication)
router.get('/comments', async (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const comments = await Comment.find({})
      .populate('author', 'username email')
      .populate('post', 'title')
      .sort({ createdAt: -1 });
    
    res.json(comments);
  } catch (error) {
    console.error('Admin get comments error:', error);
    res.status(500).json({
      error: 'Failed to fetch comments',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Moderate comment (no authorization)
router.put('/comments/:id/moderate', async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const comment = await Comment.findById(id);
    
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    switch (action) {
      case 'approve':
        comment.isApproved = true;
        break;
      case 'reject':
        comment.isApproved = false;
        break;
      case 'delete':
        await Comment.findByIdAndDelete(id);
        return res.json({ message: 'Comment deleted successfully' });
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
    
    await comment.save();
    
    res.json({
      message: `Comment ${action}d successfully`,
      comment: comment
    });
  } catch (error) {
    console.error('Admin moderate comment error:', error);
    res.status(500).json({
      error: 'Failed to moderate comment',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: System settings (no authentication)
router.get('/settings', (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const settings = {
      siteName: 'Vulnerable MERN App',
      allowRegistration: true,
      requireEmailVerification: false,
      maxFileSize: '50MB',
      allowedFileTypes: 'All',
      sessionTimeout: '30 days',
      passwordPolicy: 'None',
      rateLimit: 'Disabled',
      cors: 'All origins allowed',
      securityHeaders: 'Disabled'
    };
    
    res.json(settings);
  } catch (error) {
    console.error('Admin get settings error:', error);
    res.status(500).json({
      error: 'Failed to fetch settings',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Update system settings (no authentication)
router.put('/settings', (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No input validation
    
    const settings = req.body;
    
    // VULNERABLE: No validation of settings
    // VULNERABLE: No sanitization of input
    
    res.json({
      message: 'Settings updated successfully',
      settings: settings
    });
  } catch (error) {
    console.error('Admin update settings error:', error);
    res.status(500).json({
      error: 'Failed to update settings',
      message: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
