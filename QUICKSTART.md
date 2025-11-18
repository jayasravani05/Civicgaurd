# 🚀 Quick Start Guide

Get CivicGuard running in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js (should be v16+)
node --version

# Check npm
npm --version

# Check MongoDB (should be running)
mongod --version
```

## ⚡ Fast Setup

### 1. Clone & Install

```bash
# Clone repository
git clone https://github.com/jayasravani05/Civicgaurd.git
cd Civicgaurd

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../project
npm install
cd ..
```

### 2. Configure Backend

```bash
# Copy example env file
cd backend
cp .env.example .env

# Edit .env file with your settings
# At minimum, update JWT_SECRET to a secure random string
```

**Important**: Change `JWT_SECRET` in `.env` to a secure random string (min 32 characters)

### 3. Start MongoDB

```bash
# Windows (usually starts automatically if installed as service)
# Check if running: tasklist | findstr mongo

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

Wait for: `✅ MongoDB Connected Successfully`

**Terminal 2 - Frontend:**
```bash
cd project  
npm run dev
```

## 🎉 You're Ready!

1. Open browser: http://localhost:5173
2. Click "Sign Up" to create an account
3. Fill in your details
4. Start reporting issues!

## 🔧 Common Issues

### Port already in use
```bash
# Kill process on port 5000 (Backend)
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### MongoDB not connecting
- Make sure MongoDB is running
- Check MONGODB_URI in backend/.env
- Default: `mongodb://localhost:27017/civicvoice`

### Frontend build errors
```bash
cd project
rm -rf node_modules
npm install
```

## 📝 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [CONTRIBUTING.md](CONTRIBUTING.md) to contribute
- Explore the API at http://localhost:5000/api

## 🆘 Need Help?

- Open an issue on [GitHub](https://github.com/jayasravani05/Civicgaurd/issues)
- Check existing [issues](https://github.com/jayasravani05/Civicgaurd/issues) for solutions
- Star the repo if you find it useful! ⭐

---

**Happy Coding! 🎊**
