# Backend Architecture Documentation

## 📁 Project Structure

```
backend/
├── config/              # Application configuration
│   ├── database.js      # MongoDB connection setup
│   ├── environment.js   # Environment variables
│   ├── middleware.js    # Express middleware setup
│   └── routes.js        # Route configuration
├── constants/           # Application constants
│   └── index.js         # All constants (roles, mission types, XP, etc.)
├── services/            # Business logic layer
│   ├── authService.js   # Authentication logic
│   ├── userService.js   # User operations
│   ├── skillService.js  # Skill operations
│   ├── missionService.js # Mission operations
│   └── index.js         # Service exports
├── controllers/         # Request handlers
│   ├── authController.js
│   ├── userController.js
│   ├── skillController.js
│   └── missionController.js
├── middleware/          # Custom middleware
│   └── auth.js          # JWT authentication
├── models/              # Database models
│   ├── index.js         # Model registration
│   ├── User.js
│   ├── Skill.js
│   ├── Mission.js
│   └── Achievement.js
├── routes/              # API routes
│   ├── auth.js
│   ├── user.js
│   ├── skill.js
│   └── mission.js
├── utils/               # Helper utilities
│   ├── logger.js        # Logging utility
│   ├── responseHelper.js # Standardized responses
│   └── asyncHandler.js  # Async error wrapper
└── server.js            # Application entry point (27 lines)
```

## 🏗️ Architecture Pattern

### Service Layer Pattern
The backend follows a **Service Layer Architecture** to separate business logic from HTTP handling:

```
Request → Route → Controller → Service → Model → Database
                     ↓
                 Response
```

### Layer Responsibilities

#### 1. **Config Layer** (`config/`)
- **database.js**: MongoDB connection with error handling and retry logic
- **environment.js**: Centralized environment variable management
- **middleware.js**: Express middleware setup (CORS, body-parser, morgan)
- **routes.js**: Route registration and error handling

#### 2. **Service Layer** (`services/`)
Business logic isolated from HTTP concerns:

**authService.js**
- `register(username, email, password)` - User registration
- `login(email, password)` - User authentication
- `verifyToken(token)` - JWT validation

**userService.js**
- `getProfile(userId)` - Get user profile
- `getDashboard(userId)` - Dashboard data
- `updateProfile(userId, updates)` - Update profile
- `changePassword(userId, oldPassword, newPassword)` - Password change
- `addXP(userId, amount)` - Add experience points

**skillService.js**
- `getAllSkills(filters)` - List skills with filters
- `getSkillById(skillId)` - Get single skill
- `takeSkill(userId, skillId)` - Enroll in skill
- `updateSkillProgress(userId, skillId, progress)` - Update progress

**missionService.js**
- `getMissionsBySkill(skillId)` - Get missions for skill
- `startMission(userId, missionId)` - Start mission
- `submitMission(userId, missionId, data)` - Submit answers
- `unlockNextMission(userId, skillId)` - Unlock progression

#### 3. **Controller Layer** (`controllers/`)
HTTP request/response handling:
- Validate request data
- Call appropriate service methods
- Return standardized responses
- Handle errors

#### 4. **Model Layer** (`models/`)
Database schema and data validation:
- Mongoose schemas
- Virtual fields
- Instance methods
- Static methods

## 🎯 Key Features

### 1. **Standardized Responses**
Using `responseHelper.js`:

```javascript
// Success
successResponse(res, data, message, statusCode)

// Error
errorResponse(res, message, statusCode, details)

// Not found
notFoundResponse(res, resource)

// Validation error
validationErrorResponse(res, errors)

// Unauthorized
unauthorizedResponse(res, message)
```

### 2. **Async Error Handling**
Using `asyncHandler.js`:

```javascript
router.get('/skills', asyncHandler(async (req, res) => {
  const skills = await skillService.getAllSkills(req.query);
  successResponse(res, skills, 'Skills retrieved successfully');
}));
```

### 3. **Application Constants**
Centralized in `constants/index.js`:

