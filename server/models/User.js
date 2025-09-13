const mongoose = require('mongoose');

// User model with intentional vulnerabilities
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
    // VULNERABLE: No password strength requirements
  },
  role: {
    type: String,
    default: 'user',
    enum: ['user', 'admin']
  },
  profile: {
    firstName: String,
    lastName: String,
    bio: String,
    avatar: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0
  },
  // VULNERABLE: Storing sensitive data in plain text
  resetToken: String,
  resetTokenExpiry: Date
}, {
  timestamps: true
});

// VULNERABLE: No password hashing middleware
// Intentionally removed bcrypt hashing for demonstration

module.exports = mongoose.model('User', userSchema);
