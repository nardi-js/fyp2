# 🎮 Larvra Learning System
> Gamified Learning Platform with Job Recommendations

Larvra is a gamified learning platform that combines interactive learning, game-based mission systems, and AI-powered job recommendations. It is designed to make learning more engaging while helping users discover career opportunities that match their skills.

---

## 📋 Table of Contents

- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Configuration](#-environment-configuration)
- [Running the Application](#-running-the-application)
- [Project Structure](#-project-structure)
- [Data Seeding](#-data-seeding)
- [API Endpoints](#-api-endpoints)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## ✨ Key Features

### 🎯 Gamified Learning System
- Level & XP System
- Avatar Customization
- Achievement System
- Streak System
- Leaderboard

### 📚 Interactive Missions
- Multiple Choice Quizzes
- Coding Challenges (Auto-Grading)
- Final Boss Missions
- AI-Powered Feedback

### 💼 Job Recommendations
- AI-Based Matching
- Skill Gap Analysis
- Real-Time Job Data (Jooble API)

### 🤖 AI Help Assistant
- Contextual Assistance
- 24/7 Availability

---

## 🛠 Tech Stack

### Backend
- Node.js (v18+)
- Express.js
- MongoDB
- Mongoose
- JWT
- OpenAI API
- Cloudinary
- Multer

### Frontend
- React (v18+)
- Vite
- TailwindCSS
- Framer Motion
- Zustand
- React Router
- Axios
- React Hot Toast

---

## 📦 Prerequisites

### Required
- Node.js (v18+)
- npm (v9+)
- MongoDB (v6+)

### Optional
- OpenAI API Key
- Jooble API Key
- Cloudinary Account

---

## 🚀 Installation

### 1. Clone Repository

```bash
git clone https://github.com/your-username/larvra-learning-system.git
cd larvra-learning-system
```

### 2. Install Dependencies

```bash
npm run install-all
```

Or manually:

```bash
npm install

cd backend
npm install

cd ../frontend
npm install
```

---

## 🔐 Environment Configuration

### Backend

Create `.env` inside `backend/`:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_uri
MONGODB_URI_FALLBACK=mongodb://localhost:27017/larvra

JWT_SECRET=your_secure_secret_key
JWT_EXPIRES_IN=7d

JOOBLE_API_KEY=your_jooble_key
OPENAI_API_KEY=your_openai_key

CLOUDINARY_CLOUD_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

### Frontend (Optional)

Create `.env` in `frontend/`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🎮 Running the Application

### Development Mode

```bash
npm run dev
```

Services:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **API**: http://localhost:5000/api

Or separately:

```bash
npm run server
npm run client
```

---

## 📁 Project Structure

```
larvra-learning-system/
├── backend/
├── frontend/
├── package.json
├── README.md
└── vercel.json
```

---

## 🌱 Data Seeding

### Admin User

```bash
cd backend
npm run seed:admin
```

Default credentials:
- Email: `700nardi@gmail.com`
- Password: `admin123`

⚠️ Change after first login!

### Skills & Missions

```bash
npm run seed:skills:manual
npm run seed:skills:auto
npm run seed:skill:nodejs
npm run db:clear:skills
```

---

## 🔌 API Endpoints

### Authentication
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/onboarding
```

### User
```
GET  /api/user/profile
PUT  /api/user/profile
PUT  /api/user/password
POST /api/user/avatar
```

### Skills & Missions
```
GET  /api/skills
GET  /api/skills/:id
GET  /api/skills/:id/missions
POST /api/missions/:id/submit
```

### Jobs
```
POST /api/jobs/recommend
GET  /api/jobs/search
```

### Admin
```
POST   /api/admin/login
GET    /api/admin/statistics
GET    /api/admin/users
POST   /api/admin/missions
```

---

## 🚢 Deployment

### DigitalOcean (Recommended)

1. Push project to GitHub
2. Create new App
3. Connect repository
4. Configure build & run commands
5. Add environment variables

### Vercel (Frontend Only)

```bash
cd frontend
vercel
```

---

## 🐛 Troubleshooting

### Port in Use

```bash
lsof -ti:5000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

### MongoDB Error

- Check service status
- Verify URI
- Whitelist IP

### Missing Modules

```bash
rm -rf node_modules package-lock.json
npm install
```

### OpenAI Error

- Check API key
- Check quota

### CORS Error

```env
CORS_ORIGIN=http://localhost:5173,https://your-app.vercel.app
```

---

## 📚 Resources

- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/docs/)
- [Mongoose](https://mongoosejs.com/)
- [OpenAI API](https://platform.openai.com/docs/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [TailwindCSS](https://tailwindcss.com/)

---

## 👥 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push branch
5. Open Pull Request

---

## 📝 License

MIT License

---

## 💬 Support

- Check Troubleshooting
- Search GitHub Issues
- Create new issue

---

## 🙏 Acknowledgments

- OpenAI
- Jooble
- Cloudinary
- Open Source Community

---

**Happy Learning! 🎮📚**
