# 🎮 START HERE - Skill Quest

## 🚀 Quick Commands to Get Started

### 1️⃣ First Time Setup (Run Once)

```bash
# Make setup script executable and run it
chmod +x setup.sh
./setup.sh
```

This installs all dependencies and creates environment files.

---

### 2️⃣ Start MongoDB

```bash
# Option 1: Using systemctl (Linux)
sudo systemctl start mongod

# Option 2: Direct command
mongod --dbpath /path/to/your/data

# Option 3: If using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

### 3️⃣ Seed the Database (Run Once)

```bash
cd backend
node seed.js
cd ..
```

Expected output:
```
✅ Database seeded successfully!
Created 5 skills
Created 9 missions
Created 4 achievements
```

---

### 4️⃣ Start the Application

```bash
npm run dev
```

This starts both frontend and backend servers.

Expected output:
```
[backend] 🚀 Server running on port 5000
[backend] ✅ MongoDB connected
[frontend] ➜  Local:   http://localhost:5173/
```

---

## 🌐 Access Points

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

---

## 🎯 What to Do Next

1. **Open your browser** to http://localhost:5173
2. **Click "Sign Up"** to create an account
3. **Fill in your details**:
   - Email: test@example.com
   - Username: TestUser
   - Password: password123
4. **Explore the app**:
   - View your dashboard
   - Browse skills
   - Take a skill (try "React Fundamentals")
   - Complete missions and battle monsters!
   - Check job recommendations

---

## 📁 Important Files

- `README.md` - Full project documentation
- `QUICKSTART.md` - Quick start guide with features
- `INSTALLATION.md` - Detailed installation instructions
- `PROJECT_SUMMARY.md` - Complete feature list and architecture
- `setup.sh` - Automated setup script

---

## 🐛 Troubleshooting

### MongoDB not connecting?
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Or test connection
mongosh
```

### Port already in use?
```bash
# Find what's using the port
lsof -i :5000
lsof -i :5173

# Kill the process or change port in .env files
```

### Need to reset database?
```bash
cd backend
node seed.js  # This will clear and reseed
cd ..
```

### Dependencies issues?
```bash
# Clean install
rm -rf node_modules */node_modules
./setup.sh
```

---

## 🎮 Sample Credentials

After signing up, you can use any email/password combination. The system will create your account automatically.

**Recommended first skill**: React Fundamentals (4 missions, beginner level)

---

## 📞 Need Help?

1. Check `INSTALLATION.md` for detailed setup
2. Check `QUICKSTART.md` for feature overview
3. Check `PROJECT_SUMMARY.md` for technical details
4. Review console logs for error messages

---

## 🎉 Enjoy Your Quest!

Start learning, battle monsters, and level up your skills! 🚀

**Happy Coding!** 💻✨
