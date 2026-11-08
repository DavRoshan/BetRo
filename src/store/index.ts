import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import playerReducer from './slices/playerSlice';
import libraryReducer from './slices/librarySlice';
import playlistReducer from './slices/playlistSlice';
import equalizerReducer from './slices/equalizerSlice';
import settingsReducer from './slices/settingsSlice';

export const store = configureStore({
  reducer: {
    player: playerReducer,
    library: libraryReducer,
    playlists: playlistReducer,
    equalizer: equalizerReducer,
    settings: settingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;

