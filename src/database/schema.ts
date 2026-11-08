export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
-- 1. Songs table
CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  artist_id TEXT,
  album TEXT NOT NULL,
  album_id TEXT,
  duration REAL NOT NULL,
  duration_ms REAL NOT NULL,
  uri TEXT NOT NULL,
  file_path TEXT NOT NULL UNIQUE,
  artwork_uri TEXT,
  folder_path TEXT,
  folder_name TEXT,
  size REAL,
  date_added REAL,
  year INTEGER,
  track_number INTEGER,
  mime_type TEXT,
  is_favorite INTEGER DEFAULT 0
);

-- 2. Artists table
CREATE TABLE IF NOT EXISTS artists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  song_count INTEGER DEFAULT 0,
  album_count INTEGER DEFAULT 0,
  artwork_uri TEXT
);

-- 3. Albums table
CREATE TABLE IF NOT EXISTS albums (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  artwork_uri TEXT,
  song_count INTEGER DEFAULT 0,
  year INTEGER
);

-- 4. Playlists table
CREATE TABLE IF NOT EXISTS playlists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at REAL NOT NULL,
  updated_at REAL NOT NULL,
  cover_uri TEXT
);

-- 5. Playlist songs table (junction table with ordering)
CREATE TABLE IF NOT EXISTS playlist_songs (
  playlist_id TEXT NOT NULL,
  song_id TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  added_at REAL NOT NULL,
  PRIMARY KEY (playlist_id, song_id),
  FOREIGN KEY (playlist_id) REFERENCES playlists (id) ON DELETE CASCADE,
  FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE
);

-- 6. Favourites table
CREATE TABLE IF NOT EXISTS favourites (
  song_id TEXT PRIMARY KEY,
  added_at REAL NOT NULL,
  FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE
);

-- 7. Play History table
CREATE TABLE IF NOT EXISTS play_history (
  id TEXT PRIMARY KEY,
  song_id TEXT NOT NULL,
  played_at REAL NOT NULL,
  play_count INTEGER DEFAULT 1,
  FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE
);

-- 8. Settings table
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- 9. Playback state (persists last played song, position, queue)
CREATE TABLE IF NOT EXISTS playback_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  song_id TEXT,
  position_ms REAL DEFAULT 0,
  queue_json TEXT,
  current_index INTEGER DEFAULT 0,
  shuffle INTEGER DEFAULT 0,
  repeat_mode TEXT DEFAULT 'off',
  updated_at REAL NOT NULL
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_songs_artist ON songs(artist);
CREATE INDEX IF NOT EXISTS idx_songs_album ON songs(album);
CREATE INDEX IF NOT EXISTS idx_songs_folder ON songs(folder_path);
CREATE INDEX IF NOT EXISTS idx_songs_title ON songs(title);
CREATE INDEX IF NOT EXISTS idx_history_played_at ON play_history(played_at DESC);
CREATE INDEX IF NOT EXISTS idx_playlist_order ON playlist_songs(playlist_id, order_index ASC);
`;

