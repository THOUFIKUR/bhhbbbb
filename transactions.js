const express = require('express');
const { getDb } = require('../database/db');
const { verifyToken, verifyAdmin } = require('./auth');

const router = express.Router();

// Get all transactions (admin only)
router.get('/', verifyToken, verifyAdmin, (req, res) => {
  const db = getDb();
  const { month, year } = req.query;
  
  let query = 'SELECT * FROM transactions';
  let params = [];
  
  if (month && year) {
    query += ' WHERE strftime("%m", timestamp) = ? AND strftime("%Y", timestamp) = ?';
    params.push(String(month).padStart(2, '0'), year);
  }
  
  query += ' ORDER BY timestamp DESC';
  
  db.all(query, params, (err, transactions) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(transactions);
  });
});

// Get monthly sales aggregation (admin only)
router.get('/sales', verifyToken, verifyAdmin, (req, res) => {
  const db = getDb();
  const { month, year } = req.query;
  
  if (!month || !year) {
    return res.status(400).json({ error: 'Month and year are required' });
  }

  const query = `
    SELECT 
      COUNT(*) as total_transactions,
      SUM(total) as total_sales,
      AVG(total) as average_sale
    FROM transactions
    WHERE strftime("%m", timestamp) = ? AND strftime("%Y", timestamp) = ?
  `;
  
  db.get(query, [String(month).padStart(2, '0'), year], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({
      month: parseInt(month),
      year: parseInt(year),
      total_transactions: result.total_transactions || 0,
      total_sales: result.total_sales || 0,
      average_sale: result.average_sale || 0
    });
  });
});

// Create transaction (public - customers can create when printing bill)
router.post('/', (req, res) => {
  try {
    const { items_list, subtotal, total } = req.body;
    
    if (!items_list || subtotal === undefined || total === undefined) {
      return res.status(400).json({ error: 'Items list, subtotal, and total are required' });
    }

    const db = getDb();
    
    db.run(
      'INSERT INTO transactions (items_list, subtotal, total) VALUES (?, ?, ?)',
      [JSON.stringify(items_list), parseFloat(subtotal), parseFloat(total)],
      async function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to create transaction' });
        }

        // Update stock for menu items
        const items = Array.isArray(items_list) ? items_list : JSON.parse(items_list);
        
        for (const item of items) {
          if (item.menuItemId && item.quantity) {
            db.run(
              'UPDATE menu_items SET stock_available = stock_available - ? WHERE id = ?',
              [item.quantity, item.menuItemId],
              (err) => {
                if (err) {
                  console.error(`Failed to update stock for item ${item.menuItemId}:`, err);
                }
              }
            );

            // Add to stock_items log
            db.get('SELECT name FROM menu_items WHERE id = ?', [item.menuItemId], (err, menuItem) => {
              if (!err && menuItem) {
                db.run(
                  'INSERT INTO stock_items (item_name, quantity, unit) VALUES (?, ?, ?)',
                  [menuItem.name, -item.quantity, 'pieces'],
                  (err) => {
                    if (err) console.error('Failed to log stock update:', err);
                  }
                );
              }
            });
          }
        }

        res.status(201).json({ 
          id: this.lastID, 
          message: 'Transaction created and stock updated successfully' 
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// Get single transaction (admin only)
router.get('/:id', verifyToken, verifyAdmin, (req, res) => {
  const db = getDb();
  
  db.get('SELECT * FROM transactions WHERE id = ?', [req.params.id], (err, transaction) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    // Parse items_list if it's a string
    if (typeof transaction.items_list === 'string') {
      transaction.items_list = JSON.parse(transaction.items_list);
    }
    
    res.json(transaction);
  });
});

module.exports = router;

