# Quick Start Guide

## Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

## Installation Steps

1. **Run the setup script** (creates directories and .env file):
   ```bash
   node setup.js
   ```

2. **Install all dependencies**:
   ```bash
   npm install
   cd frontend
   npm install
   cd ..
   ```

3. **Configure environment variables**:
   - Edit `backend/.env`
   - Set a secure `JWT_SECRET` (use a long random string)

4. **Start the application**:
   ```bash
   npm run dev
   ```
   
   This starts both backend (port 5000) and frontend (port 3000) servers.

## First Login

1. Open `http://localhost:3000/admin/login`
2. Use default credentials:
   - Username: `admin`
   - Password: `admin123`

## Initial Setup Steps

1. **Add Menu Items**:
   - Go to Menu Management
   - Add items with categories (Breakfast, Lunch, Snacks)
   - Set stock quantities

2. **Configure Settings**:
   - Go to Settings
   - Upload logo
   - Set theme colors
   - Add UPI ID (QR code will be auto-generated)

3. **Test Customer View**:
   - Go to `http://localhost:3000/`
   - Browse menu items
   - Add items to cart
   - Print a test bill

## Default Ports

- Backend API: `http://localhost:5000`
- Frontend: `http://localhost:3000`

## Troubleshooting

- **Port already in use**: Change PORT in `backend/.env`
- **Database errors**: Check that SQLite can create files in `backend/database/`
- **Image upload fails**: Ensure `backend/uploads/` directories exist
- **CORS errors**: Backend has CORS enabled for all origins (development only)

## Production Deployment

See README.md for production considerations.

