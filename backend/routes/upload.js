const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const pool = require('../db');
const jwt = require('jsonwebtoken');

console.log('Cloudinary config:', {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY ? 'exists' : 'missing',
  api_secret: process.env.CLOUDINARY_API_SECRET ? 'exists' : 'missing'
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'kamicupid',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    transformation: [{ width: 500, height: 500, crop: 'fill' }]
  }
});

const upload = multer({ storage });

router.post('/', verifyToken, upload.single('photo'), async (req, res) => {
  try {
    console.log('Upload request received');
    console.log('File:', req.file);
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const photoUrl = req.file.path;
    console.log('Photo URL:', photoUrl);
    await pool.query('UPDATE users SET photo = $1 WHERE id = $2', [photoUrl, req.userId]);
    res.json({ photoUrl });
  } catch (err) {
    console.error('Upload error message:', err.message);
    console.error('Upload error stack:', err.stack);
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
});

module.exports = router;