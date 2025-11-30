# Deployment Checklist

Use this checklist to ensure all steps are completed correctly.

## Pre-Deployment

- [ ] Code is committed and pushed to GitHub
- [ ] All environment variables are identified
- [ ] Backend dependencies are listed in `package.json`
- [ ] Frontend dependencies are listed in `frontend/package.json`
- [ ] `.gitignore` is configured correctly
- [ ] No sensitive data (passwords, keys) in code

## Backend Deployment (Railway/Render)

- [ ] Created account on hosting platform (Railway/Render/Heroku)
- [ ] Connected GitHub repository
- [ ] Set root directory to `backend` (if required)
- [ ] Set build command (if required)
- [ ] Set start command: `node server.js` or `cd backend && node server.js`
- [ ] Added environment variable: `JWT_SECRET` (random 32+ character string)
- [ ] Added environment variable: `NODE_ENV=production`
- [ ] Added environment variable: `FRONTEND_URL` (your Netlify URL)
- [ ] Backend deployed successfully
- [ ] Backend URL is accessible (test in browser)
- [ ] Copied backend URL for frontend configuration

## Frontend Deployment (Netlify)

- [ ] Created Netlify account
- [ ] Connected GitHub repository
- [ ] Set base directory: `frontend`
- [ ] Set build command: `npm install && npm run build`
- [ ] Set publish directory: `frontend/build`
- [ ] Added environment variable: `REACT_APP_API_URL` (your backend URL)
- [ ] Frontend deployed successfully
- [ ] Frontend URL is accessible
- [ ] Frontend loads without errors

## Post-Deployment Testing

### Backend Tests

- [ ] Backend API is accessible
- [ ] `/api/settings` endpoint returns data
- [ ] `/api/menu` endpoint returns data
- [ ] Database is working (try creating a menu item)
- [ ] Image upload works (check uploads directory)
- [ ] CORS is configured correctly

### Frontend Tests

- [ ] Frontend homepage loads
- [ ] Admin login page loads
- [ ] Can login with admin credentials
- [ ] Admin dashboard loads
- [ ] Menu items display correctly
- [ ] Images load from backend
- [ ] Settings page works
- [ ] Customer pages load (no login required)
- [ ] Cart functionality works
- [ ] Bill printing works

### Integration Tests

- [ ] Admin can create menu items
- [ ] Images upload and display correctly
- [ ] Settings save and apply correctly
- [ ] QR code generates from UPI ID
- [ ] Stock reduces when bill is printed
- [ ] Transactions are created correctly
- [ ] Customer can browse menu
- [ ] Customer can add items to cart
- [ ] Customer can print bill

## Security Checklist

- [ ] Changed default admin password
- [ ] JWT_SECRET is strong and unique
- [ ] CORS is configured (not allowing all origins in production)
- [ ] Environment variables are not exposed in frontend code
- [ ] Database is not publicly accessible
- [ ] File upload limits are set

## Performance Checklist

- [ ] Images are optimized (optional but recommended)
- [ ] Frontend build is minified
- [ ] API responses are cached where appropriate
- [ ] Database queries are optimized

## Documentation

- [ ] Backend URL is documented
- [ ] Frontend URL is documented
- [ ] Admin credentials are secured (not in code)
- [ ] Team members have access to deployment platforms

## Monitoring (Optional)

- [ ] Error logging is set up
- [ ] Monitoring service is configured (optional)
- [ ] Backup strategy is in place (for database)

## Rollback Plan

- [ ] Know how to revert to previous deployment
- [ ] Have database backup (if using persistent database)
- [ ] Document current version/commit

## Notes

- Backend URL: ________________________________
- Frontend URL: ________________________________
- Admin Email: ________________________________
- Deployment Date: ________________________________
- Issues Encountered: ________________________________
- Solutions Applied: ________________________________

---

## Common Issues & Solutions

### Issue: Images not loading
**Solution**: Check `REACT_APP_API_URL` is set correctly in Netlify

### Issue: CORS errors
**Solution**: Update backend CORS configuration with frontend URL

### Issue: Database resets
**Solution**: Use PostgreSQL instead of SQLite for persistence

### Issue: Build fails on Netlify
**Solution**: Check build logs, ensure all dependencies are in package.json

### Issue: API calls fail
**Solution**: Verify backend URL is correct and accessible

---

## Support Resources

- [Netlify Docs](https://docs.netlify.com/)
- [Railway Docs](https://docs.railway.app/)
- [Render Docs](https://render.com/docs)
- [GitHub Docs](https://docs.github.com/)

Good luck with your deployment! 🚀

