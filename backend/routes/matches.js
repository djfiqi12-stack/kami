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

// Save a match
router.post('/', verifyToken, async (req, res) => {
  const { matchedUserId } = req.body;
  try {
    const existing = await pool.query(
      'SELECT * FROM matches WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)',
      [req.userId, matchedUserId]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Match already exists' });
    }
    const newMatch = await pool.query(
      'INSERT INTO matches (user1_id, user2_id) VALUES ($1, $2) RETURNING *',
      [req.userId, matchedUserId]
    );
    res.status(201).json(newMatch.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all matches for a user
router.get('/', verifyToken, async (req, res) => {
  try {
    const matches = await pool.query(
      `SELECT u.id, u.name, u.age, u.bio FROM users u
       INNER JOIN matches m ON (m.user1_id = u.id OR m.user2_id = u.id)
       WHERE (m.user1_id = $1 OR m.user2_id = $1) AND u.id != $1`,
      [req.userId]
    );
    res.json(matches.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;