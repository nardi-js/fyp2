# Service Layer Architecture

## 📁 Structure

```
frontend/src/services/
├── index.js              # Main export (use this!)
├── authService.js        # Authentication (login, register, logout)
├── userService.js        # User profile & stats
├── skillService.js       # Skills & progress
├── missionService.js     # Missions & questions
├── jobService.js         # Job recommendations
└── dashboardService.js   # Dashboard data
```

## ✅ Benefits

- **Clean Code**: No more `api.get()` scattered everywhere
- **Easy Maintenance**: Change API in one place
- **Reusable**: Import and use anywhere
- **Type-Safe Ready**: Easy to add TypeScript

## 🚀 Usage

### Before (Redundant)
```javascript
import api from '../lib/api';
const { data } = await api.post('/auth/signin', formData);
```

### After (Clean)
```javascript
import { authService } from '../services';
const data = await authService.login(email, password);
```

## 📝 Available Services

### authService
- `login(email, password)`
- `register(username, email, password)`
- `logout()`
- `getCurrentUser()`
- `updateProfile(userData)`
- `changePassword(currentPassword, newPassword)`

### userService
- `getProfile(userId)`
- `getUserStats()`
- `getAchievements()`
- `getLeaderboardPosition()`
- `updateSettings(settings)`

### skillService
- `getAllSkills(searchParams)`
- `getSkillById(skillId)`
- `getUserSkills()`
- `getSkillMissions(skillId)`
- `updateSkillProgress(skillId, progress)`
- `completeSkill(skillId)`

### missionService
- `getMissionsBySkillId(skillId)`
- `getAllMissions()`
- `getMissionById(missionId)`
- `getMissionQuestions(missionId)`
- `startMission(missionId)`
- `submitAnswer(missionId, questionId, answer)`
- `completeMission(missionId, score, answers)`

### jobService
- `getRecommendations()`
- `getJobById(jobId)`
- `generateRoadmap(jobId)`
- `searchJobs(keyword, filters)`
- `saveJob(jobId)`
- `getSavedJobs()`

### dashboardService
- `getDashboard()`
- `getUserStatistics()`
- `getRecentActivity(limit)`

## 🔧 Files Migrated

✅ **All pages migrated to service layer:**
- Login.jsx - using `authService`
- Signup.jsx - using `authService`
- Dashboard.jsx - using `dashboardService`
- Skills.jsx - using `skillService`
- Missions.jsx - using `missionService`
- Profile.jsx - using `userService`
- Settings.jsx - using `userService`
- SkillDetail.jsx - using `skillService`
- MissionPlay.jsx - using `missionService`
- Jobs.jsx - ready with dummy data (commented)
- JobDetail.jsx - ready with dummy data (commented)

✅ **Components migrated:**
- Layout.jsx - using `userService`

✅ **Lib files migrated:**
- preload.js - using all services

## 🎯 Result

**Zero direct API imports in pages!** All API calls now go through service layer for:
- Clean code architecture
- Easy maintenance
- Single source of truth
- Type-safe ready

## 📁 Current Structure

```
frontend/src/
├── lib/
│   ├── api.js          ✅ Axios instance (kept - used by services)
│   ├── cache.js        ✅ Cache manager
│   └── preload.js      ✅ Migrated to services
├── services/           ✅ NEW - All API calls here
│   ├── index.js
│   ├── authService.js
│   ├── userService.js
│   ├── skillService.js
│   ├── missionService.js
│   ├── jobService.js
│   └── dashboardService.js
└── pages/              ✅ All migrated
    └── (no more direct api imports)
```
