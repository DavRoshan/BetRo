import React, { useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { Headphones } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import databaseService from '../../database/databaseService';
import scannerService from '../../features/musicScanner/scannerService';
import { useAppDispatch } from '../../store';
import { setLibraryData } from '../../store/slices/librarySlice';
import { setPlaylists, setFavorites } from '../../store/slices/playlistSlice';

export const SplashScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let isMounted = true;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const initApp = async () => {
      try {
        await databaseService.initialize();

        // Initial scan
        const songs = await scannerService.scanDeviceMusic();
        const artists = await databaseService.getAllArtists();
        const albums = await databaseService.getAllAlbums();
        const folders = await databaseService.getFolders();
        const playlists = await databaseService.getAllPlaylists();
        const favorites = await databaseService.getAllFavorites();

        if (!isMounted) {return;}

        dispatch(
          setLibraryData({
            songs,
            artists,
            albums,
            folders,
          })
        );
        dispatch(setPlaylists(playlists));
        dispatch(setFavorites(favorites));
      } catch (err) {
        console.warn('Init app error:', err);
      } finally {
        if (isMounted) {
          timerId = setTimeout(() => {
            navigation.replace('MainTabs');
          }, 1200);
        }
      }
    };

    initApp();

    return () => {
      isMounted = false;
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [dispatch, navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.logoContainer}>
        <View style={styles.iconCircle}>
          <Headphones size={54} color={colors.primary} />
        </View>
        <Text style={styles.appName}>BETRO</Text>
        <Text style={styles.tagline}>Feel every beat.</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerText}>YOUR MUSIC. YOUR DEVICE. YOUR EXPERIENCE.</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primaryGlow,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 24,
  },
  appName: {
    fontSize: 38,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: 6,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '500',
    letterSpacing: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 2,
    textAlign: 'center',
  },
});

export default SplashScreen;

