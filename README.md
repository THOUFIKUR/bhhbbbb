# Restaurant Management System

A full-stack restaurant management system with admin and customer interfaces, featuring menu management, stock automation, transaction tracking, and bill printing.

## Features

### Admin Features
- **Admin Authentication**: Login with username or email + password
- **Menu CRUD**: Add, edit, and delete menu items with images
- **Stock Management**: Track inventory with automatic stock reduction on bill printing
- **Settings Panel**: Configure theme colors, fonts, logo, and UPI payment details
- **Transaction View**: View all transactions with monthly filtering
- **Monthly Sales Report**: Aggregate sales data with print functionality

### Customer Features
- **Public Menu**: Browse menu items by category (Breakfast, Lunch, Snacks)
- **Shopping Cart**: Add items to cart with live total calculation
- **Custom Items**: Add custom items (₹0-₹150) that don't affect stock
- **Bill Printing**: Generate and print receipts with QR code and UPI details
- **Stock Status**: See "Out of Stock" indicators for unavailable items

### Backend Features
- **Automatic Stock Reduction**: Stock decreases when bills are printed
- **Stock Logging**: All stock changes are logged with timestamps
- **QR Code Generation**: Auto-generate QR codes from UPI ID
- **Privacy Rules**: Admin-only access to sensitive operations
- **Image Upload**: Support for menu item and logo images

## Tech Stack

### Backend
- Node.js + Express.js
- SQLite Database
- JWT Authentication
- Multer for file uploads
- QRCode library for QR generation

### Frontend
- React 18
- React Router
- Axios for API calls
- Context API for state management

## Installation

1. **Clone the repository** (if applicable) or navigate to the project directory

2. **Install backend dependencies**:
   ```bash
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Set up environment variables**:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` and set your `JWT_SECRET` (use a long random string in production)

5. **Create upload directories**:
   ```bash
   mkdir -p backend/uploads/menu
   mkdir -p backend/uploads/settings
   ```

## Running the Application

### Development Mode

Run both frontend and backend concurrently:
```bash
npm run dev
```

Or run them separately:

**Backend** (Terminal 1):
```bash
npm run server
```
Server runs on `http://localhost:5000`

**Frontend** (Terminal 2):
```bash
cd frontend
npm start
```
Frontend runs on `http://localhost:3000`

## Default Admin Credentials

- **Username**: `admin`
- **Email**: `admin@restaurant.com`
- **Password**: `admin123`

⚠️ **Important**: Change the default password in production!

## Database Schema

### Users
- id, username, email, password, role, created_at

### MenuItem
- id, name, price, category, image, stock_available, created_date

### Transaction
- id, items_list, subtotal, total, timestamp

### StockItem
- id, item_name, quantity, unit, updated_date

### Settings
- id, font_family, font_size, theme_color, background_color, button_color, logo, logo_shape, logo_position, upi_id, qr_code_image

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current user (protected)

### Menu
- `GET /api/menu` - Get all menu items (public)
- `GET /api/menu/:id` - Get single menu item (public)
- `POST /api/menu` - Create menu item (admin only)
- `PUT /api/menu/:id` - Update menu item (admin only)
- `DELETE /api/menu/:id` - Delete menu item (admin only)

### Transactions
- `GET /api/transactions` - Get all transactions (admin only)
- `GET /api/transactions/sales` - Get monthly sales (admin only)
- `POST /api/transactions` - Create transaction (public - for bill printing)

### Stock
- `GET /api/stock` - Get all stock items (admin only)
- `POST /api/stock` - Create stock item (admin only)
- `PUT /api/stock/:id` - Update stock item (admin only)
- `DELETE /api/stock/:id` - Delete stock item (admin only)

### Settings
- `GET /api/settings` - Get settings (public)
- `PUT /api/settings` - Update settings (admin only)

## Project Structure

```
.
├── backend/
│   ├── database/
│   │   └── db.js              # Database initialization
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── menu.js            # Menu CRUD routes
│   │   ├── transactions.js    # Transaction routes
│   │   ├── stock.js           # Stock management routes
│   │   └── settings.js        # Settings routes
│   ├── uploads/               # Uploaded images
│   └── server.js              # Express server
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── context/           # Context providers
│   │   ├── pages/             # Page components
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── package.json
└── README.md
```

## Features in Detail

### Stock Automation
- When a customer prints a bill, the system automatically:
  1. Reduces stock for each purchased menu item
  2. Logs the stock change in StockItem table
  3. Blocks purchases if stock reaches 0

### Privacy Rules
- Only admins can:
  - Create, update, delete menu items
  - Manage stock
  - Update settings
  - View transactions
- Customers can only:
  - Create transaction records when printing bills
  - View menu items
  - No edit/delete permissions

### Dynamic Styling
- Theme settings are pulled from the database
- Colors, fonts, logo, and layout are applied dynamically
- Live preview available in admin settings panel

## Troubleshooting

1. **Database errors**: Make sure SQLite is installed and the database directory is writable
2. **Image upload fails**: Ensure upload directories exist and have proper permissions
3. **CORS errors**: Backend CORS is enabled for all origins (change in production)
4. **Port already in use**: Change PORT in `.env` or kill the process using the port

## Production Considerations

- [ ] Change default admin password
- [ ] Set a strong JWT_SECRET
- [ ] Configure proper CORS origins
- [ ] Use a production database (PostgreSQL/MySQL)
- [ ] Set up proper image storage (AWS S3, Cloudinary, etc.)
- [ ] Add rate limiting
- [ ] Implement proper error logging
- [ ] Set up HTTPS
- [ ] Add input validation and sanitization
- [ ] Implement backup strategy for database

## License

This project is provided as-is for educational/demonstration purposes.

