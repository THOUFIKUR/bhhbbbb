const express = require('express');
const { getDb } = require('../database/db');
const { verifyToken, verifyAdmin } = require('./auth');

const router = express.Router();

// Get all stock items (admin only)
router.get('/', verifyToken, verifyAdmin, (req, res) => {
  const db = getDb();
  
  db.all('SELECT * FROM stock_items ORDER BY updated_date DESC', [], (err, items) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(items);
  });
});

// Create stock item (admin only)
router.post('/', verifyToken, verifyAdmin, (req, res) => {
  try {
    const { item_name, quantity, unit } = req.body;
    
    if (!item_name || quantity === undefined || !unit) {
      return res.status(400).json({ error: 'Item name, quantity, and unit are required' });
    }

    const db = getDb();
    
    db.run(
      'INSERT INTO stock_items (item_name, quantity, unit) VALUES (?, ?, ?)',
      [item_name, parseFloat(quantity), unit],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to create stock item' });
        }
        res.status(201).json({ id: this.lastID, message: 'Stock item created successfully' });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update stock item (admin only)
router.put('/:id', verifyToken, verifyAdmin, (req, res) => {
  try {
    const { item_name, quantity, unit } = req.body;
    const db = getDb();
    
    db.get('SELECT * FROM stock_items WHERE id = ?', [req.params.id], (err, existingItem) => {
      if (err || !existingItem) {
        return res.status(404).json({ error: 'Stock item not found' });
      }

      db.run(
        'UPDATE stock_items SET item_name = ?, quantity = ?, unit = ?, updated_date = CURRENT_TIMESTAMP WHERE id = ?',
        [
          item_name || existingItem.item_name,
          quantity !== undefined ? parseFloat(quantity) : existingItem.quantity,
          unit || existingItem.unit,
          req.params.id
        ],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update stock item' });
          }
          res.json({ message: 'Stock item updated successfully' });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete stock item (admin only)
router.delete('/:id', verifyToken, verifyAdmin, (req, res) => {
  const db = getDb();
  
  db.run('DELETE FROM stock_items WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete stock item' });
    }
    res.json({ message: 'Stock item deleted successfully' });
  });
});

module.exports = router;

