# 🚀 Quick Start - React Course Game System

## Langkah-Langkah Setup

### 1. Seed Database dengan 50 Missions
```bash
cd backend
npm run seed:react
```

Output yang diharapkan:
```
Connected to MongoDB
✅ React course seeded successfully!
Created 50 missions across 10 sections
Skill: React Fundamentals
```

### 2. Start Backend Server
```bash
cd backend
npm run dev
```

Server akan berjalan di: `http://localhost:5000`

### 3. Start Frontend (Terminal Baru)
```bash
cd frontend
npm run dev
```

Frontend akan berjalan di: `http://localhost:5173`

### 4. Test the System

1. **Buka browser** → `http://localhost:5173`
2. **Login/Signup** dengan akun test
3. **Navigate ke Skills page** (dari sidebar)
4. **Klik "React Fundamentals" card** (icon ⚛️)
5. **Klik "Take Skill"** atau "Continue Missions"
6. **Pilih mission pertama**: "Introduction to React"
7. **Enjoy the game!** 🎮

## 🎮 Cara Main

### Reading Missions
- Baca materi yang disediakan
- Klik "I've Read This - Continue"
- Auto-complete dan kembali ke mission list

### MCQ Missions (15 Questions)
1. Battle arena muncul di atas
2. Question muncul di bawah
3. Klik jawaban yang benar
4. Lihat attack animation!
5. Monster HP berkurang
6. Next question muncul otomatis
7. Jawab semua 15 questions
8. Defeat the monster!

### Matching Missions
- Match 15 pairs of concepts
- Select dari dropdown
- Submit semua answers
- Minimum 70% benar untuk menang

### Coding Missions
- Baca challenge description
- Write code di editor
- Lihat test cases
- Submit code
- Defeat monster dengan coding skills!

### Writing Missions
- Baca prompt
- Tulis essay (min 50-150 words)
- Word counter otomatis
- Submit answer

## 🎯 Tips

1. **Jawab dengan benar** untuk attack monster
2. **Jawab salah** = kamu kena damage (HP -20)
3. **HP habis** = Mission failed
4. **Monster HP habis** = Victory! 🏆
5. **Setiap victory** = XP reward

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Pastikan MongoDB running
sudo systemctl start mongodb
# atau
mongod
```

### Port Already in Use
```bash
# Kill process di port 5000
lsof -ti:5000 | xargs kill -9

# Kill process di port 5173
lsof -ti:5173 | xargs kill -9
```

### Missions Tidak Muncul
```bash
# Re-seed database
cd backend
npm run seed:react
```

## 📊 What You'll See

### Skills Page
- React Fundamentals card dengan 50 missions
- Progress bar (jika sudah mulai)
- XP reward: 5000 XP total
- Duration: 600 minutes

### Mission Map
- 50 missions dalam list
- Grouped by sections (10 sections)
- Different mission types (Reading, MCQ, Matching, Coding, Writing)
- Monster badges untuk setiap mission
- Lock/Unlock status

### Battle Screen
```
┌────────────────────────────────────────┐
│         BATTLE ARENA                   │
│   🧙‍♂️ (You)    VS    👾 (Monster)      │
│   HP: 100/100        HP: 100/100       │
└────────────────────────────────────────┘
┌────────────────────────────────────────┐
│   What is React?                       │
│   +50 XP | MCQ                         │
└────────────────────────────────────────┘
┌────────────────────────────────────────┐
│   Question 1 of 15                     │
│   ●●●○○○○○○○○○○○○                      │
│                                        │
│   What is React primarily used for?    │
│                                        │
│   ○ Building user interfaces           │
│   ○ Database management                │
│   ○ Server configuration               │
│   ○ Network security                   │
└────────────────────────────────────────┘
```

## 🎨 Visual Effects You'll See

- ⚔️ Sword slash animation
- 💥 Particle explosions
- 📉 Health bar animations
- 🔢 Floating damage numbers
- 🏆 Victory screen dengan trophy rotation
- 💀 Defeat screen
- ✨ Smooth transitions everywhere

## 📈 Progress Tracking

- XP earned per mission
- Overall skill progress
- Mission completion status
- Monster defeated count
- Section completion

## 🎓 Learning Path

**Recommended order:**
1. Start with Section 1 (React Basics)
2. Complete all 5 missions in order
3. Move to Section 2 (JSX & Components)
4. Continue through all 10 sections
5. Earn 2,900+ XP total!

## 🔥 Pro Tips

1. **Read carefully** - Reading missions give you knowledge for MCQ
2. **Take notes** - Helps with writing missions
3. **Practice coding** - Coding missions build real skills
4. **Don't rush** - Enjoy the battle animations!
5. **Track progress** - Watch your XP grow

---

**Have Fun Learning React! 🎮⚛️**
