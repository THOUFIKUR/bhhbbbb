const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../database/db');
const { verifyToken, verifyAdmin } = require('./auth');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/menu');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all menu items (public)
router.get('/', (req, res) => {
  const db = getDb();
  const { category } = req.query;
  
  let query = 'SELECT * FROM menu_items';
  let params = [];
  
  if (category) {
    query += ' WHERE category = ?';
    params.push(category);
  }
  
  query += ' ORDER BY created_date DESC';
  
  db.all(query, params, (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(items);
  });
});

// Get single menu item
router.get('/:id', (req, res) => {
  const db = getDb();
  
  db.get('SELECT * FROM menu_items WHERE id = ?', [req.params.id], (err, item) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(item);
  });
});

// Create menu item (admin only)
router.post('/', verifyToken, verifyAdmin, upload.single('image'), (req, res) => {
  try {
    const { name, price, category, stock_available } = req.body;
    
    if (!name || !price || !category) {
      return res.status(400).json({ error: 'Name, price, and category are required' });
    }

    const imagePath = req.file ? `/uploads/menu/${req.file.filename}` : null;
    const stock = stock_available ? parseInt(stock_available) : 0;

    const db = getDb();
    
    db.run(
      'INSERT INTO menu_items (name, price, category, image, stock_available) VALUES (?, ?, ?, ?, ?)',
      [name, parseFloat(price), category, imagePath, stock],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to create menu item' });
        }
        res.status(201).json({ id: this.lastID, message: 'Menu item created successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update menu item (admin only)
router.put('/:id', verifyToken, verifyAdmin, upload.single('image'), (req, res) => {
  try {
    const { name, price, category, stock_available } = req.body;
    const db = getDb();
    
    // Get existing item to preserve image if new one not provided
    db.get('SELECT * FROM menu_items WHERE id = ?', [req.params.id], (err, existingItem) => {
      if (err || !existingItem) {
        return res.status(404).json({ error: 'Menu item not found' });
      }

      const imagePath = req.file ? `/uploads/menu/${req.file.filename}` : existingItem.image;
      const stock = stock_available !== undefined ? parseInt(stock_available) : existingItem.stock_available;

      db.run(
        'UPDATE menu_items SET name = ?, price = ?, category = ?, image = ?, stock_available = ? WHERE id = ?',
        [name || existingItem.name, price || existingItem.price, category || existingItem.category, imagePath, stock, req.params.id],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update menu item' });
          }
          res.json({ message: 'Menu item updated successfully' });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete menu item (admin only)
router.delete('/:id', verifyToken, verifyAdmin, (req, res) => {
  const db = getDb();
  
  db.get('SELECT * FROM menu_items WHERE id = ?', [req.params.id], (err, item) => {
    if (err || !item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Delete image file if exists
    if (item.image) {
      const imagePath = path.join(__dirname, '..', item.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    db.run('DELETE FROM menu_items WHERE id = ?', [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to delete menu item' });
      }
      res.json({ message: 'Menu item deleted successfully' });
    });
  });
});

module.exports = router;

