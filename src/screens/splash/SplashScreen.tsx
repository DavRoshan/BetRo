import React, { useEffect } from 'react';
import { Image, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import databaseService from '../../database/databaseService';
import scannerService from '../../features/musicScanner/scannerService';
import { useAppDispatch } from '../../store';
import { setLibraryData } from '../../store/slices/librarySlice';
import { setPlaylists, setFavorites } from '../../store/slices/playlistSlice';
import {
  setAutoScanOnStart,
  setGaplessPlayback,
  setPauseOnHeadphoneDisconnect,
  setThemeMode,
  ThemeMode,
  updateAppearance,
} from '../../store/slices/settingsSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';

const APP_LOGO = require('../../../Appicon.png');

export const SplashScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();

  useEffect(() => {
    let isMounted = true;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const initApp = async () => {
      try {
        await databaseService.initialize();

        const [savedGapless, savedPauseDisc, savedAutoScan, savedTheme, savedAppearance] =
          await Promise.all([
            databaseService.getSetting('gaplessPlayback', 'true'),
            databaseService.getSetting('pauseOnHeadphoneDisconnect', 'true'),
            databaseService.getSetting('autoScanOnStart', 'true'),
            databaseService.getSetting('theme', 'system'),
            databaseService.getSetting('appearance', ''),
          ]);
        dispatch(setGaplessPlayback(savedGapless !== 'false'));
        dispatch(setPauseOnHeadphoneDisconnect(savedPauseDisc !== 'false'));
        dispatch(setAutoScanOnStart(savedAutoScan !== 'false'));
        if (savedTheme === 'system' || savedTheme === 'dark' || savedTheme === 'light') {
          dispatch(setThemeMode(savedTheme as ThemeMode));
        }
        if (savedAppearance) {
          try {
            dispatch(updateAppearance(JSON.parse(savedAppearance)));
          } catch (_e) {}
        }

        const songs = await scannerService.scanDeviceMusic();
        const artists = await databaseService.getAllArtists();
        const albums = await databaseService.getAllAlbums();
        const folders = await databaseService.getFolders();
        const playlists = await databaseService.getAllPlaylists();
        const favorites = await databaseService.getAllFavorites();

        if (!isMounted) {
          return;
        }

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
            shadows.accentGlow,
            {
              backgroundColor: reduceTransparency
                ? colors.backgroundElevated
                : colors.glassFill,
              borderTopColor: colors.glassBorderLight,
              borderLeftColor: colors.glassBorderLight,
              borderRightColor: colors.glassBorderDim,
              borderBottomColor: colors.glassBorderDim,
            },
          ]}
        >
          <Image source={APP_LOGO} style={styles.logoImage} resizeMode="cover" />
        </View>
        <Text style={[styles.appName, { color: colors.textPrimary }]}>Rosh</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          Feel every beat.
        </Text>
      </View>
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textTertiary }]}>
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
    padding: spacing.lg,
  },
  logoContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  appName: {
    ...typography.largeTitle,
    letterSpacing: 2,
    marginBottom: spacing.xs,
  },
  tagline: {
    ...typography.headline,
  },
  footer: {
    position: 'absolute',
    bottom: spacing.xxl,
  },
  footerText: {
    ...typography.caption,
    letterSpacing: 1,
  },
});

export default SplashScreen;
