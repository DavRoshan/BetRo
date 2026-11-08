import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Song, Artist, Album, Folder } from '../../types';

export type SongSortOption = 'title' | 'artist' | 'dateAdded' | 'duration';
export type SortOrder = 'asc' | 'desc';

interface LibraryState {
  songs: Song[];
  artists: Artist[];
  albums: Album[];
  folders: Folder[];
  isScanning: boolean;
  scanCount: number;
  lastScannedAt: number | null;
  sortOption: SongSortOption;
  sortOrder: SortOrder;
}

const initialState: LibraryState = {
  songs: [],
  artists: [],
  albums: [],
  folders: [],
  isScanning: false,
  scanCount: 0,
  lastScannedAt: null,
  sortOption: 'title',
  sortOrder: 'asc',
};

export const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    setScanning: (state, action: PayloadAction<boolean>) => {
      state.isScanning = action.payload;
    },
    setScanCount: (state, action: PayloadAction<number>) => {
      state.scanCount = action.payload;
    },
    setLibraryData: (
      state,
      action: PayloadAction<{
        songs: Song[];
        artists: Artist[];
        albums: Album[];
        folders: Folder[];
      }>
    ) => {
      state.songs = action.payload.songs;
      state.artists = action.payload.artists;
      state.albums = action.payload.albums;
      state.folders = action.payload.folders;
      state.isScanning = false;
      state.lastScannedAt = Date.now();
    },
    toggleSongFavoriteInState: (state, action: PayloadAction<string>) => {
      const songId = action.payload;
      const song = state.songs.find(s => s.id === songId);
      if (song) {
        song.isFavorite = !song.isFavorite;
      }
    },
    setSongSorting: (
      state,
      action: PayloadAction<{ option: SongSortOption; order: SortOrder }>
    ) => {
      state.sortOption = action.payload.option;
      state.sortOrder = action.payload.order;
    },
  },
});

export const {
  setScanning,
  setScanCount,
  setLibraryData,
  toggleSongFavoriteInState,
  setSongSorting,
} = librarySlice.actions;

export default librarySlice.reducer;

