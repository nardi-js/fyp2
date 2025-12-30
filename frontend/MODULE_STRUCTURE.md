# Frontend Modular Structure

Frontend telah direfaktor menjadi 3 modul utama untuk meningkatkan organisasi dan maintainability.

## 📁 Struktur Modul

### **MODULE 1 — USER & PERSONALIZATION**
Menangani autentikasi, profil pengguna, dashboard, dan personalisasi.

#### Pages:
- `pages/user-personalization/Login.jsx` - Halaman login user
- `pages/user-personalization/Signup.jsx` - Halaman registrasi
- `pages/user-personalization/Profile.jsx` - Profil user
- `pages/user-personalization/Dashboard.jsx` - Dashboard utama
- `pages/user-personalization/Settings.jsx` - Pengaturan user
- `pages/user-personalization/Landing.jsx` - Landing page
- `pages/user-personalization/AdminDashboard.jsx` - Dashboard admin
- `pages/user-personalization/AdminLogin.jsx` - Login admin
- `pages/user-personalization/AdminSkills.jsx` - Manajemen skills (admin)
- `pages/user-personalization/AdminMissions.jsx` - Manajemen missions (admin)
- `pages/user-personalization/AdminUsers.jsx` - Manajemen users (admin)

#### Services:
- `services/user-personalization/authService.js` - Service autentikasi
- `services/user-personalization/userService.js` - Service data user
- `services/user-personalization/dashboardService.js` - Service dashboard

#### Components:
- `components/user-personalization/Layout.jsx` - Layout utama
- `components/user-personalization/AdminLayout.jsx` - Layout admin
- `components/user-personalization/Mascot.jsx` - Mascot component
- `components/user-personalization/GlobalMusicPlayer.jsx` - Music player

#### Store & Context:
- `store/user-personalization/authStore.js` - Zustand store untuk auth
- `context/user-personalization/MusicContext.jsx` - Context untuk musik

---

### **MODULE 2 — SKILL & MISSION**
Menangani skills, missions, dan learning activities.

#### Pages:
- `pages/skill-mission/Skills.jsx` - List semua skills
- `pages/skill-mission/SkillDetail.jsx` - Detail skill
- `pages/skill-mission/Missions.jsx` - List missions
- `pages/skill-mission/MissionPlay.jsx` - Gameplay mission

#### Services:
- `services/skill-mission/skillService.js` - Service skills
- `services/skill-mission/missionService.js` - Service missions

#### Components:
- `components/skill-mission/BattleArena.jsx` - Battle arena component
- `components/skill-mission/mission/QuestionProgress.jsx`
- `components/skill-mission/mission/AnswerOption.jsx`
- `components/skill-mission/mission/ReadingContent.jsx`
- `components/skill-mission/mission/CodingChallenge.jsx`
- `components/skill-mission/mission/WritingPrompt.jsx`
- `components/skill-mission/mission/MatchingQuestion.jsx`

---

### **MODULE 3 — JOB RECOMMENDATION**
Menangani rekomendasi pekerjaan dan detail lowongan.

#### Pages:
- `pages/job-recommendation/Jobs.jsx` - List pekerjaan
- `pages/job-recommendation/JobDetail.jsx` - Detail pekerjaan

#### Services:
- `services/job-recommendation/jobService.js` - Service jobs

---

### **SHARED COMPONENTS**
Komponen yang digunakan di berbagai modul.

- `components/shared/LoadingSpinner.jsx` - Loading spinner
- `components/shared/MissionResult.jsx` - Hasil mission

---

## 🔄 Import Patterns

### From Pages:
```javascript
// Service imports
import { authService, userService } from '../../services';

// Store imports
import { useAuthStore } from '../../store/user-personalization/authStore';

// Component imports
import Layout from '../../components/user-personalization/Layout';
import { LoadingSpinner } from '../../components/shared';
```

### From Services:
```javascript
// API imports
import api from '../../lib/api';
```

### Centralized Service Exports:
```javascript
// File: services/index.js
import { authService, userService, skillService } from '@/services';
```

---

## 📊 Migration Summary

### Files Reorganized:
- **Pages**: 17 files
- **Services**: 6 files
- **Components**: 15 files
- **Store**: 1 file
- **Context**: 1 file

### Total Import Updates: 27+ import statements

---

## ✅ Benefits

1. **Clear Separation of Concerns** - Setiap modul fokus pada domain spesifik
2. **Easier Navigation** - Developer bisa langsung tahu di mana mencari file
3. **Better Scalability** - Mudah menambah fitur baru per modul
4. **Independent Development** - Tim bisa bekerja pada modul berbeda tanpa konflik
5. **Easier Testing** - Test per modul lebih mudah diisolasi

---

## 📝 Notes

- `lib/`, `utils/`, dan root files (`App.jsx`, `main.jsx`) tetap di posisi semula
- Semua service bisa diimport melalui barrel export di `services/index.js`
- Shared components tetap di `components/shared/` untuk reusability
- Import paths sudah diupdate menggunakan relative paths yang benar
