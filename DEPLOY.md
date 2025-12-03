# 🚀 Quick Deployment Guide

## Production Deployment - Ready to Go!

---

## 📦 Build Commands

### Frontend
```bash
cd frontend
npm install
npm run build
```
Output: `dist/` folder ready for deployment

### Backend
```bash
cd backend
npm install
NODE_ENV=production node server.js
```

---

## 🌐 Deployment Options

### Frontend Hosting

**Option 1: Netlify** (Recommended)
```bash
cd frontend
npm run build
netlify deploy --prod --dir=dist
```

**Option 2: Vercel**
```bash
cd frontend
vercel --prod
```

**Option 3: Manual**
- Upload `dist/` folder to any static hosting
- Configure environment variables

### Backend Hosting

**Option 1: Railway**
- Connect GitHub repo
- Set environment variables
- Auto-deploy on push

**Option 2: Render**
- Connect GitHub repo
- Build command: `npm install`
- Start command: `node server.js`

**Option 3: VPS (DigitalOcean, AWS, etc.)**
```bash
# Install PM2
npm install -g pm2

# Start server
cd backend
pm2 start server.js --name skillquest-api

# Save PM2 config
pm2 save
pm2 startup
```

---

## 🔐 Environment Variables

### Frontend `.env`
```env
VITE_API_URL=https://your-api-domain.com/api
```

### Backend `.env`
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/skillquest
JWT_SECRET=your-super-secret-jwt-key-change-this
PORT=5000
```

---

## ✅ Pre-Deployment Checklist

- [x] Code cleaned and optimized
- [x] Build tested successfully
- [x] Environment variables configured
- [ ] Database connection tested
- [ ] API endpoints tested
- [ ] CORS configured for production domain
- [ ] SSL/HTTPS enabled

---

## 🔧 Production Configuration

### Update CORS (backend/server.js)
```javascript
app.use(cors({
  origin: 'https://your-frontend-domain.com',
  credentials: true
}));
```

### Update API URL (frontend)
Create `.env.production`:
```env
VITE_API_URL=https://your-api-domain.com/api
```

---

## 📊 Monitoring

### Health Check Endpoint
```
GET https://your-api-domain.com/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Skill Quest API is running"
}
```

---

## 🐛 Troubleshooting

### Build Fails
```bash
# Clear cache and rebuild
rm -rf node_modules package-lock.json
npm install
npm run build
```

### API Connection Issues
- Check CORS configuration
- Verify API URL in frontend .env
- Check network/firewall settings

### Database Connection
- Verify MongoDB URI
- Check IP whitelist in MongoDB Atlas
- Test connection string

---

## 🎯 Quick Start (Local Testing)

### Terminal 1 - Backend
```bash
cd backend
npm install
npm run dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm install
npm run dev
```

Visit: `http://localhost:5173`

---

## 📝 Important Notes

1. **Never commit `.env` files** to Git
2. **Change JWT_SECRET** before production
3. **Enable MongoDB IP whitelist** for production
4. **Use HTTPS** in production
5. **Monitor logs** after deployment

---

## 🆘 Support

If you encounter issues:
1. Check `PRODUCTION_READY.md` for detailed info
2. Review `CLEANUP_SUMMARY.md` for changes made
3. Verify environment variables
4. Check server logs

---

**Status**: ✅ Ready for Production
**Last Updated**: December 3, 2025
