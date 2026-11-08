import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Playlist, Song } from '../../types';

interface PlaylistState {
  playlists: Playlist[];
  favorites: Song[];
  history: Song[];
  mostPlayed: Song[];
}

const initialState: PlaylistState = {
  playlists: [],
  favorites: [],
  history: [],
  mostPlayed: [],
};

export const playlistSlice = createSlice({
  name: 'playlists',
  initialState,
  reducers: {
    setPlaylists: (state, action: PayloadAction<Playlist[]>) => {
      state.playlists = action.payload;
    },
    addPlaylist: (state, action: PayloadAction<Playlist>) => {
      state.playlists.unshift(action.payload);
    },
    removePlaylist: (state, action: PayloadAction<string>) => {
      state.playlists = state.playlists.filter(p => p.id !== action.payload);
    },
    setFavorites: (state, action: PayloadAction<Song[]>) => {
      state.favorites = action.payload;
    },
    setHistory: (state, action: PayloadAction<Song[]>) => {
      state.history = action.payload;
    },
    setMostPlayed: (state, action: PayloadAction<Song[]>) => {
      state.mostPlayed = action.payload;
    },
  },
});

export const {
  setPlaylists,
  addPlaylist,
  removePlaylist,
  setFavorites,
  setHistory,
  setMostPlayed,
} = playlistSlice.actions;

export default playlistSlice.reducer;

