const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const app = express();

// Intentionally insecure CORS configuration
app.use(cors({
  origin: '*', // Allows all origins - VULNERABLE
  credentials: true
}));

// Parse JSON bodies
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// Intentionally insecure session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'weaksecret123', // Weak secret
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: false, // VULNERABLE: Allows XSS access to cookies
    secure: false,   // VULNERABLE: Allows transmission over HTTP
    maxAge: 24 * 60 * 60 * 1000 * 30 // 30 days - too long
  }
}));

// Serve static files from uploads directory (VULNERABLE)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection (intentionally basic)
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vulnerable_app', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/ping', require('./routes/ping'));

// Error handling middleware (intentionally verbose)
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
    stack: err.stack, // VULNERABLE: Exposes stack trace
    details: err // VULNERABLE: Exposes full error details
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    method: req.method,
    headers: req.headers // VULNERABLE: Information disclosure
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('⚠️  WARNING: This server contains intentional vulnerabilities for educational purposes only!');
});
