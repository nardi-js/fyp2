# 🚀 Quick Start - Testing Multi-User Leaderboard

## Langkah Cepat untuk Test dengan Teman

### 1️⃣ Setup Test Users (Opsional)

Jalankan script untuk create dummy users:

```bash
cd backend
node testMultiUserLeaderboard.js
```

Atau buat manual account melalui signup page.

### 2️⃣ Start Backend Server

```bash
cd backend
npm install
npm start
```

Server akan running di `http://localhost:5000`

### 3️⃣ Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend akan running di `http://localhost:5173`

### 4️⃣ Test Multi-User (Same Network)

**Untuk bermain dengan teman di jaringan yang sama:**

```bash
# Di terminal frontend, jalankan dengan --host
cd frontend
npm run dev -- --host
```

Ini akan menampilkan:

```
  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.100:5173/
```

Share URL **Network** ke teman-teman di WiFi yang sama!

### 5️⃣ Test dengan Multiple Browsers

**Option A: Satu Komputer (Testing)**

1. Browser 1 (Chrome): Login sebagai user1@test.com
2. Browser 2 (Firefox/Incognito): Login sebagai user2@test.com
3. Complete mission di salah satu
4. Refresh leaderboard di browser lainnya
5. Lihat ranking berubah! ✅

**Option B: Multiple Devices (Same WiFi)**

1. Laptop A: Login sebagai player1@test.com
2. Laptop B: Login sebagai player2@test.com
3. Sama seperti di atas - cek leaderboard!

### 6️⃣ Verifikasi Sistem Bekerja

✅ **Checklist:**

- [ ] Multiple users terlihat di leaderboard
- [ ] Ranking berubah sesuai XP
- [ ] "Your Rank" card menampilkan posisi dengan benar
- [ ] Auto-refresh (30s) update data otomatis
- [ ] Sort by XP/Level/Streak bekerja
- [ ] Nearby competitors menampilkan users serupa level

## 🌐 Deploy untuk Public Access

### Backend - Render.com (Free)

1. Push code ke GitHub
2. Daftar di [render.com](https://render.com)
3. New → Web Service
4. Connect repo → folder: `backend`
5. Build Command: `npm install`
6. Start Command: `npm start`
7. Environment Variables:
   ```
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=your-secret-here
   NODE_ENV=production
   ```
8. Deploy!

### Frontend - Vercel (Free)

1. Daftar di [vercel.com](https://vercel.com)
2. Import project from GitHub
3. Root Directory: `frontend`
4. Framework: Vite
5. Environment Variables:
   ```
   VITE_API_URL=https://your-backend.onrender.com/api
   ```
6. Deploy!

### Database - MongoDB Atlas (Free)

1. Daftar di [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create cluster (Free M0)
3. Create database user
4. Network Access: Add IP → 0.0.0.0/0
5. Copy connection string
6. Paste ke Render environment variable

## 📱 Share dengan Teman

Setelah deploy:

1. Share URL Vercel: `https://your-app.vercel.app`
2. Teman buat account
3. Main missions untuk earn XP
4. Lihat leaderboard untuk compete!

## 🎮 Gaming Tips

**Cara Naik Ranking:**

- Complete missions = Earn XP
- Maintain streak = Bonus XP
- Level up = Higher rank potential
- Earn achievements = Extra points

**Strategi Compete:**

1. Cek "Nearby Competitors" untuk lihat target
2. Focus complete missions dengan high XP reward
3. Maintain daily streak
4. Aim for perfect scores (bonus XP)

## 🔧 Troubleshooting

**"Cannot connect to server"**

```bash
# Pastikan backend running
cd backend
npm start

# Check .env frontend
VITE_API_URL=http://localhost:5000/api
```

**"Leaderboard kosong"**

- Pastikan ada users dengan `hasCompletedOnboarding: true`
- Run test script: `node testMultiUserLeaderboard.js`

**"Auto-refresh tidak bekerja"**

- Check browser console untuk errors
- Toggle auto-refresh OFF lalu ON
- Manual refresh dengan button

---

**🎉 Selamat! Sistem leaderboard siap digunakan dengan multiple users!**
