import RNFS from 'react-native-fs';
import { Song, Artist, Album, Folder, Playlist, PlayHistoryItem, PlaybackStatePersisted } from '../types';

const DB_FILE_PATH = `${RNFS.DocumentDirectoryPath}/rosh_db.json`;

/**
 * High-performance offline database service for Rosh.
 * Manages songs, artists, albums, playlists, favourites, play history, settings, and playback state
 * with JSON disk persistence via react-native-fs.
 */
class DatabaseService {
  private songsMap: Map<string, Song> = new Map();
  private artistsMap: Map<string, Artist> = new Map();
  private albumsMap: Map<string, Album> = new Map();
  private playlistsMap: Map<string, Playlist> = new Map();
  private playlistSongsMap: Map<string, string[]> = new Map(); // playlistId -> songIds[]
  private favouritesSet: Set<string> = new Set();
  private historyMap: Map<string, PlayHistoryItem> = new Map(); // songId -> PlayHistoryItem
  private settingsMap: Map<string, string> = new Map();
  private lastPlaybackState: PlaybackStatePersisted | null = null;
  private isInitialized = false;
  private persistTimer: ReturnType<typeof setTimeout> | null = null;

  public async initialize(): Promise<void> {
    if (this.isInitialized) {return;}
    this.isInitialized = true;
    try {
      const exists = await RNFS.exists(DB_FILE_PATH);
      if (exists) {
        const raw = await RNFS.readFile(DB_FILE_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.favourites)) {
          this.favouritesSet = new Set(parsed.favourites);
        }
        if (Array.isArray(parsed.playlists)) {
          this.playlistsMap = new Map(parsed.playlists);
        }
        if (Array.isArray(parsed.playlistSongs)) {
          this.playlistSongsMap = new Map(parsed.playlistSongs);
        }
        if (Array.isArray(parsed.history)) {
          this.historyMap = new Map(parsed.history);
        }
        if (Array.isArray(parsed.settings)) {
          this.settingsMap = new Map(parsed.settings);
        }
        if (parsed.lastPlaybackState) {
          this.lastPlaybackState = parsed.lastPlaybackState;
        }
      }
    } catch (err) {
      console.warn('Database load warning:', err);
    }
  }

  private schedulePersist(): void {
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
    }
    this.persistTimer = setTimeout(async () => {
      try {
        const payload = JSON.stringify({
          favourites: Array.from(this.favouritesSet),
          playlists: Array.from(this.playlistsMap.entries()),
          playlistSongs: Array.from(this.playlistSongsMap.entries()),
          history: Array.from(this.historyMap.entries()),
          settings: Array.from(this.settingsMap.entries()),
          lastPlaybackState: this.lastPlaybackState,
        });
        await RNFS.writeFile(DB_FILE_PATH, payload, 'utf8');
      } catch (err) {
        console.warn('Database persist warning:', err);
      }
    }, 150);
  }

  // --- SONGS ---

  public async saveSongs(songs: Song[]): Promise<void> {
    for (const song of songs) {
      // Check if previously marked as favorite
      const isFav = this.favouritesSet.has(song.id) || Boolean(song.isFavorite);
      if (isFav) {
        this.favouritesSet.add(song.id);
      }
      this.songsMap.set(song.id, {
        ...song,
        isFavorite: isFav,
      });
    }

    // Rebuild Artist and Album aggregations cleanly to avoid duplicate counts on rescan
    this.artistsMap.clear();
    this.albumsMap.clear();
    const artistAlbumsMap = new Map<string, Set<string>>();

    for (const song of this.songsMap.values()) {
      const artistName = song.artist || 'Unknown Artist';
      const albumTitle = song.album || 'Unknown Album';
      const albumKey = `${albumTitle}___${artistName}`;

      if (!artistAlbumsMap.has(artistName)) {
        artistAlbumsMap.set(artistName, new Set());
      }
      artistAlbumsMap.get(artistName)!.add(albumKey);

      const existingArtist = this.artistsMap.get(artistName) || {
        id: song.artistId || artistName,
        name: artistName,
        songCount: 0,
        albumCount: 0,
        artworkUri: song.artworkUri,
      };
      existingArtist.songCount += 1;
      existingArtist.albumCount = artistAlbumsMap.get(artistName)!.size;
      if (!existingArtist.artworkUri && song.artworkUri) {
        existingArtist.artworkUri = song.artworkUri;
      }
      this.artistsMap.set(artistName, existingArtist);

      const existingAlbum = this.albumsMap.get(albumKey) || {
        id: song.albumId || albumKey,
        title: albumTitle,
        artist: artistName,
        artworkUri: song.artworkUri,
        songCount: 0,
        year: song.year,
      };
      existingAlbum.songCount += 1;
      if (!existingAlbum.artworkUri && song.artworkUri) {
        existingAlbum.artworkUri = song.artworkUri;
      }
      this.albumsMap.set(albumKey, existingAlbum);
    }
  }

  public async getAllSongs(): Promise<Song[]> {
    return Array.from(this.songsMap.values()).map(s => ({
      ...s,
      isFavorite: this.favouritesSet.has(s.id),
    }));
  }

  public async getSongById(id: string): Promise<Song | null> {
    const song = this.songsMap.get(id);
    if (!song) {return null;}
    return {
      ...song,
      isFavorite: this.favouritesSet.has(id),
    };
  }

  public async searchSongs(query: string): Promise<Song[]> {
    const lower = query.toLowerCase().trim();
    if (!lower) {return [];}
    return Array.from(this.songsMap.values()).filter(
      s =>
        s.title.toLowerCase().includes(lower) ||
        s.artist.toLowerCase().includes(lower) ||
        s.album.toLowerCase().includes(lower)
    );
  }

  // --- ARTISTS ---

  public async getAllArtists(): Promise<Artist[]> {
    return Array.from(this.artistsMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  public async getSongsByArtist(artistName: string): Promise<Song[]> {
    return Array.from(this.songsMap.values()).filter(
      s => s.artist.toLowerCase() === artistName.toLowerCase()
    );
  }

  // --- ALBUMS ---

  public async getAllAlbums(): Promise<Album[]> {
    return Array.from(this.albumsMap.values()).sort((a, b) =>
      a.title.localeCompare(b.title)
    );
  }

  public async getSongsByAlbum(albumTitle: string): Promise<Song[]> {
    return Array.from(this.songsMap.values()).filter(
      s => s.album.toLowerCase() === albumTitle.toLowerCase()
    );
  }

  // --- FOLDERS ---

  public async getFolders(): Promise<Folder[]> {
    const map = new Map<string, { name: string; count: number }>();
    for (const song of this.songsMap.values()) {
      const folderPath = song.folderPath || 'Internal Storage';
      const folderName = song.folderName || 'Music';
      const curr = map.get(folderPath) || { name: folderName, count: 0 };
      curr.count += 1;
      map.set(folderPath, curr);
    }

    return Array.from(map.entries()).map(([path, data]) => ({
      path,
      name: data.name,
      songCount: data.count,
    }));
  }

  public async getSongsByFolder(folderPath: string): Promise<Song[]> {
    return Array.from(this.songsMap.values()).filter(
      s => s.folderPath === folderPath
    );
  }

  // --- FAVOURITES ---

  public async toggleFavorite(songId: string): Promise<boolean> {
    const isFav = this.favouritesSet.has(songId);
    if (isFav) {
      this.favouritesSet.delete(songId);
    } else {
      this.favouritesSet.add(songId);
    }

    const song = this.songsMap.get(songId);
    if (song) {
      song.isFavorite = !isFav;
    }

    this.schedulePersist();
    return !isFav;
  }

  public async isFavorite(songId: string): Promise<boolean> {
    return this.favouritesSet.has(songId);
  }

  public async getAllFavorites(): Promise<Song[]> {
    const favSongs: Song[] = [];
    for (const id of this.favouritesSet) {
      const s = this.songsMap.get(id);
      if (s) {
        favSongs.push({ ...s, isFavorite: true });
      }
    }
    return favSongs;
  }

  // --- PLAYLISTS ---

  public async createPlaylist(name: string): Promise<Playlist> {
    const id = `pl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const playlist: Playlist = {
      id,
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      songCount: 0,
      songIds: [],
    };
    this.playlistsMap.set(id, playlist);
    this.playlistSongsMap.set(id, []);
    this.schedulePersist();
    return playlist;
  }

  public async deletePlaylist(id: string): Promise<void> {
    this.playlistsMap.delete(id);
    this.playlistSongsMap.delete(id);
    this.schedulePersist();
  }

  public async renamePlaylist(id: string, newName: string): Promise<void> {
    const pl = this.playlistsMap.get(id);
    if (pl) {
      pl.name = newName;
      pl.updatedAt = Date.now();
      this.schedulePersist();
    }
  }

  public async getAllPlaylists(): Promise<Playlist[]> {
    return Array.from(this.playlistsMap.values()).map(p => {
      const songs = this.playlistSongsMap.get(p.id) || [];
      return {
        ...p,
        songCount: songs.length,
        songIds: songs,
      };
    });
  }

  public async getPlaylistSongs(playlistId: string): Promise<Song[]> {
    const songIds = this.playlistSongsMap.get(playlistId) || [];
    const songs: Song[] = [];
    for (const id of songIds) {
      const song = this.songsMap.get(id);
      if (song) {songs.push(song);}
    }
    return songs;
  }

  public async addSongToPlaylist(playlistId: string, songId: string): Promise<void> {
    const list = this.playlistSongsMap.get(playlistId) || [];
    if (!list.includes(songId)) {
      list.push(songId);
      this.playlistSongsMap.set(playlistId, list);
      const pl = this.playlistsMap.get(playlistId);
      if (pl) {
        pl.songCount = list.length;
        pl.updatedAt = Date.now();
      }
      this.schedulePersist();
    }
  }

  public async removeSongFromPlaylist(playlistId: string, songId: string): Promise<void> {
    let list = this.playlistSongsMap.get(playlistId) || [];
    list = list.filter(id => id !== songId);
    this.playlistSongsMap.set(playlistId, list);
    const pl = this.playlistsMap.get(playlistId);
    if (pl) {
      pl.songCount = list.length;
      pl.updatedAt = Date.now();
    }
    this.schedulePersist();
  }

  // --- PLAY HISTORY ---

  public async recordPlay(songId: string): Promise<void> {
    const existing = this.historyMap.get(songId);
    const count = existing ? existing.playCount + 1 : 1;
    this.historyMap.set(songId, {
      id: `h_${songId}`,
      songId,
      playedAt: Date.now(),
      playCount: count,
    });
    this.schedulePersist();
  }

  public async getRecentHistory(limit: number = 30): Promise<Song[]> {
    const sorted = Array.from(this.historyMap.values())
      .sort((a, b) => b.playedAt - a.playedAt)
      .slice(0, limit);

    const songs: Song[] = [];
    for (const item of sorted) {
      const song = this.songsMap.get(item.songId);
      if (song) {songs.push(song);}
    }
    return songs;
  }

  public async getMostPlayed(limit: number = 30): Promise<Song[]> {
    const sorted = Array.from(this.historyMap.values())
      .sort((a, b) => b.playCount - a.playCount)
      .slice(0, limit);

    const songs: Song[] = [];
    for (const item of sorted) {
      const song = this.songsMap.get(item.songId);
      if (song) {songs.push(song);}
    }
    return songs;
  }

  // --- PLAYBACK STATE ---

  public async savePlaybackState(state: PlaybackStatePersisted): Promise<void> {
    this.lastPlaybackState = state;
    this.schedulePersist();
  }

  public async getPlaybackState(): Promise<PlaybackStatePersisted | null> {
    return this.lastPlaybackState;
  }

  // --- SETTINGS ---

  public async getSetting(key: string, defaultValue: string = ''): Promise<string> {
    return this.settingsMap.get(key) ?? defaultValue;
  }

  public async setSetting(key: string, value: string): Promise<void> {
    this.settingsMap.set(key, value);
    this.schedulePersist();
  }
}

export const databaseService = new DatabaseService();
export default databaseService;

