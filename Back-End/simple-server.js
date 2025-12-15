const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/songs', express.static(path.join(__dirname, '../Front-End/public/songs')));

// Simple test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

// Simple songs route
app.get('/api/songs', (req, res) => {
  const songs = [
    {
      id: 1,
      title: "Test Song",
      artist: "Test Artist",
      album: "Test Album",
      duration: "3:45",
      imageUrl: "/songs/images/love_myself.jpeg",
      audioUrl: "/songs/audio/love_myself.mp3"
    }
  ];
  res.json(songs);
});

app.listen(PORT, () => {
  console.log(`Simple server running on port ${PORT}`);
  console.log(`Test endpoint: http://localhost:${PORT}/api/test`);
});