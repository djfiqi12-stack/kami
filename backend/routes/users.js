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

// Calculate distance between two coordinates in km
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Get current user profile - MUST BE BEFORE GET /
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await pool.query(
      'SELECT id, name, age, bio, interests, looking_for, photo, latitude, longitude, location_name FROM users WHERE id = $1',
      [req.userId]
    );
    res.json(user.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get profiles to swipe on
router.get('/', verifyToken, async (req, res) => {
  try {
    const currentUser = await pool.query(
      'SELECT latitude, longitude FROM users WHERE id = $1',
      [req.userId]
    );

    // Get already matched user IDs
    const matchedUsers = await pool.query(
      'SELECT user1_id, user2_id FROM matches WHERE user1_id = $1 OR user2_id = $1',
      [req.userId]
    );
    const matchedIds = matchedUsers.rows.map(m =>
      m.user1_id === req.userId ? m.user2_id : m.user1_id
    );
    matchedIds.push(req.userId); // exclude self

    const users = await pool.query(
      `SELECT id, name, age, gender, bio, interests, looking_for, photo, latitude, longitude, location_name 
       FROM users 
       WHERE id != ALL($1::int[])`,
      [matchedIds]
    );

    let profiles = users.rows;

    if (currentUser.rows[0]?.latitude && currentUser.rows[0]?.longitude) {
      const userLat = parseFloat(currentUser.rows[0].latitude);
      const userLon = parseFloat(currentUser.rows[0].longitude);

      profiles = profiles.map(profile => {
        if (profile.latitude && profile.longitude) {
          const distance = getDistance(
            userLat, userLon,
            parseFloat(profile.latitude),
            parseFloat(profile.longitude)
          );
          return { ...profile, distance: Math.round(distance) };
        }
        return { ...profile, distance: null };
      });

      profiles.sort((a, b) => {
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      });
    }

    res.json(profiles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update profile
router.put('/profile', verifyToken, async (req, res) => {
  const { bio, interests, looking_for, latitude, longitude, location_name } = req.body;
  try {
    const updated = await pool.query(
      'UPDATE users SET bio = $1, interests = $2, looking_for = $3, latitude = $4, longitude = $5, location_name = $6 WHERE id = $7 RETURNING id, name, bio, interests, looking_for, latitude, longitude, location_name',
      [bio, interests, looking_for, latitude, longitude, location_name, req.userId]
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