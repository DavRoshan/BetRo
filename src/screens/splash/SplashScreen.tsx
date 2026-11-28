import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Headphones } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import databaseService from '../../database/databaseService';
import scannerService from '../../features/musicScanner/scannerService';
import { useAppDispatch } from '../../store';
import { setLibraryData } from '../../store/slices/librarySlice';
import { setPlaylists, setFavorites } from '../../store/slices/playlistSlice';
import GlassBackground from '../../components/common/GlassBackground';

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
    <GlassBackground style={styles.container}>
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
        <Text style={[styles.tagline, { color: colors.secondary }]}>
          A little more music, every day.
        </Text>
      </View>
      <View
        style={[
          styles.footerPill,
          {
            backgroundColor: colors.glassBackground,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Feel every beat • 100% Offline
        </Text>
      </View>
    </GlassBackground>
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
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 22,
    elevation: 10,
    marginBottom: 24,
  },
  appName: {
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  footerPill: {
    position: 'absolute',
    bottom: 42,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
  footerText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default SplashScreen;
