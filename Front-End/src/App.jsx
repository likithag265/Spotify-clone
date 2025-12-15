import './App.css';
import { PiSpotifyLogoFill, PiBrowsersDuotone } from 'react-icons/pi';
import { GoHome } from 'react-icons/go';
import { MdOutlineSearch } from 'react-icons/md';
import { HiOutlineDownload } from 'react-icons/hi';
import { AiFillPauseCircle } from 'react-icons/ai';
import { FaPlayCircle } from 'react-icons/fa';
import { BiDownload } from 'react-icons/bi';
import { useRef, useState, useEffect } from 'react';

function App() {
  const inputRef = useRef();
  const [isFocused, setIsFocused] = useState(false);
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null);
  const [view, setView] = useState('home'); // 'home', 'search', 'playlist', 'downloads'
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initializedSongs, setInitializedSongs] = useState([]); // Store songs with fetched images
  const [playlists, setPlaylists] = useState([]); // Make playlists stateful
  const [showMobileMenu, setShowMobileMenu] = useState(false); // For mobile menu toggle
  const [showSignupModal, setShowSignupModal] = useState(false); // For signup modal
  const [showLoginModal, setShowLoginModal] = useState(false); // For login modal
  const [signupData, setSignupData] = useState({ email: '', password: '', confirmPassword: '' }); // Signup form data
  const [loginData, setLoginData] = useState({ email: '', password: '' }); // Login form data
  const [downloadedSongs, setDownloadedSongs] = useState([]); // Store downloaded songs
  const audioRefs = useRef({});

  // Generate dynamic placeholder image URL based on song title
  const generatePlaceholderImage = (title, size = 300) => {
    // Create a hash from the title to generate consistent colors
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = title.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Generate vibrant color based on hash
    const hue = Math.abs(hash) % 360;
    const color = `hsl(${hue}, 70%, 60%)`;
    
    // Use placehold.co or similar service for dynamic images
    return `https://placehold.co/${size}x${size}/${color.replace('#', '')}/white?text=${encodeURIComponent(title.substring(0, 3))}`;
  };

  // Fetch album artwork from iTunes API
  const fetchAlbumArtwork = async (songTitle, artist) => {
    try {
      const response = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(songTitle + ' ' + artist)}&entity=song&limit=1`
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          return data.results[0].artworkUrl100.replace('100x100bb.jpg', '400x400bb.jpg');
        }
      }
    } catch (error) {
      console.error('Error fetching album artwork:', error);
    }
    
    // Return placeholder if API fails
    return generatePlaceholderImage(songTitle);
  };

  // Mock database of songs
  const baseSongs = [
    {
      id: 1,
      title: "Love Myself",
      artist: "BTS",
      album: "BTS Album",
      duration: "3:45",
      audioUrl: "/songs/audio/love_myself.mp3"
    },
    {
      id: 2,
      title: "Life Goes On",
      artist: "BTS",
      album: "BTS Album",
      duration: "3:20",
      audioUrl: "/songs/audio/lifegoeson.mp3"
    },
    {
      id: 3,
      title: "Bangarada Gombe",
      artist: "Sipayi",
      album: "Sipayi Album",
      duration: "4:15",
      audioUrl: "/songs/audio/bangara.m4a"
    },
    {
      id: 4,
      title: "Sajde",
      artist: "Lost&Found",
      album: "Lost&Found Album",
      duration: "5:30",
      audioUrl: "/songs/audio/sajde.m4a"
    },
    // Additional mock songs to simulate external platform
    {
      id: 5,
      title: "Blinding Lights",
      artist: "The Weeknd",
      album: "After Hours",
      duration: "3:20",
      audioUrl: "/songs/audio/love_myself.mp3"
    },
    {
      id: 6,
      title: "Save Your Tears",
      artist: "The Weeknd",
      album: "After Hours",
      duration: "3:35",
      audioUrl: "/songs/audio/lifegoeson.mp3"
    },
    {
      id: 7,
      title: "Levitating",
      artist: "Dua Lipa",
      album: "Future Nostalgia",
      duration: "3:23",
      audioUrl: "/songs/audio/bangara.m4a"
    },
    {
      id: 8,
      title: "Don't Start Now",
      artist: "Dua Lipa",
      album: "Future Nostalgia",
      duration: "3:03",
      audioUrl: "/songs/audio/sajde.m4a"
    },
    {
      id: 9,
      title: "Watermelon Sugar",
      artist: "Harry Styles",
      album: "Fine Line",
      duration: "2:54",
      audioUrl: "/songs/audio/bangara.m4a"
    },
    {
      id: 10,
      title: "Adore You",
      artist: "Harry Styles",
      album: "Fine Line",
      duration: "3:27",
      audioUrl: "/songs/audio/love_myself.mp3"
    },
    {
      id: 11,
      title: "Dynamite",
      artist: "BTS",
      album: "Dynamite (Single)",
      duration: "3:19",
      audioUrl: "/songs/audio/lifegoeson.mp3"
    },
    {
      id: 12,
      title: "Butter",
      artist: "BTS",
      album: "Butter (Single)",
      duration: "2:42",
      audioUrl: "/songs/audio/sajde.m4a"
    }
  ];

  // Populate songs with album artwork
  const populateSongImages = async (songsList) => {
    const songsWithImages = [];
    
    for (const song of songsList) {
      const imageUrl = await fetchAlbumArtwork(song.title, song.artist);
      songsWithImages.push({
        ...song,
        imageUrl
      });
    }
    
    return songsWithImages;
  };

  // Initialize songs with album artwork
  useEffect(() => {
    const initializeSongs = async () => {
      const songsWithImages = await populateSongImages(baseSongs);
      setInitializedSongs(songsWithImages);
    };
    
    initializeSongs();
  }, []);

  // Initialize playlists
  useEffect(() => {
    if (initializedSongs.length > 0) {
      const initialPlaylists = [
        { 
          id: 1, 
          name: "Discover Weekly", 
          imageUrl: generatePlaceholderImage("DW", 400),
          songs: initializedSongs.slice(0, 4)
        },
        { 
          id: 2, 
          name: "Release Radar", 
          imageUrl: generatePlaceholderImage("RR", 400),
          songs: [...initializedSongs.slice(4, 8)]
        },
        { 
          id: 3, 
          name: "Daily Mix 1", 
          imageUrl: generatePlaceholderImage("DM1", 400),
          songs: initializedSongs.slice(0, 3)
        },
        { 
          id: 4, 
          name: "Chill Vibes", 
          imageUrl: generatePlaceholderImage("CV", 400),
          songs: initializedSongs.slice(1, 6)
        },
        { 
          id: 5, 
          name: "Workout Hits", 
          imageUrl: generatePlaceholderImage("WH", 400),
          songs: [...initializedSongs].sort((a, b) => a.title.localeCompare(b.title)).slice(0, 5)
        },
        { 
          id: 6, 
          name: "Indie Mix", 
          imageUrl: generatePlaceholderImage("IM", 400),
          songs: initializedSongs.slice(2, 7)
        }
      ];
      setPlaylists(initialPlaylists);
    }
  }, [initializedSongs]);

  // Simulate API call to fetch songs (mocking external platform)
  const fetchSongs = async (query = '') => {
    if (query.trim() === '') {
      setSongs([]);
      return;
    }
    
    setLoading(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      // Filter songs based on query (simulating external API search)
      const filteredSongs = baseSongs.filter(song => 
        song.title.toLowerCase().includes(query.toLowerCase()) || 
        song.artist.toLowerCase().includes(query.toLowerCase()) ||
        song.album.toLowerCase().includes(query.toLowerCase())
      );
      
      // Generate dynamic images for search results
      const songsWithImages = await populateSongImages(filteredSongs);
      
      setSongs(songsWithImages);
    } catch (error) {
      console.error('Error fetching songs:', error);
      setSongs([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search to avoid too many API calls
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim() !== '') {
        setView('search');
        fetchSongs(searchQuery);
      } else {
        setView('home');
        setSongs([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Handle search input
  const handleSearchInput = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
  };

  // View playlist
  const viewPlaylist = (playlist) => {
    setSelectedPlaylist(playlist);
    setView('playlist');
  };

  // Go back to home
  const goHome = () => {
    setView('home');
    setSearchQuery('');
    setSongs([]);
  };

  // Play song
  const playSong = (song) => {
    // Pause currently playing song
    if (currentlyPlaying && audioRefs.current[currentlyPlaying.id]) {
      audioRefs.current[currentlyPlaying.id].pause();
    }

    // Play selected song
    if (audioRefs.current[song.id]) {
      audioRefs.current[song.id].src = song.audioUrl;
      audioRefs.current[song.id].play()
        .then(() => {
          setCurrentlyPlaying(song);
        })
        .catch((error) => {
          console.error('Error playing song:', error);
        });
    }
  };

  // Pause song
  const pauseSong = (song) => {
    if (audioRefs.current[song.id]) {
      audioRefs.current[song.id].pause();
      setCurrentlyPlaying(null);
    }
  };

  // Download song
  const downloadSong = (song) => {
    // Check if song is already downloaded
    const isAlreadyDownloaded = downloadedSongs.some(downloadedSong => downloadedSong.id === song.id);
    
    if (!isAlreadyDownloaded) {
      // Add to downloaded songs
      setDownloadedSongs(prev => [...prev, song]);
      alert(`"${song.title}" has been downloaded!`);
    } else {
      alert(`"${song.title}" is already downloaded!`);
    }
  };

  // View downloads
  const viewDownloads = () => {
    setView('downloads');
    setShowMobileMenu(false); // Close mobile menu if open
  };

  // Handle signup form input changes
  const handleSignupInputChange = (e) => {
    const { name, value } = e.target;
    setSignupData(prev => ({ ...prev, [name]: value }));
  };

  // Handle login form input changes
  const handleLoginInputChange = (e) => {
    const { name, value } = e.target;
    setLoginData(prev => ({ ...prev, [name]: value }));
  };

  // Handle signup form submission
  const handleSignupSubmit = (e) => {
    e.preventDefault();
    // Simple validation
    if (signupData.password !== signupData.confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    
    // In a real app, you would send this data to a server
    console.log('Signup data:', signupData);
    alert(`Account created successfully for ${signupData.email}!`);
    setShowSignupModal(false);
    setSignupData({ email: '', password: '', confirmPassword: '' });
  };

  // Handle login form submission
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    // In a real app, you would authenticate with a server
    console.log('Login data:', loginData);
    alert(`Logged in successfully as ${loginData.email}!`);
    setShowLoginModal(false);
    setLoginData({ email: '', password: '' });
  };

  // Button handlers
  const handlePremiumClick = () => {
    setView('premium');
    setShowMobileMenu(false); // Close mobile menu if open
  };

  const handleSupportClick = () => {
    setView('support');
    setShowMobileMenu(false); // Close mobile menu if open
  };

  const handleDownloadClick = () => {
    viewDownloads();
  };

  const handleInstallAppClick = () => {
    // Redirect to Spotify's official download page
    window.open('https://www.spotify.com/download/', '_blank');
  };

  const handleSignUpClick = () => {
    setShowSignupModal(true);
    setShowMobileMenu(false); // Close mobile menu if open
  };

  const handleLoginClick = () => {
    setShowLoginModal(true);
    setShowMobileMenu(false); // Close mobile menu if open
  };

  return (
    <div className="text-gray-200 bg-black min-h-screen">
      {/* Navigation Bar */}
      <div className="flex py-4 p-3 items-center flex-wrap">
        <div 
          className="text-white text-3xl bg-white/20 rounded-full p-3 m-2 cursor-pointer"
          onClick={goHome}
        >
          <PiSpotifyLogoFill />
        </div>
        <div 
          className="text-white text-3xl bg-white/20 rounded-full p-3 m-2 cursor-pointer"
          onClick={goHome}
        >
          <GoHome />
        </div>

        {/* Search Bar - Hidden on mobile, shown on larger screens */}
        <div
          className="hidden md:flex h-18 justify-center items-center flex-grow"
          onClick={() => inputRef.current && inputRef.current.focus()}
        >
          <div
            className={`flex items-center text-white text-2xl bg-white/20 rounded-full p-3 m-3 h-14 w-80 ${
              isFocused ? "outline-2" : ""
            }`}
          >
            <MdOutlineSearch />
            <input
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              ref={inputRef}
              type="text"
              placeholder="What do you want to play?"
              className="text-sm h-7 w-50 outline-none bg-transparent ml-2"
              value={searchQuery}
              onChange={handleSearchInput}
            />
            <div className="flex p-3 ml-auto">
              <div className="flex ml-auto">
                | <div className="p-2"><PiBrowsersDuotone /></div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu button */}
        <div 
          className="md:hidden text-white text-3xl bg-white/20 rounded-full p-3 m-2 cursor-pointer"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
        >
          ☰
        </div>

        {/* Right-side Menu - Desktop */}
        <div className="hidden md:flex text-white ml-auto font-bold text-xl p-3">
          <div className="m-2 hover:scale-110 cursor-pointer" onClick={handlePremiumClick}>Premium</div>
          <div className="m-2 hover:scale-110 cursor-pointer" onClick={handleSupportClick}>Support</div>
          <div className="m-2 hover:scale-110 cursor-pointer" onClick={handleDownloadClick}>Download</div>
          <div className="m-2 hover:scale-110">|</div>
          <div className="flex m-2 hover:scale-110 cursor-pointer" onClick={handleInstallAppClick}>
            <div className="m-1 text-2xl"><HiOutlineDownload /></div>
            Install App
          </div>
          <div className="m-2 hover:scale-110 cursor-pointer" onClick={handleSignUpClick}>Sign Up</div>
          <div className="m-1 hover:scale-110 bg-white text-black rounded-full p-2 cursor-pointer" onClick={handleLoginClick}>Login</div>
        </div>

        {/* Mobile Menu - Shown when toggled */}
        {showMobileMenu && (
          <div className="md:hidden absolute top-20 right-4 bg-gray-800 rounded-lg shadow-lg p-4 w-64 z-10">
            <div className="flex flex-col space-y-3">
              <div className="hover:bg-gray-700 p-2 rounded cursor-pointer" onClick={handlePremiumClick}>Premium</div>
              <div className="hover:bg-gray-700 p-2 rounded cursor-pointer" onClick={handleSupportClick}>Support</div>
              <div className="hover:bg-gray-700 p-2 rounded cursor-pointer" onClick={handleDownloadClick}>Download</div>
              <div className="hover:bg-gray-700 p-2 rounded cursor-pointer flex items-center" onClick={handleInstallAppClick}>
                <HiOutlineDownload className="mr-2" /> Install App
              </div>
              <div className="hover:bg-gray-700 p-2 rounded cursor-pointer" onClick={handleSignUpClick}>Sign Up</div>
              <div className="hover:bg-gray-700 p-2 rounded cursor-pointer bg-white text-black" onClick={handleLoginClick}>Login</div>
            </div>
          </div>
        )}
      </div>

      {/* Signup Modal */}
      {showSignupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-8 w-96">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Sign up for Spotify</h2>
              <button 
                className="text-gray-400 hover:text-white text-2xl"
                onClick={() => setShowSignupModal(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSignupSubmit}>
              <div className="mb-4">
                <label className="block text-gray-300 mb-2" htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={signupData.email}
                  onChange={handleSignupInputChange}
                  className="w-full p-3 bg-gray-700 rounded text-white"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-300 mb-2" htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={signupData.password}
                  onChange={handleSignupInputChange}
                  className="w-full p-3 bg-gray-700 rounded text-white"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-300 mb-2" htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={signupData.confirmPassword}
                  onChange={handleSignupInputChange}
                  className="w-full p-3 bg-gray-700 rounded text-white"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-full"
              >
                Sign Up
              </button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <button 
                  className="text-green-500 hover:text-green-400"
                  onClick={() => {
                    setShowSignupModal(false);
                    setShowLoginModal(true);
                  }}
                >
                  Log in
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-8 w-96">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Log in to Spotify</h2>
              <button 
                className="text-gray-400 hover:text-white text-2xl"
                onClick={() => setShowLoginModal(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleLoginSubmit}>
              <div className="mb-4">
                <label className="block text-gray-300 mb-2" htmlFor="loginEmail">Email</label>
                <input
                  type="email"
                  id="loginEmail"
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginInputChange}
                  className="w-full p-3 bg-gray-700 rounded text-white"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-300 mb-2" htmlFor="loginPassword">Password</label>
                <input
                  type="password"
                  id="loginPassword"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginInputChange}
                  className="w-full p-3 bg-gray-700 rounded text-white"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-full"
              >
                Log In
              </button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-gray-400">
                Don't have an account?{' '}
                <button 
                  className="text-green-500 hover:text-green-400"
                  onClick={() => {
                    setShowLoginModal(false);
                    setShowSignupModal(true);
                  }}
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="p-6">
        {/* Home View */}
        {view === 'home' && initializedSongs.length > 0 && (
          <>
            {/* Recently Played Section */}
            <h1 className="text-3xl font-bold mb-6">Recently Played</h1>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
              {initializedSongs.slice(0, 5).map((song) => (
                <div key={song.id} className="bg-white/20 p-4 rounded-lg text-white relative hover:bg-white/30 transition">
                  <audio ref={(el) => (audioRefs.current[song.id] = el)}></audio>
                  <img
                    className="h-48 w-48 object-cover rounded-2xl mb-4"
                    src={song.imageUrl}
                    alt={song.title}
                    onError={(e) => {
                      // Fallback to a simple colored placeholder if API fails
                      e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%23${Math.floor(Math.random()*16777215).toString(16)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='40' fill='white'%3E${song.title.substring(0, 3)}%3C/text%3E%3C/svg%3E`;
                    }}
                  />
                  <div className="text-xl font-bold truncate">{song.title}</div>
                  <div className="font-thin text-gray-300">{song.artist}</div>
                  <div
                    onClick={() => currentlyPlaying?.id === song.id ? pauseSong(song) : playSong(song)}
                    className="absolute bottom-4 right-4 text-white text-4xl bg-green-500 hover:scale-110 transition-transform w-10 h-10 flex items-center justify-center rounded-full cursor-pointer"
                  >
                    {currentlyPlaying?.id === song.id ? <AiFillPauseCircle /> : <FaPlayCircle />}
                  </div>
                  <div
                    onClick={() => downloadSong(song)}
                    className="absolute top-4 right-4 text-white text-xl bg-gray-700 hover:bg-gray-600 transition-transform w-8 h-8 flex items-center justify-center rounded-full cursor-pointer"
                    title="Download"
                  >
                    <BiDownload />
                  </div>
                </div>
              ))}
            </div>

            {/* Your Playlists Section */}
            <h1 className="text-3xl font-bold mb-6">Your Playlists</h1>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
              {playlists.map((playlist) => (
                <div 
                  key={playlist.id} 
                  className="bg-white/20 p-4 rounded-lg text-white hover:bg-white/30 transition cursor-pointer"
                  onClick={() => viewPlaylist(playlist)}
                >
                  <img
                    className="h-40 w-40 object-cover rounded-2xl mb-4"
                    src={playlist.imageUrl}
                    alt={playlist.name}
                    onError={(e) => {
                      // Fallback to a simple colored placeholder if placehold.co is blocked
                      e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23${Math.floor(Math.random()*16777215).toString(16)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='60' fill='white'%3E${playlist.name.substring(0, 2)}%3C/text%3E%3C/svg%3E`;
                    }}
                  />
                  <div className="text-lg font-bold truncate">{playlist.name}</div>
                  <div className="font-thin text-gray-300">Playlist</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Search View */}
        {view === 'search' && (
          <>
            <h1 className="text-3xl font-bold mb-6">Search Results for "{searchQuery}"</h1>
            {loading ? (
              <div className="text-gray-400">Searching...</div>
            ) : songs.length > 0 ? (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {songs.map((song) => (
                  <div key={song.id} className="bg-white/20 p-4 rounded-lg text-white relative hover:bg-white/30 transition">
                    <audio ref={(el) => (audioRefs.current[song.id] = el)}></audio>
                    <img
                      className="h-48 w-48 object-cover rounded-2xl mb-4"
                      src={song.imageUrl}
                      alt={song.title}
                      onError={(e) => {
                        // Fallback to a simple colored placeholder if API fails
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%23${Math.floor(Math.random()*16777215).toString(16)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='40' fill='white'%3E${song.title.substring(0, 3)}%3C/text%3E%3C/svg%3E`;
                      }}
                    />
                    <div className="text-xl font-bold truncate">{song.title}</div>
                    <div className="font-thin text-gray-300">{song.artist}</div>
                    <div
                      onClick={() => currentlyPlaying?.id === song.id ? pauseSong(song) : playSong(song)}
                      className="absolute bottom-4 right-4 text-white text-4xl bg-green-500 hover:scale-110 transition-transform w-10 h-10 flex items-center justify-center rounded-full cursor-pointer"
                    >
                      {currentlyPlaying?.id === song.id ? <AiFillPauseCircle /> : <FaPlayCircle />}
                    </div>
                    <div
                      onClick={() => downloadSong(song)}
                      className="absolute top-4 right-4 text-white text-xl bg-gray-700 hover:bg-gray-600 transition-transform w-8 h-8 flex items-center justify-center rounded-full cursor-pointer"
                      title="Download"
                    >
                      <BiDownload />
                    </div>
                  </div>
                ))}
              </div>
            ) : searchQuery.trim() !== '' ? (
              <div className="text-gray-400">No songs found. Try a different search term.</div>
            ) : (
              <div className="text-gray-400">Enter a search term to find songs.</div>
            )}
          </>
        )}

        {/* Playlist View */}
        {view === 'playlist' && selectedPlaylist && (
          <div>
            <div className="flex items-center mb-8">
              <button 
                onClick={goHome}
                className="text-white text-2xl mr-4 cursor-pointer"
              >
                ←
              </button>
              <img
                className="h-48 w-48 object-cover rounded-2xl"
                src={selectedPlaylist.imageUrl}
                alt={selectedPlaylist.name}
                onError={(e) => {
                  // Fallback to a simple colored placeholder if placehold.co is blocked
                  e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23${Math.floor(Math.random()*16777215).toString(16)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='60' fill='white'%3E${selectedPlaylist.name.substring(0, 2)}%3C/text%3E%3C/svg%3E`;
                }}
              />
              <div className="ml-6">
                <div className="text-gray-400 uppercase text-sm">Playlist</div>
                <h1 className="text-5xl font-bold mt-2">{selectedPlaylist.name}</h1>
                <div className="text-gray-400 mt-2">{selectedPlaylist.songs.length} songs</div>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-4">
              <div className="grid grid-cols-12 gap-4 p-4 text-gray-400 border-b border-gray-700">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Title</div>
                <div className="col-span-4">Album</div>
                <div className="col-span-2">Duration</div>
              </div>
              
              {selectedPlaylist.songs.map((song, index) => (
                <div 
                  key={song.id} 
                  className="grid grid-cols-12 gap-4 p-4 text-white hover:bg-white/10 rounded cursor-pointer items-center"
                  onClick={() => currentlyPlaying?.id === song.id ? pauseSong(song) : playSong(song)}
                >
                  <div className="col-span-1">
                    {currentlyPlaying?.id === song.id ? (
                      <AiFillPauseCircle className="text-green-500 text-xl" />
                    ) : (
                      <span className="text-gray-400">{index + 1}</span>
                    )}
                  </div>
                  <div className="col-span-5 flex items-center">
                    <img
                      className="h-10 w-10 object-cover rounded mr-4"
                      src={song.imageUrl}
                      alt={song.title}
                      onError={(e) => {
                        // Fallback to a simple colored placeholder if API fails
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23${Math.floor(Math.random()*16777215).toString(16)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='20' fill='white'%3E${song.title.substring(0, 2)}%3C/text%3E%3C/svg%3E`;
                      }}
                    />
                    <div>
                      <div className="font-medium">{song.title}</div>
                      <div className="text-gray-400 text-sm">{song.artist}</div>
                    </div>
                  </div>
                  <div className="col-span-4 text-gray-400">{song.album}</div>
                  <div className="col-span-2 text-gray-400">{song.duration}</div>
                  <div className="col-span-1 flex justify-end">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadSong(song);
                      }}
                      className="text-white text-xl bg-gray-700 hover:bg-gray-600 transition-transform w-8 h-8 flex items-center justify-center rounded-full cursor-pointer"
                      title="Download"
                    >
                      <BiDownload />
                    </div>
                  </div>
                  <audio ref={(el) => (audioRefs.current[song.id] = el)}></audio>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Downloads View */}
        {view === 'downloads' && (
          <div>
            <div className="flex items-center mb-8">
              <button 
                onClick={goHome}
                className="text-white text-2xl mr-4 cursor-pointer"
              >
                ←
              </button>
              <div>
                <div className="text-gray-400 uppercase text-sm">Your Library</div>
                <h1 className="text-5xl font-bold mt-2">Downloaded Songs</h1>
                <div className="text-gray-400 mt-2">{downloadedSongs.length} songs</div>
              </div>
            </div>
            
            {downloadedSongs.length > 0 ? (
              <div className="bg-white/10 rounded-lg p-4">
                <div className="grid grid-cols-12 gap-4 p-4 text-gray-400 border-b border-gray-700">
                  <div className="col-span-1">#</div>
                  <div className="col-span-5">Title</div>
                  <div className="col-span-4">Album</div>
                  <div className="col-span-2">Duration</div>
                </div>
                
                {downloadedSongs.map((song, index) => (
                  <div 
                    key={song.id} 
                    className="grid grid-cols-12 gap-4 p-4 text-white hover:bg-white/10 rounded cursor-pointer items-center"
                    onClick={() => currentlyPlaying?.id === song.id ? pauseSong(song) : playSong(song)}
                  >
                    <div className="col-span-1">
                      {currentlyPlaying?.id === song.id ? (
                        <AiFillPauseCircle className="text-green-500 text-xl" />
                      ) : (
                        <span className="text-gray-400">{index + 1}</span>
                      )}
                    </div>
                    <div className="col-span-5 flex items-center">
                      <img
                        className="h-10 w-10 object-cover rounded mr-4"
                        src={song.imageUrl}
                        alt={song.title}
                        onError={(e) => {
                          // Fallback to a simple colored placeholder if API fails
                          e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23${Math.floor(Math.random()*16777215).toString(16)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='20' fill='white'%3E${song.title.substring(0, 2)}%3C/text%3E%3C/svg%3E`;
                        }}
                      />
                      <div>
                        <div className="font-medium">{song.title}</div>
                        <div className="text-gray-400 text-sm">{song.artist}</div>
                      </div>
                    </div>
                    <div className="col-span-4 text-gray-400">{song.album}</div>
                    <div className="col-span-2 text-gray-400">{song.duration}</div>
                    <audio ref={(el) => (audioRefs.current[song.id] = el)}></audio>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-400 text-center py-10">
                <div className="text-5xl mb-4">↓</div>
                <h2 className="text-2xl font-bold mb-2">No downloads yet</h2>
                <p className="mb-4">Download songs from search results or playlists to see them here</p>
                <button 
                  onClick={goHome}
                  className="bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-gray-200"
                >
                  Browse Music
                </button>
              </div>
            )}
          </div>
        )}

        {/* Premium View */}
        {view === 'premium' && (
          <div className="max-w-6xl mx-auto p-6">
            <div className="flex items-center mb-8">
              <button 
                onClick={goHome}
                className="text-white text-2xl mr-4 cursor-pointer"
              >
                ←
              </button>
              <div>
                <div className="text-gray-400 uppercase text-sm">Upgrade</div>
                <h1 className="text-5xl font-bold mt-2">Pick your Premium</h1>
                <p className="text-gray-400 mt-2">Listen without limits on any device.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              {/* Individual Plan */}
              <div className="bg-white/10 rounded-lg p-6 hover:bg-white/20 transition">
                <h3 className="text-2xl font-bold mb-4">Individual</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">$10.99</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <p className="text-gray-400 mb-6">1 account</p>
                <ul className="space-y-2 mb-8">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Ad-free music listening</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Download to listen offline</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Play any song, anytime</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>High audio quality</span>
                  </li>
                </ul>
                <button className="w-full bg-white text-black py-3 rounded-full font-bold hover:bg-gray-200 transition">
                  GET STARTED
                </button>
              </div>
              
              {/* Duo Plan */}
              <div className="bg-white/10 rounded-lg p-6 hover:bg-white/20 transition border-2 border-white">
                <div className="bg-green-500 text-black text-xs font-bold px-2 py-1 rounded inline-block mb-4">
                  BEST VALUE
                </div>
                <h3 className="text-2xl font-bold mb-4">Duo</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">$14.99</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <p className="text-gray-400 mb-6">2 accounts</p>
                <ul className="space-y-2 mb-8">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>2 Premium accounts</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Ad-free music listening</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Download to listen offline</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Play any song, anytime</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>High audio quality</span>
                  </li>
                </ul>
                <button className="w-full bg-white text-black py-3 rounded-full font-bold hover:bg-gray-200 transition">
                  GET STARTED
                </button>
              </div>
              
              {/* Family Plan */}
              <div className="bg-white/10 rounded-lg p-6 hover:bg-white/20 transition">
                <h3 className="text-2xl font-bold mb-4">Family</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">$16.99</span>
                  <span className="text-gray-400">/month</span>
                </div>
                <p className="text-gray-400 mb-6">Up to 6 accounts</p>
                <ul className="space-y-2 mb-8">
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Up to 6 Premium accounts</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Block explicit music</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Ad-free music listening</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Download to listen offline</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>Play any song, anytime</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>High audio quality</span>
                  </li>
                </ul>
                <button className="w-full bg-white text-black py-3 rounded-full font-bold hover:bg-gray-200 transition">
                  GET STARTED
                </button>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold mb-6">Why go Premium?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start">
                  <div className="text-green-500 text-2xl mr-4">✓</div>
                  <div>
                    <h3 className="font-bold mb-2">Ad-free music listening</h3>
                    <p className="text-gray-400">Enjoy uninterrupted music without ads.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="text-green-500 text-2xl mr-4">✓</div>
                  <div>
                    <h3 className="font-bold mb-2">Download to listen offline</h3>
                    <p className="text-gray-400">Save your favorite songs and listen anywhere.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="text-green-500 text-2xl mr-4">✓</div>
                  <div>
                    <h3 className="font-bold mb-2">Play any song, anytime</h3>
                    <p className="text-gray-400">Even on mobile, without needing WiFi or data.</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="text-green-500 text-2xl mr-4">✓</div>
                  <div>
                    <h3 className="font-bold mb-2">High quality audio</h3>
                    <p className="text-gray-400">Experience music the way artists intended.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Support View */}
        {view === 'support' && (
          <div className="max-w-4xl mx-auto p-6">
            <div className="flex items-center mb-8">
              <button 
                onClick={goHome}
                className="text-white text-2xl mr-4 cursor-pointer"
              >
                ←
              </button>
              <div>
                <div className="text-gray-400 uppercase text-sm">Help Center</div>
                <h1 className="text-5xl font-bold mt-2">Customer Service</h1>
                <p className="text-gray-400 mt-2">How can we help you today?</p>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Search Help */}
                <div className="md:col-span-2">
                  <h2 className="text-2xl font-bold mb-4">Find Help</h2>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search help articles..."
                      className="w-full p-4 bg-black rounded-lg text-white pl-12"
                    />
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                      🔍
                    </div>
                  </div>
                </div>
                
                {/* Common Issues */}
                <div>
                  <h3 className="text-xl font-bold mb-4">Account & Payment</h3>
                  <ul className="space-y-3">
                    <li className="hover:text-green-500 cursor-pointer">Billing & subscriptions</li>
                    <li className="hover:text-green-500 cursor-pointer">Password reset</li>
                    <li className="hover:text-green-500 cursor-pointer">Account recovery</li>
                    <li className="hover:text-green-500 cursor-pointer">Family plan management</li>
                    <li className="hover:text-green-500 cursor-pointer">Student discount</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold mb-4">Technical Support</h3>
                  <ul className="space-y-3">
                    <li className="hover:text-green-500 cursor-pointer">App won't open</li>
                    <li className="hover:text-green-500 cursor-pointer">Playback issues</li>
                    <li className="hover:text-green-500 cursor-pointer">Offline downloads</li>
                    <li className="hover:text-green-500 cursor-pointer">Device connection</li>
                    <li className="hover:text-green-500 cursor-pointer">Sound quality</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold mb-4">Using Spotify</h3>
                  <ul className="space-y-3">
                    <li className="hover:text-green-500 cursor-pointer">Create playlists</li>
                    <li className="hover:text-green-500 cursor-pointer">Share music</li>
                    <li className="hover:text-green-500 cursor-pointer">Discover new music</li>
                    <li className="hover:text-green-500 cursor-pointer">Lyrics</li>
                    <li className="hover:text-green-500 cursor-pointer">Social features</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold mb-4">Premium</h3>
                  <ul className="space-y-3">
                    <li className="hover:text-green-500 cursor-pointer">Upgrade to Premium</li>
                    <li className="hover:text-green-500 cursor-pointer">Cancel subscription</li>
                    <li className="hover:text-green-500 cursor-pointer">Free trial</li>
                    <li className="hover:text-green-500 cursor-pointer">Duo & Family plans</li>
                    <li className="hover:text-green-500 cursor-pointer">Student plan</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Contact Options */}
              <div className="bg-white/10 rounded-lg p-6">
                <div className="text-green-500 text-3xl mb-4">💬</div>
                <h3 className="text-xl font-bold mb-2">Live Chat</h3>
                <p className="text-gray-400 mb-4">Chat with our support team right now</p>
                <button className="bg-white text-black py-2 px-4 rounded-full font-bold hover:bg-gray-200 transition">
                  Start Chat
                </button>
              </div>
              
              <div className="bg-white/10 rounded-lg p-6">
                <div className="text-green-500 text-3xl mb-4">📧</div>
                <h3 className="text-xl font-bold mb-2">Email Us</h3>
                <p className="text-gray-400 mb-4">Send us an email and we'll respond ASAP</p>
                <button className="bg-white text-black py-2 px-4 rounded-full font-bold hover:bg-gray-200 transition">
                  Send Email
                </button>
              </div>
              
              <div className="bg-white/10 rounded-lg p-6">
                <div className="text-green-500 text-3xl mb-4">📱</div>
                <h3 className="text-xl font-bold mb-2">Community</h3>
                <p className="text-gray-400 mb-4">Join our community forums for help</p>
                <button className="bg-white text-black py-2 px-4 rounded-full font-bold hover:bg-gray-200 transition">
                  Visit Forums
                </button>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
              <div className="space-y-4">
                <div className="border-b border-gray-700 pb-4">
                  <h3 className="font-bold text-lg">How do I cancel my Premium subscription?</h3>
                  <p className="text-gray-400 mt-2">You can cancel your Premium subscription at any time in your account settings. Your subscription will remain active until the end of your current billing period.</p>
                </div>
                <div className="border-b border-gray-700 pb-4">
                  <h3 className="font-bold text-lg">Can I download songs to listen offline?</h3>
                  <p className="text-gray-400 mt-2">Yes, Premium subscribers can download songs, albums, and playlists to listen offline. Look for the download icon next to any song or playlist.</p>
                </div>
                <div className="border-b border-gray-700 pb-4">
                  <h3 className="font-bold text-lg">How do I reset my password?</h3>
                  <p className="text-gray-400 mt-2">Visit the password reset page and enter your email address. We'll send you instructions to reset your password.</p>
                </div>
                <div>
                  <h3 className="font-bold text-lg">Why won't a song play?</h3>
                  <p className="text-gray-400 mt-2">Try restarting the app, checking your internet connection, or clearing the app cache. If the issue persists, contact support.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;