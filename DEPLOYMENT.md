# Deployment Guide

This guide will help you deploy the Restaurant Management System to GitHub and Netlify (frontend), plus a backend hosting service.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [GitHub Setup](#github-setup)
3. [Backend Deployment (Railway/Render)](#backend-deployment)
4. [Frontend Deployment (Netlify)](#frontend-deployment)
5. [Environment Variables](#environment-variables)
6. [Post-Deployment Checklist](#post-deployment-checklist)

---

## Prerequisites

- GitHub account
- Netlify account (free tier works)
- Backend hosting account (Railway, Render, or Heroku)
- Git installed on your computer

---

## 1. GitHub Setup

### Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the **"+"** icon in the top right → **"New repository"**
3. Repository name: `restaurant-management-system`
4. Description: `Full-stack restaurant management system`
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README (we already have files)
7. Click **"Create repository"**

### Step 2: Push Code to GitHub

Open terminal in your project directory and run:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit: Restaurant Management System"

# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/restaurant-management-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

If you get authentication errors, use a Personal Access Token instead of password.

---

## 2. Backend Deployment

Netlify only hosts static sites. For the Node.js backend, use one of these services:

### Option A: Railway (Recommended - Easiest)

1. **Sign up at [Railway](https://railway.app)** (free tier available)

2. **Create New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will detect it's a Node.js project

3. **Configure Backend**:
   - Root Directory: Leave empty (or set to `/backend` if deploying only backend)
   - Build Command: Leave empty (or `cd backend && npm install`)
   - Start Command: `cd backend && node server.js`
   - Environment: Select Node.js

4. **Set Environment Variables**:
   - Go to "Variables" tab
   - Add these variables:
     ```
     PORT=5000
     JWT_SECRET=your-super-secret-key-change-this-in-production-min-32-chars
     NODE_ENV=production
     ```
   - Railway will auto-generate a PORT, so you can remove the PORT variable if needed

5. **Deploy**:
   - Railway will automatically deploy
   - Wait for deployment to complete
   - Click on the deployment to get your backend URL (e.g., `https://your-app.railway.app`)

6. **Note the Backend URL** - You'll need this for frontend configuration

---

### Option B: Render

1. **Sign up at [Render](https://render.com)** (free tier available)

2. **Create New Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name**: `restaurant-backend`
     - **Root Directory**: `backend`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `node server.js`

3. **Set Environment Variables**:
   - Go to "Environment" tab
   - Add:
     ```
     JWT_SECRET=your-super-secret-key-change-this-in-production-min-32-chars
     NODE_ENV=production
     ```

4. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment
   - Copy your backend URL (e.g., `https://restaurant-backend.onrender.com`)

---

### Option C: Heroku

1. **Sign up at [Heroku](https://heroku.com)**

2. **Install Heroku CLI**:
   ```bash
   # Windows: Download from heroku.com
   # Or use: npm install -g heroku
   ```

3. **Login and Create App**:
   ```bash
   heroku login
   heroku create your-app-name-backend
   ```

4. **Set Environment Variables**:
   ```bash
   heroku config:set JWT_SECRET=your-super-secret-key-change-this-in-production
   heroku config:set NODE_ENV=production
   ```

5. **Create Procfile** (in backend directory):
   ```
   web: node server.js
   ```

6. **Deploy**:
   ```bash
   cd backend
   git subtree push --prefix backend heroku main
   # Or use: git push heroku main
   ```

---

## 3. Frontend Deployment (Netlify)

### Step 1: Prepare Frontend for Production

1. **Update API Base URL**:

Create `frontend/src/config.js`:

```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default API_BASE_URL;
```

2. **Update Axios Calls** (if needed):

Update `frontend/src/context/AuthContext.js` and other files to use the config:

```javascript
import API_BASE_URL from './config';
// Use: `${API_BASE_URL}/api/...`
```

Actually, since we're using proxy in package.json, we need to update image URLs and API calls. Let me create updated files:

### Step 2: Create Netlify Configuration

Create `netlify.toml` in the root:

```toml
[build]
  base = "frontend"
  publish = "frontend/build"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  REACT_APP_API_URL = "YOUR_BACKEND_URL_HERE"
```

### Step 3: Update Frontend Code for Production

We need to make the API URL configurable. Let's create a config file and update the necessary components.

Actually, let me provide a simpler solution - update environment variables directly in Netlify.

### Step 4: Deploy to Netlify

**Method 1: Through Netlify Dashboard (Easiest)**

1. **Sign up/Login at [Netlify](https://netlify.com)**

2. **Create New Site**:
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub
   - Select your repository

3. **Configure Build Settings**:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`

4. **Set Environment Variables**:
   - Go to "Site settings" → "Environment variables"
   - Add:
     ```
     REACT_APP_API_URL=https://your-backend-url.railway.app
     ```
     (Use your actual backend URL from Railway/Render)

5. **Deploy**:
   - Click "Deploy site"
   - Wait for build to complete
   - Your site will be live!

**Method 2: Using Netlify CLI**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd frontend
npm run build
netlify deploy --prod
```

---

## 4. Environment Variables Summary

### Backend (.env or hosting platform)

```
PORT=5000 (or auto-assigned by hosting)
JWT_SECRET=your-super-secret-key-minimum-32-characters-long
NODE_ENV=production
```

### Frontend (Netlify Environment Variables)

```
REACT_APP_API_URL=https://your-backend-url.railway.app
```

---

## 5. Update Image URLs for Production

Since images are served from the backend, update image URLs in frontend code to use the backend URL from environment variable.

Create `frontend/src/utils/config.js`:

```javascript
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};
```

Then update all image references to use `getImageUrl()`.

---

## 6. Post-Deployment Checklist

### Backend
- [ ] Backend URL is accessible
- [ ] Database is working (SQLite file persists or migrated to PostgreSQL)
- [ ] Image uploads directory exists and is writable
- [ ] Environment variables are set
- [ ] Default admin account works

### Frontend
- [ ] Frontend URL is accessible
- [ ] Environment variable `REACT_APP_API_URL` is set correctly
- [ ] Images load correctly from backend
- [ ] Admin login works
- [ ] Customer pages load correctly
- [ ] API calls work (check browser console for errors)

### Database Considerations

**Important**: SQLite files don't persist well on most hosting platforms. Consider:

1. **Using PostgreSQL** (Railway/Render provide free PostgreSQL)
2. **Or** use a persistent volume
3. **Or** initialize data on each deployment

### Migrating to PostgreSQL (Optional but Recommended)

1. Install PostgreSQL adapter:
   ```bash
   npm install pg
   ```

2. Update database connection in `backend/database/db.js`

3. Update your hosting platform to use PostgreSQL

---

## 7. Custom Domain (Optional)

### Netlify Custom Domain

1. Go to "Domain settings" in Netlify
2. Click "Add custom domain"
3. Follow DNS configuration instructions

### Backend Custom Domain

- Railway: Use Railway's custom domain feature
- Render: Add custom domain in settings
- Heroku: Requires paid plan

---

## 8. Troubleshooting

### Frontend shows "Network Error"
- Check `REACT_APP_API_URL` is set correctly in Netlify
- Ensure backend URL doesn't have trailing slash
- Check CORS settings in backend

### Images not loading
- Verify backend URL in image URLs
- Check backend uploads directory permissions
- Ensure backend serves static files correctly

### Database errors
- SQLite file may not persist - migrate to PostgreSQL
- Check file permissions
- Verify database path

### Build fails on Netlify
- Check build logs in Netlify dashboard
- Ensure all dependencies are in package.json
- Verify build command is correct

---

## 9. Quick Reference

### GitHub Repository
```
https://github.com/YOUR_USERNAME/restaurant-management-system
```

### Backend URL (Example)
```
https://restaurant-backend.railway.app
```

### Frontend URL (Example)
```
https://restaurant-frontend.netlify.app
```

### Update Backend URL in Frontend
Netlify Dashboard → Site Settings → Environment Variables → Edit `REACT_APP_API_URL`

---

## Support

If you encounter issues:
1. Check build logs in hosting platform
2. Check browser console for frontend errors
3. Check backend logs in hosting platform
4. Verify environment variables are set correctly

Good luck with your deployment! 🚀

