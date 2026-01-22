# Quick Deployment Commands

## 🚀 Deploy Backend to Heroku

```bash
# 1. Login to Heroku
heroku login

# 2. Create Heroku app (run once)
heroku create skill-quest-backend

# 3. Set environment variables (run once)
heroku config:set MONGODB_URI="mongodb+srv://larvra-fyp:Lumina1450@backend-fyp.olayem6.mongodb.net/?appName=backend-fyp"
heroku config:set JWT_SECRET="dabc65f7a599472d177dcc06485790c0"
heroku config:set NODE_ENV="production"
heroku config:set JOOBLE_API_KEY="26fe21e5-149e-4b8a-8890-66193d3ac650"
heroku config:set OPENAI_API_KEY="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"

# 4. Deploy
git push heroku `git subtree split --prefix backend nardi-ex`:main --force

# 5. Check logs
heroku logs --tail
```

## 🌐 After Heroku Deployment

1. Copy your Heroku backend URL (e.g., `https://skill-quest-backend-xxxxx.herokuapp.com`)

2. Update CORS:
```bash
heroku config:set CORS_ORIGIN="https://your-vercel-app.vercel.app,http://localhost:5173"
```

## 📦 Deploy Frontend to Vercel

### Using Vercel Dashboard (Easiest):

1. Go to https://vercel.com
2. Login with GitHub
3. Click "Add New Project"
4. Import `fyp2` repository
5. Configure:
   - **Root Directory**: `frontend`
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
6. Add Environment Variable:
   - **VITE_API_URL**: `https://your-heroku-backend.herokuapp.com/api`
7. Click Deploy

### Using Vercel CLI:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (from project root)
vercel

# Set environment variable
vercel env add VITE_API_URL

# Production deployment
vercel --prod
```

## ✅ Final Steps

After both are deployed:

1. Update CORS in Heroku:
```bash
heroku config:set CORS_ORIGIN="https://your-app.vercel.app,http://localhost:5173"
```

2. Test your app at your Vercel URL

3. Run seeds if needed:
```bash
heroku run npm run seed
```

## 📝 Quick Reference

View Heroku logs:
```bash
heroku logs --tail
```

Restart Heroku app:
```bash
heroku restart
```

View Heroku config:
```bash
heroku config
```

View Vercel deployments:
```bash
vercel ls
```

## 🎯 Your URLs

- **Backend**: https://skill-quest-backend-xxxxx.herokuapp.com
- **Frontend**: https://fyp2-xxxxx.vercel.app

Replace the xxxxx with your actual deployment URLs!
