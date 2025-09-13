const express = require('express');
const router = express.Router();
const User = require('../models/User');

// VULNERABLE: Get all users (should be admin only)
router.get('/', async (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    const users = await User.find({}).select('-password'); // VULNERABLE: Still might leak sensitive data
    
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      error: 'Failed to fetch users',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Get user by ID (Insecure Direct Object Reference)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check - any user can access any profile
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user); // VULNERABLE: Returns all user data including sensitive fields
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      error: 'Failed to fetch user',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Update user profile (CSRF vulnerability)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No CSRF protection
    // VULNERABLE: No input validation
    
    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: false } // VULNERABLE: Disabled validators
    );
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      message: 'User updated successfully',
      user: user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      error: 'Failed to update user',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Delete user (no authorization)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      error: 'Failed to delete user',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Search users (NoSQL injection)
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    
    // VULNERABLE: Direct query construction without sanitization
    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { 'profile.firstName': { $regex: query, $options: 'i' } },
        { 'profile.lastName': { $regex: query, $options: 'i' } }
      ]
    });
    
    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Get user posts (IDOR)
router.get('/:id/posts', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const Post = require('../models/Post');
    const posts = await Post.find({ author: id }).populate('author', 'username');
    
    res.json(posts);
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      error: 'Failed to fetch user posts',
      message: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
