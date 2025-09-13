# Security Fixes Guide - Vulnerable MERN Stack Application

This guide provides step-by-step instructions to fix all the intentional vulnerabilities in the vulnerable MERN stack application.

## Table of Contents

1. [Overview](#overview)
2. [NoSQL Injection Fixes](#nosql-injection-fixes)
3. [Cross-Site Scripting (XSS) Fixes](#cross-site-scripting-xss-fixes)
4. [Command Injection Fixes](#command-injection-fixes)
5. [File Upload Security Fixes](#file-upload-security-fixes)
6. [Insecure Direct Object References Fixes](#insecure-direct-object-references-fixes)
7. [Cross-Site Request Forgery (CSRF) Fixes](#cross-site-request-forgery-csrf-fixes)
8. [Session Management Fixes](#session-management-fixes)
9. [Information Disclosure Fixes](#information-disclosure-fixes)
10. [Authentication & Authorization Fixes](#authentication--authorization-fixes)
11. [Security Headers & Middleware](#security-headers--middleware)
12. [Testing the Fixes](#testing-the-fixes)

## Overview

The fixes in this guide follow security best practices and OWASP recommendations. Each fix includes:
- Problem description
- Vulnerable code example
- Secure implementation
- Additional security measures

## NoSQL Injection Fixes

### Problem
Direct user input passed to MongoDB queries without sanitization.

### Vulnerable Code
```javascript
// server/routes/auth.js
const user = await User.findOne({
  username: username,
  password: password // Direct user input
});
```

### Secure Implementation

**Step 1: Install validation library**
```bash
cd server
npm install joi bcryptjs
```

**Step 2: Create validation schemas**
```javascript
// server/validation/auth.js
const Joi = require('joi');

const loginSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  password: Joi.string().min(8).required()
});

const registerSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])')).required(),
  firstName: Joi.string().max(50),
  lastName: Joi.string().max(50)
});

module.exports = { loginSchema, registerSchema };
```

**Step 3: Update User model with password hashing**
```javascript
// server/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  role: {
    type: String,
    default: 'user',
    enum: ['user', 'admin']
  },
  profile: {
    firstName: { type: String, maxlength: 50 },
    lastName: { type: String, maxlength: 50 },
    bio: { type: String, maxlength: 500 }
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
  lockUntil: Date
}, {
  timestamps: true
});

// Password hashing middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Password comparison method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

**Step 4: Secure authentication routes**
```javascript
// server/routes/auth.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { loginSchema, registerSchema } = require('../validation/auth');

// Registration with validation
router.post('/register', async (req, res) => {
  try {
    // Validate input
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, email, password, firstName, lastName } = value;
    
    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });
    
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }
    
    const user = new User({
      username,
      email,
      password, // Will be hashed by middleware
      profile: {
        firstName: firstName || '',
        lastName: lastName || ''
      }
    });
    
    await user.save();
    
    // Generate secure JWT token
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' } // Short expiration
    );
    
    res.status(201).json({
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
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login with validation
router.post('/login', async (req, res) => {
  try {
    // Validate input
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { username, password } = value;
    
    // Find user by username only
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check if account is locked
    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(423).json({ error: 'Account temporarily locked' });
    }
    
    // Compare password securely
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      // Increment login attempts
      user.loginAttempts += 1;
      
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 30 * 60 * 1000; // Lock for 30 minutes
      }
      
      await user.save();
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    await user.save();
    
    // Generate secure JWT token
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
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
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
```

## Cross-Site Scripting (XSS) Fixes

### Problem
User input rendered without sanitization using `dangerouslySetInnerHTML`.

### Vulnerable Code
```javascript
// Client-side
<div dangerouslySetInnerHTML={{ __html: comment.content }}></div>
```

### Secure Implementation

**Step 1: Install sanitization library**
```bash
cd server
npm install dompurify jsdom
```

**Step 2: Server-side sanitization**
```javascript
// server/utils/sanitize.js
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');

const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

const sanitizeHTML = (dirty) => {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br'],
    ALLOWED_ATTR: []
  });
};

const sanitizeText = (text) => {
  return text.replace(/[<>]/g, '');
};

module.exports = { sanitizeHTML, sanitizeText };
```

**Step 3: Update comment routes**
```javascript
// server/routes/comments.js
const { sanitizeHTML, sanitizeText } = require('../utils/sanitize');

router.post('/', async (req, res) => {
  try {
    const { content, postId, authorId, parentCommentId } = req.body;
    
    // Validate input
    if (!content || !postId) {
      return res.status(400).json({ error: 'Content and post ID are required' });
    }
    
    // Sanitize content
    const sanitizedContent = sanitizeHTML(content);
    
    const comment = new Comment({
      content: sanitizedContent,
      post: postId,
      author: authorId,
      parentComment: parentCommentId || null
    });
    
    await comment.save();
    
    res.status(201).json({
      message: 'Comment created successfully',
      comment: comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});
```

**Step 4: Client-side safe rendering**
```javascript
// client/src/components/SafeContent.js
import React from 'react';

const SafeContent = ({ content }) => {
  // Escape HTML entities
  const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  return (
    <div 
      dangerouslySetInnerHTML={{ 
        __html: escapeHtml(content) 
      }} 
    />
  );
};

export default SafeContent;
```

**Step 5: Update React components**
```javascript
// client/src/pages/PostDetail.js
import SafeContent from '../components/SafeContent';

// Replace dangerous rendering
<SafeContent content={comment.content} />
```

## Command Injection Fixes

### Problem
Direct shell command execution with user input.

### Vulnerable Code
```javascript
const command = `ping -c 4 ${host}`;
exec(command, (error, stdout, stderr) => {
  // Direct execution
});
```

### Secure Implementation

**Step 1: Remove dangerous endpoints**
```javascript
// server/routes/ping.js - REMOVE THIS FILE ENTIRELY
// Or replace with safe implementation:

const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');

// Safe ping implementation
router.post('/', (req, res) => {
  try {
    const { host } = req.body;
    
    // Validate input
    if (!host || typeof host !== 'string') {
      return res.status(400).json({ error: 'Valid host is required' });
    }
    
    // Whitelist allowed hosts
    const allowedHosts = ['google.com', 'github.com', 'stackoverflow.com'];
    if (!allowedHosts.includes(host)) {
      return res.status(400).json({ error: 'Host not allowed' });
    }
    
    // Use spawn instead of exec for better security
    const ping = spawn('ping', ['-c', '4', host]);
    
    let output = '';
    let errorOutput = '';
    
    ping.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    ping.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    ping.on('close', (code) => {
      if (code !== 0) {
        return res.status(500).json({
          error: 'Ping failed',
          message: errorOutput
        });
      }
      
      res.json({
        message: 'Ping completed',
        output: output
      });
    });
    
  } catch (error) {
    console.error('Ping error:', error);
    res.status(500).json({ error: 'Ping failed' });
  }
});

// Remove dangerous endpoints
// router.post('/execute', ...) - REMOVE
// router.get('/system', ...) - REMOVE

module.exports = router;
```

## File Upload Security Fixes

### Problem
No file type validation, arbitrary file uploads allowed.

### Vulnerable Code
```javascript
const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    cb(null, true); // Accept all files
  }
});
```

### Secure Implementation

**Step 1: Secure multer configuration**
```javascript
// server/routes/upload.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Define allowed file types
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'text/plain'
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.txt'];

// Secure storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate secure filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// Secure file filter
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  
  // Check MIME type and extension
  if (ALLOWED_MIME_TYPES.includes(file.mimetype) && ALLOWED_EXTENSIONS.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 5 // Maximum 5 files
  },
  fileFilter: fileFilter
});

// Authentication middleware
const authenticate = require('../middleware/auth');

// Secure upload endpoint
router.post('/single', authenticate, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    res.json({
      message: 'File uploaded successfully',
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ error: 'File upload failed' });
  }
});

// Secure download endpoint
router.get('/download/:filename', authenticate, (req, res) => {
  try {
    const { filename } = req.params;
    
    // Validate filename to prevent path traversal
    if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ error: 'Invalid filename' });
    }
    
    const filePath = path.join('./uploads', filename);
    
    if (fs.existsSync(filePath)) {
      res.download(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    console.error('File download error:', error);
    res.status(500).json({ error: 'File download failed' });
  }
});

module.exports = router;
```

## Insecure Direct Object References Fixes

### Problem
No authorization checks on user data access.

### Vulnerable Code
```javascript
router.get('/:id', async (req, res) => {
  const user = await User.findById(id); // No auth check
  res.json(user);
});
```

### Secure Implementation

**Step 1: Create authentication middleware**
```javascript
// server/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Access denied.' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    
    next();
  };
};

module.exports = { authenticate, authorize };
```

**Step 2: Secure user routes**
```javascript
// server/routes/users.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

// Get user profile (own profile or admin)
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user is accessing their own profile or is admin
    if (req.user._id.toString() !== id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const user = await User.findById(id).select('-password -resetToken -resetTokenExpiry');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user profile (own profile only)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if user is updating their own profile
    if (req.user._id.toString() !== id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const updates = req.body;
    
    // Remove sensitive fields
    delete updates.password;
    delete updates.role;
    delete updates.isActive;
    
    const user = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password -resetToken -resetTokenExpiry');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      message: 'User updated successfully',
      user: user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Admin only routes
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password -resetToken -resetTokenExpiry');
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
```

## Cross-Site Request Forgery (CSRF) Fixes

### Problem
No CSRF protection on state-changing operations.

### Secure Implementation

**Step 1: Install CSRF protection**
```bash
cd server
npm install csurf
```

**Step 2: Add CSRF middleware**
```javascript
// server/index.js
const csrf = require('csurf');

// CSRF protection
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  }
});

// Apply CSRF protection to all routes except GET
app.use(csrfProtection);

// Add CSRF token to all responses
app.use((req, res, next) => {
  res.locals.csrfToken = req.csrfToken();
  next();
});
```

**Step 3: Update client-side forms**
```javascript
// client/src/components/SecureForm.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SecureForm = ({ onSubmit, children }) => {
  const [csrfToken, setCsrfToken] = useState('');

  useEffect(() => {
    // Get CSRF token from server
    axios.get('/api/csrf-token')
      .then(response => {
        setCsrfToken(response.data.csrfToken);
      })
      .catch(error => {
        console.error('Error getting CSRF token:', error);
      });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Add CSRF token to form data
    const formData = new FormData(e.target);
    formData.append('_csrf', csrfToken);
    
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="hidden" name="_csrf" value={csrfToken} />
      {children}
    </form>
  );
};

export default SecureForm;
```

## Session Management Fixes

### Problem
Weak session configuration with insecure cookies.

### Vulnerable Code
```javascript
app.use(session({
  secret: 'weaksecret123',
  cookie: {
    httpOnly: false,
    secure: false,
    maxAge: 24 * 60 * 60 * 1000 * 30
  }
}));
```

### Secure Implementation

**Step 1: Secure session configuration**
```javascript
// server/index.js
const session = require('express-session');
const MongoStore = require('connect-mongo');

app.use(session({
  secret: process.env.SESSION_SECRET, // Strong secret from environment
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    touchAfter: 24 * 3600 // Lazy session update
  }),
  cookie: {
    httpOnly: true,  // Prevent XSS access
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    sameSite: 'strict', // CSRF protection
    maxAge: 30 * 60 * 1000 // 30 minutes
  },
  name: 'sessionId' // Don't use default session name
}));
```

**Step 2: Session timeout middleware**
```javascript
// server/middleware/sessionTimeout.js
const sessionTimeout = (req, res, next) => {
  if (req.session && req.session.lastActivity) {
    const timeout = 30 * 60 * 1000; // 30 minutes
    if (Date.now() - req.session.lastActivity > timeout) {
      req.session.destroy();
      return res.status(401).json({ error: 'Session expired' });
    }
  }
  
  req.session.lastActivity = Date.now();
  next();
};

module.exports = sessionTimeout;
```

## Information Disclosure Fixes

### Problem
Verbose error messages exposing system information.

### Vulnerable Code
```javascript
app.use((err, req, res, next) => {
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
    stack: err.stack, // Exposes stack trace
    details: err
  });
});
```

### Secure Implementation

**Step 1: Secure error handling**
```javascript
// server/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err); // Log to secure location
  
  // Don't expose error details in production
  if (process.env.NODE_ENV === 'production') {
    res.status(500).json({
      error: 'Internal Server Error'
    });
  } else {
    res.status(500).json({
      error: 'Internal Server Error',
      message: err.message
    });
  }
};

