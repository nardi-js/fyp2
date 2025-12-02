# 📁 Project Structure

```
fyp2/
│
├── 📄 README.md                    # Main documentation
├── 📄 START_HERE.md                # Quick start commands
├── 📄 QUICKSTART.md                # Feature overview & quick guide
├── 📄 INSTALLATION.md              # Detailed installation guide
├── 📄 PROJECT_SUMMARY.md           # Complete feature list
├── 📄 STRUCTURE.md                 # This file
├── 📄 package.json                 # Root package config
├── 📄 .gitignore                   # Git ignore rules
├── 🔧 setup.sh                     # Automated setup script
│
├── 📂 backend/                     # Backend server (Express + MongoDB)
│   ├── 📄 package.json             # Backend dependencies
│   ├── 📄 server.js                # Main server file
│   ├── 📄 seed.js                  # Database seeding script
│   ├── 📄 .env.example             # Environment template
│   ├── 📄 .gitignore               # Backend git ignore
│   │
│   ├── 📂 models/                  # Mongoose schemas
│   │   ├── User.js                 # User model (auth, profile, progression)
│   │   ├── Skill.js                # Skill model (courses/topics)
│   │   ├── Mission.js              # Mission model (tasks/challenges)
│   │   ├── UserMission.js          # User progress tracking
│   │   └── Achievement.js          # Achievement model
│   │
│   ├── 📂 routes/                  # API endpoints
│   │   ├── auth.js                 # POST /api/auth/signup, /signin
│   │   ├── user.js                 # GET/PUT /api/user/profile, /dashboard
│   │   ├── skill.js                # GET /api/skills, POST /skills/:id/take
│   │   ├── mission.js              # GET /api/missions, POST /missions/:id/submit
│   │   └── job.js                  # GET /api/jobs/recommendations, /:id
│   │
│   └── 📂 middleware/              # Express middleware
│       └── auth.js                 # JWT authentication middleware
│
├── 📂 frontend/                    # Frontend app (React + Vite)
│   ├── 📄 package.json             # Frontend dependencies
│   ├── 📄 vite.config.js           # Vite configuration
│   ├── 📄 tailwind.config.js       # TailwindCSS config
│   ├── 📄 postcss.config.js        # PostCSS config
│   ├── 📄 index.html               # HTML entry point
│   ├── 📄 .gitignore               # Frontend git ignore
│   │
│   └── 📂 src/                     # Source code
│       ├── 📄 main.jsx             # React entry point
│       ├── 📄 App.jsx              # Main app component with routing
│       ├── 📄 index.css            # Global styles + Tailwind
│       │
│       ├── 📂 components/          # Reusable components
│       │   └── Layout.jsx          # Main layout with sidebar navigation
│       │
│       ├── 📂 pages/               # Page components
│       │   ├── Login.jsx           # Login page
│       │   ├── Signup.jsx          # Registration page
│       │   ├── Dashboard.jsx       # User dashboard (level, XP, streak)
│       │   ├── Skills.jsx          # Skill library/browse
│       │   ├── SkillDetail.jsx     # Individual skill details
│       │   ├── Missions.jsx        # Mission map for a skill
│       │   ├── MissionPlay.jsx     # Mission gameplay with monsters
│       │   ├── Profile.jsx         # User profile & settings
│       │   ├── Jobs.jsx            # Job recommendations list
│       │   └── JobDetail.jsx       # Job details with roadmap
│       │
│       ├── 📂 store/               # State management
│       │   └── authStore.js        # Zustand auth store
│       │
│       └── 📂 lib/                 # Utilities
│           └── api.js              # Axios API client with interceptors
│
└── 📂 node_modules/                # Dependencies (auto-generated)
```

---

## 🎯 Key Files Explained

### Root Level
- **setup.sh**: One-command setup script
- **package.json**: Manages concurrent frontend/backend execution
- **START_HERE.md**: Your first stop for getting started

### Backend (`/backend`)

#### Core Files
- **server.js**: Express server setup, middleware, routes
- **seed.js**: Populates database with sample data

#### Models (`/backend/models`)
- **User.js**: 
  - Authentication (email, password)
  - Profile (username, bio, avatar)
  - Progression (level, XP, darah/health)
  - Interests, achievements, skills
  
- **Skill.js**:
  - Skill information (title, description, category)
  - Prerequisites, related skills
  - Missions array, XP rewards
  
- **Mission.js**:
  - Mission content (questions, options, prompts)
  - Monster data (name, type, health)
  - Mission type (mcq, writing, matching)
  
- **UserMission.js**:
  - User-mission relationship
  - Progress tracking (status, attempts, score)
  
- **Achievement.js**:
  - Achievement definitions
  - Requirements and rewards

#### Routes (`/backend/routes`)
- **auth.js**: Sign up, sign in
- **user.js**: Profile, dashboard, interests
- **skill.js**: Browse, search, take skills
- **mission.js**: View, start, submit, retry missions
- **job.js**: Job recommendations, details, roadmap

