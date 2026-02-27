const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const pool = require('./db');

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    'https://kamicupid.com',
    'https://www.kamicupid.com',
    'https://kami-murex.vercel.app',
    'http://localhost:3000'
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded photos as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/upload', require('./routes/upload'));

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Kami Cupid API 💘' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Kami Cupid server running on port ${PORT}`);
});