module.exports = errorHandler;
```

**Step 2: Update main server file**
```javascript
// server/index.js
const errorHandler = require('./middleware/errorHandler');

// Replace vulnerable error handler
app.use(errorHandler);
```

## Authentication & Authorization Fixes

### Problem
Missing authentication on sensitive endpoints.

### Secure Implementation

**Step 1: Protect all sensitive routes**
```javascript
// server/routes/admin.js
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/dashboard', async (req, res) => {
  // Now properly protected
});
```

**Step 2: Rate limiting**
```bash
cd server
npm install express-rate-limit
```

```javascript
// server/middleware/rateLimit.js
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { loginLimiter, generalLimiter };
```

## Security Headers & Middleware

### Problem
Missing security headers.

### Secure Implementation

**Step 1: Install security middleware**
```bash
cd server
npm install helmet
```

**Step 2: Configure security headers**
```javascript
// server/index.js
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

## Testing the Fixes

### Security Testing Checklist

1. **NoSQL Injection Testing**
   ```bash
   # Should fail
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": {"$ne": null}, "password": {"$ne": null}}'
   ```

2. **XSS Testing**
   ```html
   <!-- Should be sanitized -->
   <script>alert('XSS')</script>
   ```

3. **Authentication Testing**
   ```bash
   # Should require authentication
   curl http://localhost:5000/api/users/1
   ```

