const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// VULNERABLE: Get comments for a post (XSS vulnerability)
router.get('/post/:postId', async (req, res) => {
  try {
    const { postId } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const comments = await Comment.find({ post: postId })
      .populate('author', 'username')
      .sort({ createdAt: -1 });
    
    res.json(comments);
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      error: 'Failed to fetch comments',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Create comment (XSS vulnerability)
router.post('/', async (req, res) => {
  try {
    const { content, postId, authorId, parentCommentId } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No CSRF protection
    // VULNERABLE: No input validation
    // VULNERABLE: No content sanitization
    
    if (!content || !postId) {
      return res.status(400).json({ error: 'Content and post ID are required' });
    }
    
    // VULNERABLE: Raw content without sanitization - allows XSS
    const comment = new Comment({
      content, // VULNERABLE: Stored XSS vulnerability
      post: postId,
      author: authorId || '507f1f77bcf86cd799439011', // VULNERABLE: Hardcoded author
      parentComment: parentCommentId || null
    });
    
    await comment.save();
    
    // VULNERABLE: Update post comment count without validation
    await Post.findByIdAndUpdate(postId, { $push: { comments: comment._id } });
    
    res.status(201).json({
      message: 'Comment created successfully',
      comment: comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      error: 'Failed to create comment',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Update comment (no authorization)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No CSRF protection
    // VULNERABLE: No content sanitization
    
    const comment = await Comment.findByIdAndUpdate(
      id,
      { content }, // VULNERABLE: Raw content update
      { new: true, runValidators: false }
    );
    
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    res.json({
      message: 'Comment updated successfully',
      comment: comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      error: 'Failed to update comment',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Delete comment (no authorization)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const comment = await Comment.findByIdAndDelete(id);
    
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // VULNERABLE: Remove comment from post without proper cleanup
    await Post.findByIdAndUpdate(comment.post, { $pull: { comments: id } });
    
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      error: 'Failed to delete comment',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Like comment (CSRF vulnerability)
router.post('/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No CSRF protection
    
    const comment = await Comment.findById(id);
    
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // VULNERABLE: No validation of userId
    if (!comment.likes.includes(userId)) {
      comment.likes.push(userId);
      await comment.save();
    }
    
    res.json({
      message: 'Comment liked successfully',
      likes: comment.likes.length
    });
  } catch (error) {
    console.error('Like comment error:', error);
    res.status(500).json({
      error: 'Failed to like comment',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Reply to comment (XSS vulnerability)
router.post('/:id/reply', async (req, res) => {
  try {
    const { id } = req.params;
    const { content, authorId } = req.body;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No CSRF protection
    // VULNERABLE: No content sanitization
    
    const parentComment = await Comment.findById(id);
    
    if (!parentComment) {
      return res.status(404).json({ error: 'Parent comment not found' });
    }
    
    const reply = new Comment({
      content, // VULNERABLE: Raw content without sanitization
      post: parentComment.post,
      author: authorId || '507f1f77bcf86cd799439011',
      parentComment: id
    });
    
    await reply.save();
    
    // VULNERABLE: Update parent comment replies without validation
    await Comment.findByIdAndUpdate(id, { $push: { replies: reply._id } });
    
    res.status(201).json({
      message: 'Reply created successfully',
      reply: reply
    });
  } catch (error) {
    console.error('Create reply error:', error);
    res.status(500).json({
      error: 'Failed to create reply',
      message: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
