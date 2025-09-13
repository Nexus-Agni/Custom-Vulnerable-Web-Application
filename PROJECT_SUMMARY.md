# Vulnerable MERN Stack Application - Project Summary

## 🎯 Project Overview

This is a comprehensive vulnerable web application built with the MERN stack (MongoDB, Express.js, React, Node.js) designed exclusively for cybersecurity education and penetration testing practice.

## ⚠️ Critical Disclaimers

- **EDUCATIONAL PURPOSE ONLY**: This application contains intentional security vulnerabilities
- **NEVER DEPLOY TO PRODUCTION**: Should only be used in isolated, controlled environments
- **NO PUBLIC NETWORKS**: Never expose to the internet or public networks
- **RESPONSIBLE USE**: Follow ethical hacking principles and responsible disclosure

## 🏗️ Project Structure

```
vulnerable-mern-app/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   └── ...
│   ├── package.json
│   └── Dockerfile
├── server/                 # Express.js backend
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Express middleware
│   ├── package.json
│   └── Dockerfile
├── docker/                # Docker configuration
│   └── mongo-init.js      # Database initialization
├── docs/                  # Documentation
│   ├── VULNERABILITIES.md
│   ├── EXPLOITATION_GUIDE.md
│   ├── FIXES_GUIDE.md
│   ├── DOCKER_SETUP.md
│   └── EXPLOIT_PAYLOADS.md
├── docker-compose.yml     # Docker Compose configuration
├── package.json          # Root package.json
└── README.md             # Main documentation
```

## 🔓 Intentional Vulnerabilities

### 1. NoSQL Injection (A03:2021 - Injection)
- **Location**: Authentication routes
- **Impact**: Authentication bypass, data extraction
- **Severity**: High

### 2. Cross-Site Scripting (XSS) (A03:2021 - Injection)
- **Location**: Comment system, search functionality
- **Impact**: Session hijacking, cookie theft, account takeover
- **Severity**: High

### 3. Command Injection (A03:2021 - Injection)
- **Location**: Ping functionality
- **Impact**: Remote code execution, system compromise
- **Severity**: Critical

### 4. Insecure File Upload (A01:2021 - Broken Access Control)
- **Location**: File upload endpoints
- **Impact**: Remote code execution, malware distribution
- **Severity**: High

### 5. Insecure Direct Object References (A01:2021 - Broken Access Control)
- **Location**: User profile access
- **Impact**: Unauthorized data access, privacy violation
- **Severity**: High

### 6. Cross-Site Request Forgery (A01:2021 - Broken Access Control)
- **Location**: All state-changing operations
- **Impact**: Unauthorized actions, privilege escalation
- **Severity**: Medium

### 7. Weak Session Management (A07:2021 - Identification and Authentication Failures)
- **Location**: Session configuration
- **Impact**: Session hijacking, account takeover
- **Severity**: High

### 8. Information Disclosure (A09:2021 - Security Logging and Monitoring Failures)
- **Location**: Error handling
- **Impact**: System information disclosure
- **Severity**: Medium

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Docker (optional)

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd vulnerable-mern-app
```

2. **Install dependencies:**
```bash
npm run install-all
```

3. **Set up environment:**
```bash
cp server/env.example server/.env
# Edit server/.env with your MongoDB connection string
```

4. **Start MongoDB:**
```bash
mongod
```

5. **Run the application:**
```bash
npm run dev
```

### Docker Setup

```bash
# Start with Docker Compose
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

## 🔐 Default Credentials

- **Admin Account**: username: `admin`, password: `admin123`
- **Regular User**: username: `user`, password: `password123`

## 📚 Documentation

### Core Documentation
- **[README.md](README.md)** - Main project documentation
- **[VULNERABILITIES.md](docs/VULNERABILITIES.md)** - Detailed vulnerability analysis
- **[EXPLOITATION_GUIDE.md](docs/EXPLOITATION_GUIDE.md)** - Step-by-step exploitation guide
- **[FIXES_GUIDE.md](docs/FIXES_GUIDE.md)** - How to fix all vulnerabilities
- **[DOCKER_SETUP.md](docs/DOCKER_SETUP.md)** - Docker configuration and setup
- **[EXPLOIT_PAYLOADS.md](docs/EXPLOIT_PAYLOADS.md)** - Sample exploit payloads

### Key Features Covered
- User authentication and registration
- Comment/forum system
- File upload functionality
- User dashboard
- Search and filter capabilities
- Admin panel
- Ping/network diagnostic tool

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **Express-session** - Session management

### Frontend
- **React** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Toastify** - Notifications

### Development Tools
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nodemon** - Development server
- **Concurrently** - Parallel script execution

## 🎓 Educational Value

### Learning Objectives
- Understand common web application vulnerabilities
- Practice penetration testing techniques
- Learn secure coding practices
- Develop security awareness
- Experience real-world attack scenarios

### Target Audience
- Cybersecurity students
- Penetration testers
- Web developers
- Security professionals
- Ethical hackers

### Skills Developed
- Vulnerability assessment
- Exploitation techniques
- Secure coding practices
- Security testing methodologies
- Risk analysis and mitigation

## 🔒 Security Considerations

### Safe Testing Environment
- Use only in isolated, controlled environments
- Never test against production systems
- Respect privacy and legal boundaries
- Follow responsible disclosure practices
- Dispose of test data after completion

### Legal Compliance
- Ensure you have permission to test
- Follow responsible disclosure practices
- Respect data protection regulations
- Document all testing activities
- Comply with local laws and regulations

## 📊 Vulnerability Statistics

| Vulnerability Type | Count | Severity Distribution |
|-------------------|-------|----------------------|
| Injection | 3 | Critical: 1, High: 2 |
| Broken Access Control | 3 | High: 2, Medium: 1 |
| Security Misconfiguration | 2 | High: 1, Medium: 1 |
| **Total** | **8** | **Critical: 1, High: 5, Medium: 2** |

## 🎯 OWASP Top 10 Coverage

- ✅ **A01:2021 - Broken Access Control**
- ✅ **A03:2021 - Injection**
- ✅ **A07:2021 - Identification and Authentication Failures**
- ✅ **A09:2021 - Security Logging and Monitoring Failures**

## 🔧 Maintenance and Updates

### Regular Tasks
- Update dependencies for security patches
- Review and update vulnerability documentation
- Test fixes and improvements
- Maintain Docker configurations
- Update educational materials

### Version Control
- Use semantic versioning
- Tag releases appropriately
- Maintain changelog
- Document breaking changes

## 🤝 Contributing

### Contribution Guidelines
- Focus on educational value
- Maintain vulnerability authenticity
- Improve documentation
- Add new learning scenarios
- Enhance security awareness

### Areas for Contribution
- Additional vulnerability types
- Improved documentation
- Enhanced learning materials
- Better testing scenarios
- Security tool integration

## 📞 Support and Resources

### Learning Resources
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)
- [OWASP ZAP](https://owasp.org/www-project-zap/)

### Tools and Frameworks
- [Burp Suite](https://portswigger.net/burp)
- [Nmap](https://nmap.org/)
- [Metasploit](https://www.metasploit.com/)
- [OWASP ZAP](https://owasp.org/www-project-zap/)

## 📄 License

This project is licensed under the MIT License - Educational Use Only.

## ⚖️ Legal Notice

This application is provided for educational purposes only. Users are responsible for:
- Using the application only in authorized environments
- Complying with all applicable laws and regulations
- Following ethical hacking principles
- Practicing responsible disclosure
- Respecting privacy and security boundaries

---

**Remember: This application is for learning purposes only. Always practice responsible disclosure and ethical hacking principles.**
