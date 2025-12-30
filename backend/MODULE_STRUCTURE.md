# Backend Modular Structure

Backend telah direfaktor menjadi 3 modul utama untuk meningkatkan organisasi dan maintainability.

## 📁 Struktur Modul

### **MODULE 1 — USER & PERSONALIZATION**
Menangani autentikasi, manajemen user, admin, dan achievements.

```
modules/user-personalization/
├── controllers/
│   ├── authController.js      - Login, register, logout
│   ├── userController.js       - User profile, achievements
│   └── adminController.js      - Admin management
├── routes/
│   ├── auth.js                 - Auth endpoints
│   ├── user.js                 - User endpoints
│   └── admin.js                - Admin endpoints
├── services/
│   ├── authService.js          - Auth business logic
│   ├── userService.js          - User business logic
│   └── index.js                - Service exports
├── middleware/
│   ├── auth.js                 - User authentication
│   └── adminAuth.js            - Admin authentication
└── models/
    ├── User.js                 - User schema
    ├── Admin.js                - Admin schema
    ├── Achievement.js          - Achievement schema
    └── index.js                - Model exports
```

---

### **MODULE 2 — SKILL & MISSION**
Menangani skills, missions, dan learning activities.

```
modules/skill-mission/
├── controllers/
│   ├── skillController.js      - CRUD skills
│   └── missionController.js    - Mission gameplay
├── routes/
│   ├── skill.js                - Skill endpoints
│   └── mission.js              - Mission endpoints
├── services/
│   ├── skillService.js         - Skill business logic
│   ├── missionService.js       - Mission business logic
│   └── index.js                - Service exports
└── models/
    ├── Skill.js                - Skill schema
    ├── Mission.js              - Mission schema
    ├── UserMission.js          - User mission progress
    └── index.js                - Model exports
```

---

### **MODULE 3 — JOB RECOMMENDATION**
Menangani job recommendations dan job detail.

```
modules/job-recommendation/
├── controllers/
│   └── jobController.js        - Job recommendations
├── routes/
│   └── job.js                  - Job endpoints
└── services/
    └── (future expansion)
```

---

## 🔄 Import Patterns

### Cross-Module Imports:

**From Skill-Mission to User-Personalization:**
```javascript
// Models
import User from '../../user-personalization/models/User.js';

// Middleware
import { authenticate } from '../../user-personalization/middleware/auth.js';

// Services
import { userService } from '../../user-personalization/services/userService.js';
```

**From User-Personalization to Skill-Mission:**
```javascript
// Models
import Skill from '../../skill-mission/models/Skill.js';
import Mission from '../../skill-mission/models/Mission.js';
```

### Within Same Module:
```javascript
// Service imports in controllers
import { authService } from '../services/index.js';
import { userService } from '../services/index.js';

// Model imports
import User from '../models/User.js';
import Achievement from '../models/Achievement.js';
```

### Central Exports (Root Level):

**models/index.js:**
```javascript
// Re-exports all models from modules
export { User, Admin, Achievement } from '../modules/user-personalization/models/index.js';
export { Skill, Mission, UserMission } from '../modules/skill-mission/models/index.js';
```

**config/routes.js:**
```javascript
// Imports routes from each module
import authRoutes from '../modules/user-personalization/routes/auth.js';
import skillRoutes from '../modules/skill-mission/routes/skill.js';
import jobRoutes from '../modules/job-recommendation/routes/job.js';
```

---

## 📝 File Migrations

### ✅ Removed (Duplicates):
- `controllers/` folder (old)
- `routes/` folder (old)
- `services/` folder (old)
- `middleware/` folder (old)

### ✅ Migrated to Modules:
- **User & Personalization**: 3 controllers, 3 routes, 2 services, 2 middlewares, 3 models
- **Skill & Mission**: 2 controllers, 2 routes, 2 services, 3 models
- **Job Recommendation**: 1 controller, 1 route

### ✅ Kept in Root:
- `config/` - Configuration files
- `constants/` - App constants
- `utils/` - Shared utilities
- `models/index.js` - Central model exports
- `server.js` - Main entry point
- `seed*.js` - Database seeders

---

## ✅ Benefits

1. **Clear Module Boundaries** - Setiap modul punya domain yang jelas
2. **Independent Development** - Tim bisa kerja pada modul berbeda
3. **Easy Navigation** - Struktur yang konsisten dan predictable
4. **Better Scalability** - Mudah menambah fitur baru per modul
5. **Reduced Coupling** - Dependencies antar modul lebih terkelola

---

## 🚀 Server Status

- ✅ Server berjalan di port 5000
- ✅ MongoDB connected
- ✅ Semua routes teregistrasi
- ✅ Tidak ada import errors
- ✅ Seed scripts compatible

---

## 🔗 API Endpoints by Module

### Module 1 - User & Personalization:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/user/profile`
- `PUT /api/user/profile`
- `GET /api/admin/*`

### Module 2 - Skill & Mission:
- `GET /api/skills`
- `GET /api/skills/:id`
- `POST /api/skills`
- `GET /api/missions`
- `POST /api/missions/:id/start`
- `POST /api/missions/:id/answer`

### Module 3 - Job Recommendation:
- `GET /api/jobs`
- `GET /api/jobs/:id`

---

## 📊 Migration Statistics

- **Total Files Moved**: 23 files
- **Import Paths Updated**: 30+ references
- **Duplicate Files Removed**: 19 files
- **New Module Folders**: 3 modules, 16 subdirectories
