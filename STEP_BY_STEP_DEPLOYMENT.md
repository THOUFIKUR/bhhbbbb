# Step-by-Step Deployment Guide 🚀

Follow these steps in order to deploy your Restaurant Management System.

---

## 📋 Prerequisites Checklist

Before starting, make sure you have:
- ✅ Your code is ready
- ✅ Internet connection
- ✅ 30-45 minutes of time
- ✅ Email addresses for accounts (you'll need 3 accounts)

---

## STEP 1: Push Code to GitHub 📤

### 1.1 Open Terminal/Command Prompt

- **Windows**: Press `Win + R`, type `cmd`, press Enter
- **Mac**: Press `Cmd + Space`, type `Terminal`, press Enter

### 1.2 Navigate to Your Project Folder

```bash
cd "C:\Users\thouf\new pro\adi"
```

### 1.3 Initialize Git (if not done already)

```bash
git init
```

### 1.4 Add All Files

```bash
git add .
```

### 1.5 Commit Files

```bash
git commit -m "Initial commit - Ready for deployment"
```

### 1.6 Create GitHub Repository

1. Go to [github.com](https://github.com) and **sign in** (or create account)
2. Click the **"+"** icon (top right) → Click **"New repository"**
3. Fill in:
   - **Repository name**: `restaurant-management-system`
   - **Description**: `Restaurant Management System`
   - Select **Public** or **Private**
   - **DO NOT** check "Initialize with README"
4. Click **"Create repository"**

### 1.7 Connect and Push to GitHub

GitHub will show you commands. Use these (replace YOUR_USERNAME):

```bash
git remote add origin https://github.com/YOUR_USERNAME/restaurant-management-system.git
git branch -M main
git push -u origin main
```

**If asked for password**: Use a Personal Access Token (not your GitHub password)
- Go to GitHub → Settings → Developer settings → Personal access tokens → Generate new token
- Copy the token and use it as password

**✅ Step 1 Complete!** Your code is now on GitHub.

---

## STEP 2: Deploy Backend to Railway 🚂

### 2.1 Sign Up for Railway

1. Go to [railway.app](https://railway.app)
2. Click **"Start a New Project"**
3. Click **"Login"** or **"Sign Up"**
4. Choose **"Login with GitHub"** (easiest)
5. Authorize Railway to access your GitHub

### 2.2 Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Find and select `restaurant-management-system`
4. Click **"Deploy Now"**

### 2.3 Configure Backend Settings

1. Railway will start deploying
2. Click on your project to open settings
3. Click **"Settings"** tab
4. Find **"Root Directory"** section:
   - Click **"Edit"**
   - Enter: `backend`
   - Click **"Save"**

### 2.4 Set Start Command

1. In Settings, find **"Start Command"**:
   - Click **"Edit"**
   - Enter: `node server.js`
   - Click **"Save"**

### 2.5 Add Environment Variables

1. Click **"Variables"** tab
2. Click **"+ New Variable"**
3. Add these one by one:

   **Variable 1:**
   - Name: `JWT_SECRET`
   - Value: `your-super-secret-key-12345678901234567890` (make this at least 32 characters, random)
   - Click **"Add"**

   **Variable 2:**
   - Name: `NODE_ENV`
   - Value: `production`
   - Click **"Add"**

### 2.6 Wait for Deployment

1. Click **"Deployments"** tab
2. Wait for status to turn **"SUCCESS"** (green checkmark)
   - This takes 2-5 minutes
   - Watch the logs to see progress

### 2.7 Get Backend URL

1. Click **"Settings"** tab
2. Scroll to **"Domains"** section
3. Find your domain (e.g., `your-app.railway.app`)
4. Copy this URL - **YOU'LL NEED IT FOR STEP 3!**
   - Example: `https://restaurant-backend-production.up.railway.app`

**✅ Step 2 Complete!** Your backend is live!

**📝 Write down your backend URL here:**
```
Backend URL: ___________________________________
```

---

## STEP 3: Deploy Frontend to Netlify 🌐

### 3.1 Sign Up for Netlify

1. Go to [netlify.com](https://netlify.com)
2. Click **"Sign up"**
3. Choose **"Sign up with GitHub"** (easiest)
4. Authorize Netlify to access your GitHub

### 3.2 Create New Site

1. Click **"Add new site"** (top right)
2. Click **"Import an existing project"**
3. Click **"Deploy with GitHub"**
4. Authorize Netlify (if asked)
5. Select your repository: `restaurant-management-system`

### 3.3 Configure Build Settings

Netlify will show build settings. Fill these:

- **Base directory**: Type `frontend`
- **Build command**: Type `npm install && npm run build`
- **Publish directory**: Type `frontend/build`

### 3.4 Add Environment Variable

1. Before clicking "Deploy", click **"Show advanced"**
2. Click **"New variable"**
3. Fill in:
   - **Key**: `REACT_APP_API_URL`
   - **Value**: Paste your backend URL from Step 2.7
     - Example: `https://restaurant-backend-production.up.railway.app`
4. Click **"Deploy site"**

### 3.5 Wait for Deployment

1. Watch the build logs
2. Wait for status: **"Published"** (takes 3-5 minutes)
3. Your site URL will appear (e.g., `your-app-name.netlify.app`)

### 3.6 Get Frontend URL

1. Your site URL is shown at the top
2. Copy this URL
   - Example: `https://restaurant-frontend.netlify.app`

**✅ Step 3 Complete!** Your frontend is live!

**📝 Write down your frontend URL here:**
```
Frontend URL: ___________________________________
```

---

## STEP 4: Update Backend CORS Settings 🔧

### 4.1 Update Backend Code Locally

1. Open `backend/server.js` in your code editor
2. Find the CORS section (around line 10)
3. Update it to include your Netlify URL:

```javascript
const allowedOrigins = [
  'http://localhost:3000',
  'https://your-frontend-url.netlify.app'  // Replace with your actual Netlify URL
].filter(Boolean);
```

4. Save the file

### 4.2 Push Changes to GitHub

```bash
git add backend/server.js
git commit -m "Update CORS for production"
git push
```

### 4.3 Railway Will Auto-Redeploy

1. Go back to Railway dashboard
2. It should automatically detect the push
3. Wait for new deployment (2-3 minutes)

**✅ Step 4 Complete!** CORS is configured!

---

## STEP 5: Test Your Deployment ✅

### 5.1 Test Frontend

1. Open your Netlify URL in browser
2. You should see the customer homepage
3. Try navigating around

### 5.2 Test Admin Login

1. Go to: `YOUR_FRONTEND_URL/admin/login`
2. Login with:
   - Username: `admin`
   - Password: `admin123`
3. You should see the admin dashboard

### 5.3 Test Backend

1. Go to: `YOUR_BACKEND_URL/api/settings`
2. You should see JSON data (settings)

### 5.4 Common Issues & Fixes

**Problem: Images not loading**
- **Fix**: Check that `REACT_APP_API_URL` is set correctly in Netlify

**Problem: Can't login**
- **Fix**: Check backend URL is correct in Netlify environment variables

**Problem: CORS error**
- **Fix**: Make sure Step 4 was completed and backend redeployed

---

## STEP 6: Change Default Password 🔒

### 6.1 Login to Admin Panel

1. Go to your frontend URL + `/admin/login`
2. Login with default credentials

### 6.2 Important Security Note

⚠️ **For production, you should:**
- Change the default admin password
- Update it in the database or create a new admin user

---

## 🎉 Deployment Complete!

### Your Live URLs:

- **Frontend**: `https://your-frontend.netlify.app`
- **Backend**: `https://your-backend.railway.app`
- **GitHub**: `https://github.com/YOUR_USERNAME/restaurant-management-system`

### Quick Access Links:

- **Customer Homepage**: `https://your-frontend.netlify.app/`
- **Admin Login**: `https://your-frontend.netlify.app/admin/login`

---

## 📱 What's Next?

1. ✅ Share your frontend URL with users
2. ✅ Test all features thoroughly
3. ✅ Change default password
4. ✅ Add menu items via admin panel
5. ✅ Configure settings (logo, colors, UPI ID)

---

## 🆘 Need Help?

### Common Commands Reference

**Push code to GitHub:**
```bash
git add .
git commit -m "Your message"
git push
```

**Check Railway logs:**
- Go to Railway → Your Project → Deployments → Click on deployment → View logs

**Check Netlify logs:**
- Go to Netlify → Your Site → Deploys → Click on deploy → View logs

### Support Resources

- [Railway Docs](https://docs.railway.app/)
- [Netlify Docs](https://docs.netlify.com/)
- [GitHub Docs](https://docs.github.com/)

---

## ✅ Final Checklist

- [ ] Code pushed to GitHub
- [ ] Backend deployed to Railway
- [ ] Frontend deployed to Netlify
- [ ] Environment variables set
- [ ] CORS configured
- [ ] Frontend accessible
- [ ] Admin login works
- [ ] Images load correctly
- [ ] Default password changed (recommended)

---

**Congratulations! 🎊 Your Restaurant Management System is now live on the internet!**

If you get stuck at any step, check the detailed guides:
- `DEPLOYMENT.md` - Full detailed guide
- `DEPLOYMENT_CHECKLIST.md` - Troubleshooting checklist