4. **File Upload Testing**
   ```bash
   # Should reject malicious files
   curl -X POST http://localhost:5000/api/upload/single \
     -F "file=@malicious.php"
   ```

### Automated Security Testing

**Step 1: Install security testing tools**
```bash
npm install --save-dev jest supertest
```

**Step 2: Create security tests**
```javascript
// server/tests/security.test.js
const request = require('supertest');
const app = require('../index');

describe('Security Tests', () => {
  test('Should prevent NoSQL injection', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        username: {"$ne": null},
        password: {"$ne": null}
      });
    
    expect(response.status).toBe(400);
  });

  test('Should require authentication for protected routes', async () => {
    const response = await request(app)
      .get('/api/users/1');
    
    expect(response.status).toBe(401);
  });

  test('Should sanitize XSS in comments', async () => {
    const response = await request(app)
      .post('/api/comments')
      .send({
        content: '<script>alert("XSS")</script>',
        postId: '507f1f77bcf86cd799439011'
      });
    
    expect(response.body.comment.content).not.toContain('<script>');
  });
});
```

## Environment Configuration

### Secure Environment Variables

**Step 1: Create secure .env file**
```bash
# server/.env
MONGODB_URI=mongodb://localhost:27017/vulnerable_app
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
SESSION_SECRET=your-super-secret-session-key-here-make-it-long-and-random
PORT=5000
NODE_ENV=production
```

**Step 2: Generate secure secrets**
```bash
# Generate random secrets
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Summary

This guide provides comprehensive fixes for all vulnerabilities in the vulnerable MERN stack application. Key improvements include:

1. **Input Validation**: Joi schemas for all user input
2. **Authentication**: JWT tokens with proper expiration
3. **Authorization**: Role-based access control
4. **XSS Prevention**: Input sanitization and safe rendering
5. **Injection Prevention**: Parameterized queries and input validation
6. **File Upload Security**: Type validation and size limits
7. **Session Security**: Secure cookies and timeout
8. **Error Handling**: No information disclosure
9. **Security Headers**: Helmet middleware
10. **Rate Limiting**: Protection against brute force

Remember to:
- Test all fixes thoroughly
- Use strong, unique secrets
- Keep dependencies updated
- Monitor for security vulnerabilities
- Follow security best practices

The fixed application should now be secure against the vulnerabilities present in the original vulnerable version.
