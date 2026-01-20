# 🚀 Deployment Guide

## Backend Deployment (Heroku)

### Prerequisites
1. Create a Heroku account at [heroku.com](https://heroku.com)
2. Install Heroku CLI: `curl https://cli-assets.heroku.com/install.sh | sh`

### Steps

1. **Login to Heroku**
   ```bash
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   cd backend
   heroku create your-app-name-backend
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set MONGODB_URI="mongodb+srv://larvra-fyp:Lumina1450@backend-fyp.olayem6.mongodb.net/?appName=backend-fyp"
   heroku config:set JWT_SECRET="dabc65f7a599472d177dcc06485790c0"
   heroku config:set NODE_ENV="production"
   heroku config:set JOOBLE_API_KEY="26fe21e5-149e-4b8a-8890-66193d3ac650"
   heroku config:set OPENAI_API_KEY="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"
   ```

4. **Deploy to Heroku**
   ```bash
   # From root directory
   git subtree push --prefix backend heroku main
   
   # Or if using separate repo
   cd backend
   git init
   git add .
   git commit -m "Initial backend deployment"
   heroku git:remote -a your-app-name-backend
   git push heroku main
   ```

5. **Verify Deployment**
   ```bash
   heroku open
   heroku logs --tail
   ```

Your backend will be available at: `https://your-app-name-backend.herokuapp.com`

---

## Frontend Deployment (Vercel)

### Prerequisites
1. Create a Vercel account at [vercel.com](https://vercel.com)
2. Install Vercel CLI: `npm i -g vercel`

### Method 1: Using Vercel CLI

1. **Login to Vercel**
   ```bash
   vercel login
   ```

2. **Deploy from Root Directory**
   ```bash
   # From project root
   vercel
   ```

3. **Set Environment Variables**
   When prompted or in Vercel dashboard:
   ```
   VITE_API_URL=https://your-app-name-backend.herokuapp.com/api
   ```

4. **Production Deployment**
   ```bash
   vercel --prod
   ```

### Method 2: Using Vercel Dashboard (Recommended)

1. **Connect Repository**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your GitHub repository
   - Select the repository `fyp2`

2. **Configure Project**
   - Framework Preset: **Vite**
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Add Environment Variables**
   In Vercel dashboard → Settings → Environment Variables:
   ```
   VITE_API_URL = https://your-app-name-backend.herokuapp.com/api
   ```

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy

Your frontend will be available at: `https://your-project-name.vercel.app`

---

## Post-Deployment Steps

### 1. Update CORS in Backend
Make sure your backend allows requests from Vercel domain:

In `backend/config/middleware.js`, update CORS configuration:
```javascript
const corsOptions = {
  origin: [
    'http://localhost:5173',
    'https://your-project-name.vercel.app'
  ],
  credentials: true
};
```

### 2. Test the Application
- Visit your Vercel URL
- Try signing up/logging in
- Check if API calls work
- Monitor Heroku logs for any errors

### 3. Custom Domain (Optional)
- **Vercel**: Settings → Domains → Add custom domain
- **Heroku**: Settings → Domains → Add custom domain

---

## Troubleshooting

### Backend Issues

**Issue**: App crashes on Heroku
```bash
heroku logs --tail
```
Check for missing environment variables or MongoDB connection issues.

**Issue**: MongoDB connection timeout
- Ensure MongoDB Atlas allows connections from anywhere (0.0.0.0/0)
- Or add Heroku IP ranges to MongoDB whitelist

### Frontend Issues

**Issue**: API calls fail (CORS)
- Update CORS settings in backend
- Check VITE_API_URL is set correctly

**Issue**: Build fails
```bash
cd frontend
npm run build
```
Fix any build errors locally first.

**Issue**: Environment variables not working
- Make sure to prefix with `VITE_`
- Redeploy after adding variables

---

## Quick Commands Reference

### Heroku
```bash
# View logs
heroku logs --tail

# Restart app
heroku restart

# Run seeds
heroku run npm run seed

# Open app
heroku open

# Check config
heroku config
```

### Vercel
```bash
# View deployments
vercel ls

# View logs
vercel logs

# Remove deployment
vercel remove [deployment-url]
```

---

## Environment Variables Summary

### Backend (Heroku)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `NODE_ENV` - production
- `JOOBLE_API_KEY` - Jooble API key
- `OPENAI_API_KEY` - OpenAI API key
- `PORT` - Auto-set by Heroku

### Frontend (Vercel)
- `VITE_API_URL` - Backend API URL (https://your-backend.herokuapp.com/api)

---

## 🎉 Deployment Complete!

Your application is now live:
- **Frontend**: https://your-project-name.vercel.app
- **Backend**: https://your-app-name-backend.herokuapp.com

Monitor both platforms for any issues and enjoy your deployed application! 🚀