```javascript
USER_ROLES = { STUDENT: 'student', ADMIN: 'admin' }
MISSION_TYPES = { MULTIPLE_CHOICE: 'multiple_choice', FILL_BLANK: 'fill_blank', ESSAY: 'essay' }
MISSION_STATUS = { LOCKED: 'locked', AVAILABLE: 'available', COMPLETED: 'completed' }
SKILL_DIFFICULTY = { BEGINNER: 'beginner', INTERMEDIATE: 'intermediate', ADVANCED: 'advanced' }
XP_REWARDS = { MISSION_COMPLETE: 50, SKILL_MASTERY: 200, STREAK_BONUS: 10 }
LEVEL_SYSTEM = { XP_PER_LEVEL: 1000, MAX_LEVEL: 100 }
```

### 4. **Environment Management**
Centralized in `config/environment.js`:

```javascript
export const config = {
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173'
};
```

## 🚀 Server Entry Point

**server.js** (27 lines - modular and clean):

```javascript
import express from 'express';
import { connectDB } from './config/database.js';
import { config } from './config/environment.js';
import { setupMiddleware } from './config/middleware.js';
import { setupRoutes } from './config/routes.js';
import './models/index.js';

const app = express();

// Setup
setupMiddleware(app);
setupRoutes(app);

// Start server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
      console.log(`🔗 Health check: http://localhost:${config.port}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
```

## 📦 Benefits of This Architecture

1. **Separation of Concerns**: Each layer has a single responsibility
2. **Testability**: Business logic can be tested without HTTP
3. **Reusability**: Services can be used across multiple controllers
4. **Maintainability**: Clear structure, easy to locate code
5. **Scalability**: Easy to add new features or modify existing ones
6. **Consistency**: Standardized responses and error handling

## 🔄 Migration from Old Structure

**Before** (48 lines in server.js):
```javascript
// All configuration inline
const cors = require('cors');
const bodyParser = require('body-parser');
// Routes registered directly
app.use('/api/auth', authRoutes);
// Error handling inline
```

**After** (27 lines in server.js):
```javascript
// Modular imports
import { setupMiddleware } from './config/middleware.js';
import { setupRoutes } from './config/routes.js';
// Clean setup
setupMiddleware(app);
setupRoutes(app);
```

## 🧪 Testing

### Health Check
```bash
curl http://localhost:5000/api/health
```

### API Endpoints
All endpoints remain the same:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/user/profile`
- `GET /api/user/dashboard`
- `GET /api/skills`
- `GET /api/missions/:skillId`

## 📝 Development Guidelines

### Adding New Features

1. **Define constants** in `constants/index.js`
2. **Create service** in `services/` with business logic
3. **Export service** in `services/index.js`
4. **Update controller** to use service
5. **Add routes** if needed
6. **Test** functionality

### Example: Adding Achievement Service

```javascript
// 1. constants/index.js
export const ACHIEVEMENT_TYPES = {
  FIRST_MISSION: 'first_mission',
  SKILL_MASTER: 'skill_master'
};

// 2. services/achievementService.js
export const achievementService = {
  async checkAchievements(userId) {
    // Business logic
  }
};

// 3. services/index.js
export { achievementService } from './achievementService.js';

// 4. controllers/achievementController.js
import { achievementService } from '../services/index.js';
import { successResponse } from '../utils/responseHelper.js';

export const getUserAchievements = async (req, res) => {
  const achievements = await achievementService.checkAchievements(req.user.id);
  successResponse(res, achievements);
};
```

## 🔧 Environment Variables

Required in `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/yourdb
JWT_SECRET=your_secret_key
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

## 📊 Performance Considerations

- Database connection pooling via Mongoose
- Async/await for non-blocking operations
- Error handling without crashes
- Logger for debugging (winston)

## 🛡️ Security

- JWT authentication middleware
- Password hashing (bcrypt)
- CORS configuration
- Environment variable protection
- Input validation in controllers

## 🎓 Learning Resources

- **Service Layer Pattern**: Separates business logic from presentation
- **Repository Pattern**: (Models layer) Abstracts data access
- **Dependency Injection**: Services can be easily mocked for testing
- **Clean Architecture**: Independent of frameworks, UI, database

---

**Last Updated**: January 2025  
**Architecture Version**: 2.0  
**Maintained By**: Development Team
