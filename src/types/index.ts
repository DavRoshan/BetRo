export interface Song {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  album: string;
  albumId?: string;
  duration: number; // in seconds
  durationMs: number;
  uri: string;
  filePath: string;
  artworkUri?: string;
  folderPath?: string;
  folderName?: string;
  size?: number; // bytes
  dateAdded?: number; // timestamp
  year?: number;
  trackNumber?: number;
  mimeType?: string;
  isFavorite?: boolean;
}

export interface Artist {
  id: string;
  name: string;
  songCount: number;
  albumCount: number;
  artworkUri?: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artworkUri?: string;
  songCount: number;
  year?: number;
}

export interface Folder {
  path: string;
  name: string;
  songCount: number;
}

export interface Playlist {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  songCount: number;
  coverUri?: string;
  songIds?: string[];
}

export interface PlayHistoryItem {
  id: string;
  songId: string;
  playedAt: number;
  playCount: number;
  song?: Song;
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface EqualizerBand {
  index: number;
  frequency: number; // Hz, e.g. 60, 230, 910, 3600, 14000
  label: string; // "60Hz", "230Hz", "910Hz", "3.6kHz", "14kHz"
  gain: number; // -10 dB to +10 dB
}

export interface EqualizerPreset {
  id: string;
  name: string;
  gains: number[]; // 5 band gains
}

export interface SleepTimerState {
  isActive: boolean;
  durationMinutes: number;
  endsAt: number | null; // timestamp
  remainingSeconds: number;
  stopAtEndOfTrack: boolean;
}

export interface PlaybackStatePersisted {
  songId: string | null;
  positionMs: number;
  queueIds: string[];
  currentIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  updatedAt: number;
}

// Navigation parameter lists
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  MainTabs: undefined;
  Player: undefined;
  Queue: undefined;
  Lyrics: undefined;
  Equalizer: undefined;
  Appearance: undefined;
  Playlists: undefined;
  AlbumDetail: { albumId: string; title: string };
  ArtistDetail: { artistId: string; name: string };
  FolderDetail: { folderPath: string; folderName: string };
  PlaylistDetail: { playlistId: string; name: string };
  SleepTimerModal: undefined;
  ScanSettings: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  SearchTab: undefined;
  LibraryTab: undefined;
  SettingsTab: undefined;
};

