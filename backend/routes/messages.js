const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');
const { Expo } = require('expo-server-sdk');

const expo = new Expo();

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

const sendPushNotification = async (pushToken, title, body) => {
  if (!Expo.isExpoPushToken(pushToken)) return;
  try {
    await expo.sendPushNotificationsAsync([{
      to: pushToken,
      sound: 'default',
      title,
      body,
    }]);
  } catch (err) {
    console.error('Push notification error:', err);
  }
};

// Send a message
router.post('/', verifyToken, async (req, res) => {
  const { receiverId, content } = req.body;
  try {
    const newMessage = await pool.query(
      'INSERT INTO messages (sender_id, receiver_id, content) VALUES ($1, $2, $3) RETURNING *',
      [req.userId, receiverId, content]
    );

    // Send push notification to receiver
    const receiver = await pool.query(
      'SELECT push_token, name FROM users WHERE id = $1',
      [receiverId]
    );
    const sender = await pool.query(
      'SELECT name FROM users WHERE id = $1',
      [req.userId]
    );

    if (receiver.rows[0]?.push_token) {
      await sendPushNotification(
        receiver.rows[0].push_token,
        '💬 New Message!',
        `${sender.rows[0].name}: ${content}`
      );
    }

    res.status(201).json(newMessage.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get messages between two users
router.get('/:receiverId', verifyToken, async (req, res) => {
  const { receiverId } = req.params;
  try {
    const messages = await pool.query(
      `SELECT * FROM messages 
       WHERE (sender_id = $1 AND receiver_id = $2) 
       OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [req.userId, receiverId]
    );
    res.json(messages.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;