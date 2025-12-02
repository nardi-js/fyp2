# Skill Quest - Gamified Learning Platform

A gamified learning platform with job recommendations, featuring RPG-style missions, monsters, and skill progression.

## Features

### Module 1: User & Personalization
- Authentication (Sign Up, Sign In, Logout)
- User Dashboard (Level, XP, Streak, Achievements)
- Profile Management & User Interests

### Module 2: Skill & Mission
- Skill browsing with prerequisites
- Multiple mission types (MCQ, Writing, Matching/Drag & Drop)
- Gamified mission interface with monsters
- XP and progression system

### Module 3: Job Recommendations
- Job fetching from external APIs
- Skill matching & scoring
- Learning roadmap generation

## Tech Stack

- **Frontend**: React + Vite + TailwindCSS + shadcn/ui
- **Backend**: Express.js + MongoDB
- **Icons**: Lucide React

## Installation

```bash
# Install all dependencies
npm run install-all

# Run development servers (frontend + backend)
npm run dev
```

## Environment Variables

Create `.env` files in both `backend` and `frontend` directories:

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillquest
JWT_SECRET=your_jwt_secret_here
JOB_API_KEY=your_job_api_key_here
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000
```

## Default Ports

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
