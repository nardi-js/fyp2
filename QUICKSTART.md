# 🎮 Skill Quest - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies

```bash
chmod +x setup.sh
./setup.sh
```

### Step 2: Start MongoDB & Seed Database

```bash
# Start MongoDB (if not already running)
sudo systemctl start mongod

# Seed the database with sample data
cd backend && node seed.js && cd ..
```

### Step 3: Run the Application

```bash
npm run dev
```

Visit **http://localhost:5173** and start your quest! 🎯

---

## 📋 What's Included

### ✅ Module 1: User & Personalization
- **Authentication**: Sign up, sign in, logout with email & password
- **Dashboard**: View level, XP progress bar, daily streak, achievements
- **Profile Management**: Update profile, manage interests, view statistics

### ✅ Module 2: Skill & Mission
- **Skills**: Search, browse, and take skills with prerequisites
- **Missions**: Complete MCQ, Writing, and Matching missions
- **Gamification**: Battle monsters, earn XP, level up
- **Progress Tracking**: Track skill completion and mission progress

### ✅ Module 3: Job Recommendations
- **Job Matching**: Get recommendations based on your skills
- **Skill Gap Analysis**: See which skills you're missing
- **Learning Roadmap**: Generate personalized learning paths
- **Job Details**: View full job descriptions and requirements

---

## 🎮 Game Features

### 🗡️ Combat System
- Each mission has a unique monster to defeat
- Complete missions correctly to defeat monsters
- Earn XP and level up your character

### 💎 Progression System
- **XP**: Earn experience points from missions and skills
- **Levels**: Level up to increase max health
- **Streak**: Maintain daily login streaks
- **Achievements**: Unlock achievements for milestones

### 🎨 Gaming UI
- Full-screen immersive interface
- Side navigation for easy access
- Animated monsters and victory screens
- Gradient effects and glassmorphism design

---

## 🎯 Sample Skills Available

1. **React Fundamentals** ⚛️
   - 4 missions (MCQ, Writing, Matching)
   - 500 XP reward
   - Beginner level

2. **JavaScript Essentials** 📜
   - 3 missions
   - 600 XP reward
   - Beginner level

3. **Node.js Backend** 🟢
   - 2 missions
   - 700 XP reward
   - Intermediate level

4. **MongoDB Database** 🍃
   - Database design missions
   - 550 XP reward
   - Intermediate level

5. **Python Programming** 🐍
   - Python basics to advanced
   - 580 XP reward
   - Beginner level

---

## 🎪 Mission Types

### 1. Multiple Choice Questions (MCQ)
- Select the correct answer from options
- Instant feedback
- Perfect for testing knowledge

### 2. Writing Missions
- Write detailed answers
- Minimum word count requirement
- Great for explanations and essays

### 3. Matching/Drag & Drop
- Match related items
- Connect concepts
- Interactive learning

---

## 💼 Job Recommendations

The system provides:
- **Relevance Score**: Based on your completed skills
- **Skill Matching**: Shows which skills you have
- **Missing Skills**: Identifies gaps in your knowledge
- **Learning Roadmap**: Generates a path to fill skill gaps

---

## 🎨 UI/UX Highlights

- **Dark Gaming Theme**: Immersive dark mode with purple/pink gradients
- **Smooth Animations**: Framer Motion for fluid transitions
- **Responsive Design**: Works on desktop and mobile
- **Glass Effects**: Modern glassmorphism design
- **Icon System**: Lucide React icons throughout

---

## 📊 Tech Stack

### Frontend
- React 18
- Vite (Fast build tool)
- TailwindCSS (Utility-first CSS)
- Framer Motion (Animations)
- Lucide React (Icons)
- Zustand (State management)
- React Router (Navigation)

### Backend
- Express.js (Web framework)
- MongoDB (Database)
- Mongoose (ODM)
- JWT (Authentication)
- Bcrypt (Password hashing)

---

## 🔐 Default Test Account

After seeding, you can create your own account or use:
- Just sign up with any email and password!
- The system will create your account automatically

---

## 🎯 Next Steps

1. **Sign Up**: Create your account
2. **Browse Skills**: Check out available skills
3. **Take a Skill**: Start with React Fundamentals
4. **Complete Missions**: Battle monsters and earn XP
5. **Check Jobs**: See job recommendations
6. **Generate Roadmap**: Plan your learning path

---

## 🐛 Common Issues

### MongoDB not running?
```bash
sudo systemctl start mongod
# or
mongod --dbpath /path/to/data
```

### Port already in use?
Change ports in `.env` files:
- Backend: `PORT=5001` in `backend/.env`
- Frontend: Update `VITE_API_URL` in `frontend/.env`

### Dependencies issues?
```bash
rm -rf node_modules */node_modules
./setup.sh
```

---

## 🎉 Have Fun!

Start your learning quest and level up your skills! 🚀

For detailed documentation, see:
- `README.md` - Full feature list
- `INSTALLATION.md` - Detailed setup guide
