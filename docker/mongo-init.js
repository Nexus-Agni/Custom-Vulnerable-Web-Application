// MongoDB initialization script for vulnerable app
// This creates default users and sample data

db = db.getSiblingDB('vulnerable_app');

// Create collections
db.createCollection('users');
db.createCollection('posts');
db.createCollection('comments');

// Insert default admin user (VULNERABLE: Plain text password)
db.users.insertOne({
  username: 'admin',
  email: 'admin@vulnerable-app.com',
  password: 'admin123', // VULNERABLE: Plain text password
  role: 'admin',
  profile: {
    firstName: 'Admin',
    lastName: 'User',
    bio: 'System administrator'
  },
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

// Insert default regular user (VULNERABLE: Plain text password)
db.users.insertOne({
  username: 'user',
  email: 'user@vulnerable-app.com',
  password: 'password123', // VULNERABLE: Plain text password
  role: 'user',
  profile: {
    firstName: 'Regular',
    lastName: 'User',
    bio: 'Regular user account'
  },
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

// Insert sample posts
db.posts.insertMany([
  {
    title: 'Welcome to Vulnerable MERN App',
    content: 'This application contains intentional security vulnerabilities for educational purposes. <strong>Use responsibly!</strong>',
    author: db.users.findOne({username: 'admin'})._id,
    tags: ['welcome', 'security', 'education'],
    isPublic: true,
    views: 0,
    likes: [],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'Security Testing Guidelines',
    content: 'When testing this application, remember to:<br>1. Use only in isolated environments<br>2. Never test against production systems<br>3. Respect privacy and legal boundaries<br>4. Report findings responsibly',
    author: db.users.findOne({username: 'admin'})._id,
    tags: ['security', 'testing', 'guidelines'],
    isPublic: true,
    views: 0,
    likes: [],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: 'XSS Vulnerability Example',
    content: 'This post demonstrates XSS vulnerabilities. Try inserting: <code>&lt;script&gt;alert("XSS")&lt;/script&gt;</code> in comments!',
    author: db.users.findOne({username: 'user'})._id,
    tags: ['xss', 'vulnerability', 'example'],
    isPublic: true,
    views: 0,
    likes: [],
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// Insert sample comments
const adminId = db.users.findOne({username: 'admin'})._id;
const userId = db.users.findOne({username: 'user'})._id;
const posts = db.posts.find().toArray();

db.comments.insertMany([
  {
    content: 'Great application for learning security!',
    author: adminId,
    post: posts[0]._id,
    parentComment: null,
    replies: [],
    isApproved: true,
    likes: [],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    content: 'Looking forward to testing the vulnerabilities.',
    author: userId,
    post: posts[0]._id,
    parentComment: null,
    replies: [],
    isApproved: true,
    likes: [],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    content: 'Remember to use responsibly!',
    author: adminId,
    post: posts[1]._id,
    parentComment: null,
    replies: [],
    isApproved: true,
    likes: [],
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print('Database initialized with sample data');
print('Default users created:');
print('- Admin: admin / admin123');
print('- User: user / password123');
print('Sample posts and comments created');
