const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/songs', express.static(path.join(__dirname, '../Front-End/public/songs')));

// Expanded mock database of songs (simulating external platform)
const songs = [
  {
    id: 1,
    title: "Love Myself",
    artist: "BTS",
    album: "BTS Album",
    duration: "3:45",
    imageUrl: "/songs/images/love_myself.jpeg",
    audioUrl: "/songs/audio/love_myself.mp3"
  },
  {
    id: 2,
    title: "Life Goes On",
    artist: "BTS",
    album: "BTS Album",
    duration: "3:20",
    imageUrl: "/songs/images/lifegoeson.jpeg",
    audioUrl: "/songs/audio/lifegoeson.mp3"
  },
  {
    id: 3,
    title: "Bangarada Gombe",
    artist: "Sipayi",
    album: "Sipayi Album",
    duration: "4:15",
    imageUrl: "/songs/images/bangara.jpeg",
    audioUrl: "/songs/audio/bangara.m4a"
  },
  {
    id: 4,
    title: "Sajde",
    artist: "Lost&Found",
    album: "Lost&Found Album",
    duration: "5:30",
    imageUrl: "/songs/images/sajde.jpeg",
    audioUrl: "/songs/audio/sajde.m4a"
  },
  // Additional mock songs to simulate external platform
  {
    id: 5,
    title: "Blinding Lights",
    artist: "The Weeknd",
    album: "After Hours",
    duration: "3:20",
    imageUrl: "/songs/images/love_myself.jpeg",
    audioUrl: "/songs/audio/love_myself.mp3"
  },
  {
    id: 6,
    title: "Save Your Tears",
    artist: "The Weeknd",
    album: "After Hours",
    duration: "3:35",
    imageUrl: "/songs/images/lifegoeson.jpeg",
    audioUrl: "/songs/audio/lifegoeson.mp3"
  },
  {
    id: 7,
    title: "Levitating",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    duration: "3:23",
    imageUrl: "/songs/images/bangara.jpeg",
    audioUrl: "/songs/audio/bangara.m4a"
  },
  {
    id: 8,
    title: "Don't Start Now",
    artist: "Dua Lipa",
    album: "Future Nostalgia",
    duration: "3:03",
    imageUrl: "/songs/images/sajde.jpeg",
    audioUrl: "/songs/audio/sajde.m4a"
  },
  {
    id: 9,
    title: "Watermelon Sugar",
    artist: "Harry Styles",
    album: "Fine Line",
    duration: "2:54",
    imageUrl: "/songs/images/love_myself.jpeg",
    audioUrl: "/songs/audio/love_myself.mp3"
  },
  {
    id: 10,
    title: "Adore You",
    artist: "Harry Styles",
    album: "Fine Line",
    duration: "3:27",
    imageUrl: "/songs/images/lifegoeson.jpeg",
    audioUrl: "/songs/audio/lifegoeson.mp3"
  },
  {
    id: 11,
    title: "Dynamite",
    artist: "BTS",
    album: "Dynamite (Single)",
    duration: "3:19",
    imageUrl: "/songs/images/bangara.jpeg",
    audioUrl: "/songs/audio/bangara.m4a"
  },
  {
    id: 12,
    title: "Butter",
    artist: "BTS",
    album: "Butter (Single)",
    duration: "2:42",
    imageUrl: "/songs/images/sajde.jpeg",
    audioUrl: "/songs/audio/sajde.m4a"
  }
];

// Routes
// Search songs by title or artist
app.get('/api/songs/search', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  
  if (!query) {
    // Return first 10 songs if no query
    return res.json(songs.slice(0, 10));
  }
  
  const filteredSongs = songs.filter(song => 
    song.title.toLowerCase().includes(query) || 
    song.artist.toLowerCase().includes(query) ||
    song.album.toLowerCase().includes(query)
  );
  
  res.json(filteredSongs);
});

// Get all songs
app.get('/api/songs', (req, res) => {
  res.json(songs);
});

// Get song by ID
app.get('/api/songs/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const song = songs.find(song => song.id === id);
  
  if (!song) {
    return res.status(404).json({ message: 'Song not found' });
  }
  
  res.json(song);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API Endpoint: http://localhost:${PORT}/api/songs`);
});