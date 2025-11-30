# Quick Deployment Guide - GitHub & Netlify

## 🚀 Quick Steps

### 1. Push to GitHub

```bash
# In your project folder
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/restaurant-management-system.git
git push -u origin main
```

### 2. Deploy Backend (Railway - Easiest)

1. Go to [railway.app](https://railway.app) and sign up
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Set environment variables:
   - `JWT_SECRET`: (create a random secret key, min 32 chars)
   - `NODE_ENV`: `production`
5. Change start command to: `cd backend && node server.js`
6. Copy your backend URL (e.g., `https://your-app.railway.app`)

### 3. Deploy Frontend (Netlify)

1. Go to [netlify.com](https://netlify.com) and sign up
2. Click "Add new site" → "Import an existing project"
3. Connect to GitHub and select your repo
4. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm install && npm run build`
   - **Publish directory**: `frontend/build`
5. Go to "Site settings" → "Environment variables"
6. Add variable:
   - Key: `REACT_APP_API_URL`
   - Value: `https://your-backend-url.railway.app` (your Railway URL)
7. Click "Deploy site"

### 4. Update CORS in Backend

In `backend/server.js`, update CORS to allow your Netlify domain:

```javascript
app.use(cors({
  origin: ['http://localhost:3000', 'https://your-app.netlify.app'],
  credentials: true
}));
```

Redeploy backend after this change.

## ✅ Done!

- Frontend: `https://your-app.netlify.app`
- Backend: `https://your-app.railway.app`

## 📝 Important Notes

- Change default admin password after deployment
- SQLite database resets on Railway free tier - consider PostgreSQL for production
- Image uploads will reset on redeployment - use external storage (S3) for production

For detailed instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)

