# VulnForge: An OWASP-Based Vulnerable Web Application Lab

⚠️ **WARNING: THIS APPLICATION IS INTENTIONALLY VULNERABLE FOR EDUCATIONAL PURPOSES ONLY** ⚠️

## 🚨 IMPORTANT DISCLAIMER

This application contains **INTENTIONAL SECURITY VULNERABILITIES** and should **NEVER** be deployed to production systems or public networks. It is designed exclusively for:

- Cybersecurity education
- Penetration testing training
- Security awareness programs
- Controlled laboratory environments

## 🏗️ Project Structure

```
vulnerable-mern-app/
├── client/                 # React frontend
├── server/                 # Express.js backend
├── docker/                 # Docker configuration
├── docs/                   # Documentation
├── package.json           # Root package.json
└── README.md              # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vulnerable-mern-app
```

2. Install all dependencies:
```bash
npm run install-all
```

3. Set up environment variables:
```bash
cp server/.env.example server/.env
# Edit server/.env with your MongoDB connection string
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Run the application:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔐 Default Credentials

### Admin Account
- **Username:** admin
- **Password:** admin123

### Regular User Account
- **Username:** user
- **Password:** password123

## 🎯 Vulnerabilities Included

This application intentionally includes the following vulnerabilities:

1. **NoSQL Injection** - Login bypass and data extraction
2. **Cross-Site Scripting (XSS)** - Stored and reflected XSS
3. **Insecure File Upload** - Arbitrary file upload without validation
4. **Command Injection** - Shell command execution
5. **Weak Session Management** - Insecure cookies and session handling
6. **Insecure Direct Object References** - Unauthorized data access
7. **Cross-Site Request Forgery (CSRF)** - Unauthorized actions
8. **Information Disclosure** - Verbose error messages

## 📚 Learning Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)

## 🐳 Docker Setup

For safe testing in an isolated environment:

```bash
cd docker
docker-compose up -d
```

## ⚖️ Responsible Use

- Only use in isolated, controlled environments
- Never deploy to production or public networks
- Respect privacy and legal boundaries
- Use for educational purposes only
- Dispose of test data after completion

## 📖 Documentation

- [VULNERABILITIES.md](docs/VULNERABILITIES.md) - Detailed vulnerability explanations
- [EXPLOITATION_GUIDE.md](docs/EXPLOITATION_GUIDE.md) - Step-by-step exploitation
- [FIXES_GUIDE.md](docs/FIXES_GUIDE.md) - How to fix vulnerabilities

## 🤝 Contributing

This is an educational project. Contributions should focus on:
- Adding new educational vulnerabilities
- Improving documentation
- Enhancing learning materials

## 📄 License

MIT License - Educational Use Only

---

**Remember: This application is for learning purposes only. Always practice responsible disclosure and ethical hacking principles.**
