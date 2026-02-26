const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');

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

// Get profiles to swipe on
router.get('/', verifyToken, async (req, res) => {
  try {
    const users = await pool.query(
      'SELECT id, name, age, gender, bio, interests, looking_for, photo FROM users WHERE id != $1',
      [req.userId]
    );
    res.json(users.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update profile
router.put('/profile', verifyToken, async (req, res) => {
  const { bio, interests, looking_for } = req.body;
  try {
    const updated = await pool.query(
      'UPDATE users SET bio = $1, interests = $2, looking_for = $3 WHERE id = $4 RETURNING id, name, bio, interests, looking_for',
      [bio, interests, looking_for, req.userId]
    );
    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
// Save push token
router.post('/push-token', verifyToken, async (req, res) => {
  const { pushToken } = req.body;
  try {
    await pool.query(
      'UPDATE users SET push_token = $1 WHERE id = $2',
      [pushToken, req.userId]
    );
    res.json({ message: 'Push token saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;