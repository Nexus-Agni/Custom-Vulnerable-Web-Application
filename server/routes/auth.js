const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// VULNERABLE: Registration endpoint with minimal validation
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, firstName, lastName } = req.body;
    
    // VULNERABLE: Minimal input validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // VULNERABLE: No password strength validation
    // VULNERABLE: No email format validation
    // VULNERABLE: No username sanitization
    
    const user = new User({
      username,
      email,
      password, // VULNERABLE: Storing password in plain text
      profile: {
        firstName: firstName || '',
        lastName: lastName || ''
      }
    });
    
    await user.save();
    
    // VULNERABLE: Weak JWT token with no expiration
    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET || 'weaksecret123',
      { expiresIn: '30d' } // Too long expiration
    );
    
    res.json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: error.message,
      stack: error.stack // VULNERABLE: Information disclosure
    });
  }
});

// VULNERABLE: Login endpoint with NoSQL injection
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // VULNERABLE: Direct query construction without sanitization
    // This allows NoSQL injection attacks
    const user = await User.findOne({
      username: username,
      password: password // VULNERABLE: Plain text password comparison
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // VULNERABLE: Weak JWT token
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'weaksecret123',
      { expiresIn: '30d' }
    );
    
    // VULNERABLE: Insecure session handling
    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.role = user.role;
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: error.message,
      stack: error.stack // VULNERABLE: Information disclosure
    });
  }
});

// VULNERABLE: Password reset with weak token generation
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    // VULNERABLE: No email validation
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // VULNERABLE: Weak reset token (predictable)
    const resetToken = Math.random().toString(36).substring(2, 15);
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour
    
    await user.save();
    
    // VULNERABLE: Token returned in response (should be sent via email)
    res.json({
      message: 'Reset token generated',
      resetToken: resetToken // VULNERABLE: Should not be returned
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      error: 'Password reset failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Password reset confirmation
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    // VULNERABLE: No password strength validation
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() }
    });
    
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }
    
    user.password = newPassword; // VULNERABLE: Plain text password
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    
    await user.save();
    
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      error: 'Password reset failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Logout without proper session cleanup
router.post('/logout', (req, res) => {
  // VULNERABLE: Session not properly destroyed
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logout successful' });
  });
});

module.exports = router;
