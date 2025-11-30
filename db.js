const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'restaurant.db');

let db = null;

const init = () => {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        reject(err);
        return;
      }
      console.log('Connected to SQLite database');
      createTables().then(resolve).catch(reject);
    });
  });
};

const createTables = async () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) reject(err);
      });

      // MenuItem table
      db.run(`CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        category TEXT NOT NULL,
        image TEXT,
        stock_available INTEGER DEFAULT 0,
        created_date DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) reject(err);
      });

      // Transaction table
      db.run(`CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        items_list TEXT NOT NULL,
        subtotal REAL NOT NULL,
        total REAL NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) reject(err);
      });

      // StockItem table
      db.run(`CREATE TABLE IF NOT EXISTS stock_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_name TEXT NOT NULL,
        quantity REAL NOT NULL,
        unit TEXT NOT NULL,
        updated_date DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) reject(err);
      });

      // Settings table (single row)
      db.run(`CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY DEFAULT 1,
        font_family TEXT DEFAULT 'Arial',
        font_size INTEGER DEFAULT 16,
        theme_color TEXT DEFAULT '#007bff',
        background_color TEXT DEFAULT '#ffffff',
        button_color TEXT DEFAULT '#007bff',
        logo TEXT,
        logo_shape TEXT DEFAULT 'circle',
        logo_position TEXT DEFAULT 'left',
        upi_id TEXT,
        qr_code_image TEXT,
        CHECK (id = 1)
      )`, async (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        // Initialize default settings if not exists
        db.get('SELECT id FROM settings WHERE id = 1', async (err, row) => {
          if (!row) {
            db.run('INSERT INTO settings (id) VALUES (1)');
          }
        });

        // Create default admin user
        const adminPassword = await bcrypt.hash('admin123', 10);
        db.run(`INSERT OR IGNORE INTO users (username, email, password, role) 
                VALUES ('admin', 'admin@restaurant.com', ?, 'admin')`, [adminPassword]);
        
        resolve();
      });
    });
  });
};

const getDb = () => {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
};

module.exports = { init, getDb };