### Frontend (`/frontend`)

#### Configuration
- **vite.config.js**: Dev server, proxy setup
- **tailwind.config.js**: Custom colors, animations, themes
- **postcss.config.js**: CSS processing

#### Source (`/frontend/src`)

##### Components
- **Layout.jsx**: 
  - Side navigation bar
  - User info display
  - Responsive design

##### Pages
- **Authentication**:
  - Login.jsx: Email/password login
  - Signup.jsx: User registration
  
- **Dashboard**:
  - Dashboard.jsx: Overview, stats, active skills
  
- **Skills**:
  - Skills.jsx: Browse all skills
  - SkillDetail.jsx: Skill info, prerequisites, take action
  
- **Missions**:
  - Missions.jsx: Mission map/list
  - MissionPlay.jsx: Interactive mission gameplay with monsters
  
- **Jobs**:
  - Jobs.jsx: Job recommendations with matching
  - JobDetail.jsx: Full job info, roadmap generator
  
- **Profile**:
  - Profile.jsx: User settings, statistics

##### Store
- **authStore.js**: 
  - User authentication state
  - Token management
  - Persistent storage

##### Lib
- **api.js**:
  - Axios instance
  - Request/response interceptors
  - Token injection

---

## 🔄 Data Flow

### Authentication Flow
```
User Input → Frontend (Login.jsx)
          ↓
    API Request (api.js)
          ↓
    Backend (auth.js route)
          ↓
    User Model validation
          ↓
    JWT Token generation
          ↓
    Response to Frontend
          ↓
    Store in authStore
          ↓
    Redirect to Dashboard
```

### Mission Completion Flow
```
User Answer → MissionPlay.jsx
           ↓
     API Request
           ↓
     Backend (mission.js)
           ↓
     Validate Answer
           ↓
     Update UserMission
           ↓
     Award XP to User
           ↓
     Unlock Next Mission
           ↓
     Return Result
           ↓
     Show Victory Animation
```

### Job Recommendation Flow
```
User Skills → Backend (job.js)
          ↓
    Fetch User Profile
          ↓
    Get Completed Skills
          ↓
    Match with Jobs
          ↓
    Calculate Scores
          ↓
    Rank Jobs
          ↓
    Return Recommendations
          ↓
    Display in Frontend
```

---

## 🎨 Styling Architecture

### TailwindCSS Custom Classes
- `game-card`: Card with glass effect and border
- `glass`: Glassmorphism effect
- `text-shadow`: Text shadow utility
- `animate-float`: Floating animation
- `animate-glow`: Glowing effect

### Color Scheme
- **Primary**: Purple (`game-purple`)
- **Secondary**: Pink (`game-pink`)
- **Accent**: Cyan (`game-cyan`)
- **Background**: Dark (`game-dark`, `game-darker`)
- **Rewards**: Gold (`game-gold`)
- **Health**: Red
- **Success**: Green

---

## 🗄️ Database Collections

### MongoDB Collections
```
skillquest/
├── users               # User accounts and progress
├── skills              # Available skills/courses
├── missions            # Mission definitions
├── usermissions        # User progress on missions
└── achievements        # Achievement definitions
```

---

## 🔐 Environment Variables

### Backend (`.env`)
```env
PORT=5000                                    # Server port
MONGODB_URI=mongodb://localhost:27017/...   # Database connection
JWT_SECRET=...                               # Token signing key
JOB_API_KEY=...                             # External API key
NODE_ENV=development                         # Environment
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5000         # Backend URL
```

---

## 📦 Package Dependencies

### Frontend Main Dependencies
- React 18 (UI)
- React Router (Navigation)
- Axios (HTTP)
- Zustand (State)
- Framer Motion (Animations)
- Lucide React (Icons)
- TailwindCSS (Styling)

### Backend Main Dependencies
- Express (Server)
- Mongoose (Database)
- JWT (Auth)
- Bcrypt (Security)
- CORS (Cross-origin)
- Validator (Input validation)

---

## 🚀 Build & Deploy

### Development
```bash
npm run dev          # Run both servers
npm run client       # Frontend only
npm run server       # Backend only
```

### Production
```bash
# Frontend
cd frontend
npm run build        # Creates dist/ folder
npm run preview      # Preview production build

# Backend
cd backend
npm start           # Production server
```

---

## 📊 File Count Summary

- **Backend Files**: 12
- **Frontend Files**: 18
- **Configuration Files**: 10
- **Documentation Files**: 6
- **Total**: 46+ files

---

## 🎯 Entry Points

### Development
1. **Backend**: `backend/server.js`
2. **Frontend**: `frontend/src/main.jsx`

### Production
1. **Backend**: Same as development
2. **Frontend**: `frontend/dist/index.html` (after build)

---

This structure provides a clear separation of concerns, making the codebase maintainable and scalable! 🚀
