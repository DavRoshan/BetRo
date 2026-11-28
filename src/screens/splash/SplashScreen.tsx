import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Headphones } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import databaseService from '../../database/databaseService';
import scannerService from '../../features/musicScanner/scannerService';
import { useAppDispatch } from '../../store';
import { setLibraryData } from '../../store/slices/librarySlice';
import { setPlaylists, setFavorites } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';

export const SplashScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();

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
    <ArtworkBackground style={styles.container}>
      <View style={styles.logoContainer}>
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
              shadowColor: colors.primary,
            },
          ]}
        >
          <Headphones size={54} color={colors.primary} />
        </View>
        <Text style={[styles.appName, { color: colors.textPrimary }]}>Rosh</Text>
        <Text style={[styles.tagline, { color: colors.secondary }]}>Feel every beat.</Text>
      </View>
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          YOUR MUSIC. YOUR DEVICE. YOUR EXPERIENCE.
        </Text>
      </View>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 24,
  },
  appName: {
    fontSize: 38,
    fontWeight: '900',
    letterSpacing: 6,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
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
    letterSpacing: 2,
    textAlign: 'center',
  },
});

export default SplashScreen;
