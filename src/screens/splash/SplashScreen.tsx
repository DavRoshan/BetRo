import React, { useEffect, useRef } from 'react';
import { Image, View, Text, StyleSheet } from 'react-native';
import { Headphones, ChevronsRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import WaterButton from '../../components/common/WaterButton';

const APP_LOGO = require('../../../Appicon.png');

export const SplashScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const navigatedRef = useRef(false);

  const handleEnterApp = () => {
    if (navigatedRef.current) {
      return;
    }
    navigatedRef.current = true;
    navigation.replace('MainTabs');
  };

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
        if (isMounted && !navigatedRef.current) {
          timerId = setTimeout(() => {
            if (!navigatedRef.current) {
              navigatedRef.current = true;
              navigation.replace('MainTabs');
            }
          }, 1400);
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
      <View style={[styles.topBrand, { paddingTop: insets.top + spacing.lg }]}>
        <Text style={[styles.brandName, { color: colors.accent }]}>Rosh</Text>
      </View>

      <View style={styles.heroWrap}>
        <View
          style={[
            styles.heroGlow,
            { backgroundColor: colors.accentSoft },
          ]}
        />
        <View style={styles.waveRow}>
          <View style={styles.waveBars}>
            {[10, 18, 26, 16, 8].map((h, i) => (
              <View
                key={`wl-${i}`}
                style={[styles.waveBar, { height: h, backgroundColor: colors.textTertiary }]}
              />
            ))}
          </View>
          <View
            style={[
              styles.iconCircle,
              shadows.accentGlow,
              {
                shadowColor: colors.accent,
                backgroundColor: reduceTransparency
                  ? colors.backgroundElevated
                  : colors.glassFillStrong,
                borderTopColor: colors.accent,
                borderLeftColor: colors.glassBorderLight,
                borderRightColor: colors.glassBorderDim,
                borderBottomColor: colors.glassBorderDim,
              },
            ]}
          >
            <Image source={APP_LOGO} style={styles.logoImage} resizeMode="cover" />
          </View>
          <View style={styles.waveBars}>
            {[8, 16, 26, 18, 10].map((h, i) => (
              <View
                key={`wr-${i}`}
                style={[styles.waveBar, { height: h, backgroundColor: colors.textTertiary }]}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={[styles.bottomSection, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Text style={[styles.heroHeadline, { color: colors.textPrimary }]}>
          Start Your{'\n'}Sonic Journey
        </Text>
        <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
          Dive into your offline music — lossless tracks, custom playlists, and pure sound.
        </Text>

        <WaterButton
          onPress={handleEnterApp}
          haptic
          accessibilityLabel="Turn on your music"
          style={[
            styles.ctaPill,
            shadows.glass,
            {
              backgroundColor: reduceTransparency
                ? colors.backgroundElevated
                : colors.glassFillStrong,
              borderTopColor: colors.glassBorderLight,
              borderLeftColor: colors.glassBorderLight,
              borderRightColor: colors.glassBorderDim,
              borderBottomColor: colors.glassBorderDim,
            },
          ]}
        >
          <View
            style={[
              styles.ctaLeadingCircle,
              shadows.accentGlow,
              { backgroundColor: colors.accent, shadowColor: colors.accent },
            ]}
          >
            <ChevronsRight size={20} color={colors.onAccent} strokeWidth={2.5} />
          </View>
          <Text style={[styles.ctaText, { color: colors.textPrimary }]}>
            Turn on your music
          </Text>
          <View
            style={[
              styles.ctaTrailingCircle,
              {
                backgroundColor: colors.glassFill,
                borderColor: colors.glassBorderDim,
              },
            ]}
          >
            <Headphones size={18} color={colors.textPrimary} />
          </View>
        </WaterButton>
      </View>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
  },
  topBrand: {
    alignItems: 'center',
  },
  brandName: {
    ...typography.title,
    letterSpacing: 0.6,
  },
  heroWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: radii.pill,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  waveBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  waveBar: {
    width: 3,
    borderRadius: radii.pill,
  },
  iconCircle: {
    width: 148,
    height: 148,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  bottomSection: {
    gap: spacing.md,
  },
  heroHeadline: {
    ...typography.largeTitle,
    fontSize: 36,
    lineHeight: 42,
  },
  heroSubtitle: {
    ...typography.body,
    lineHeight: 22,
  },
  ctaPill: {
    height: 62,
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs + 2,
    marginTop: spacing.sm,
  },
  ctaLeadingCircle: {
    width: 50,
    height: 50,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    ...typography.bodySemibold,
  },
  ctaTrailingCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SplashScreen;
