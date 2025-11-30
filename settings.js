const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');
const { getDb } = require('../database/db');
const { verifyToken, verifyAdmin } = require('./auth');

const router = express.Router();

// Configure multer for logo uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/settings');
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
  limits: { fileSize: 5 * 1024 * 1024 },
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

// Get settings (public for frontend styling)
router.get('/', (req, res) => {
  const db = getDb();
  
  db.get('SELECT * FROM settings WHERE id = 1', (err, settings) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!settings) {
      return res.status(404).json({ error: 'Settings not found' });
    }
    res.json(settings);
  });
});

// Update settings (admin only)
router.put('/', verifyToken, verifyAdmin, upload.fields([
  { name: 'logo', maxCount: 1 },
  { name: 'qr_code_image', maxCount: 1 }
]), async (req, res) => {
  try {
    const {
      font_family,
      font_size,
      theme_color,
      background_color,
      button_color,
      logo_shape,
      logo_position,
      upi_id
    } = req.body;

    const db = getDb();
    
    // Get existing settings
    db.get('SELECT * FROM settings WHERE id = 1', async (err, existingSettings) => {
      if (err || !existingSettings) {
        return res.status(404).json({ error: 'Settings not found' });
      }

      // Handle logo upload
      let logoPath = existingSettings.logo;
      if (req.files && req.files.logo) {
        // Delete old logo if exists
        if (logoPath && fs.existsSync(path.join(__dirname, '..', logoPath))) {
          fs.unlinkSync(path.join(__dirname, '..', logoPath));
        }
        logoPath = `/uploads/settings/${req.files.logo[0].filename}`;
      }

      // Generate QR code if UPI ID is provided
      let qrCodePath = existingSettings.qr_code_image;
      if (upi_id) {
        try {
          const qrCodeDir = path.join(__dirname, '../uploads/settings');
          const qrCodeFileName = `qr-${Date.now()}.png`;
          const qrCodeFilePath = path.join(qrCodeDir, qrCodeFileName);
          
          await QRCode.toFile(qrCodeFilePath, upi_id, {
            width: 300,
            margin: 1
          });

          // Delete old QR code if exists
          if (qrCodePath && fs.existsSync(path.join(__dirname, '..', qrCodePath))) {
            fs.unlinkSync(path.join(__dirname, '..', qrCodePath));
          }
          
          qrCodePath = `/uploads/settings/${qrCodeFileName}`;
        } catch (qrError) {
          console.error('QR code generation failed:', qrError);
        }
      }

      // Update settings
      db.run(
        `UPDATE settings SET 
          font_family = ?,
          font_size = ?,
          theme_color = ?,
          background_color = ?,
          button_color = ?,
          logo = ?,
          logo_shape = ?,
          logo_position = ?,
          upi_id = ?,
          qr_code_image = ?
        WHERE id = 1`,
        [
          font_family || existingSettings.font_family,
          font_size ? parseInt(font_size) : existingSettings.font_size,
          theme_color || existingSettings.theme_color,
          background_color || existingSettings.background_color,
          button_color || existingSettings.button_color,
          logoPath,
          logo_shape || existingSettings.logo_shape,
          logo_position || existingSettings.logo_position,
          upi_id || existingSettings.upi_id,
          qrCodePath
        ],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update settings' });
          }
          res.json({ message: 'Settings updated successfully' });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

module.exports = router;

