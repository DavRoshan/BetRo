import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Image,
  Dimensions,
} from 'react-native';
import {
  RefreshCw,
  FolderDown,
  Shield,
  Headphones,
  FolderMinus,
  Sparkles,
  Sun,
  Moon,
  Smartphone,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Music,
  Sliders,
  ChevronRight,
  HardDrive,
} from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setAutoScanOnStart,
  setPauseOnHeadphoneDisconnect,
  setGaplessPlayback,
  setThemeMode,
} from '../../store/slices/settingsSlice';
import { setIsPlaying } from '../../store/slices/playerSlice';
import audioService from '../../features/audio/audioService';
import scannerService from '../../features/musicScanner/scannerService';
import { FileImporterService } from '../../features/musicScanner/fileImporterService';
import databaseService from '../../database/databaseService';
import { setLibraryData, setScanning } from '../../store/slices/librarySlice';
import GlassBackground from '../../components/common/GlassBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import WaterWaveVisualizer from '../../components/player/WaterWaveVisualizer';

const { width } = Dimensions.get('window');

export const SettingsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, themeMode } = useTheme();
  const songs = useAppSelector(state => state.library.songs);
  const autoScanOnStart = useAppSelector(state => state.settings.autoScanOnStart);
  const pauseOnDisconnect = useAppSelector(
    state => state.settings.pauseOnHeadphoneDisconnect
  );
  const gapless = useAppSelector(state => state.settings.gaplessPlayback);
  const excludedFolders = useAppSelector(state => state.settings.excludedFolders);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);

  const handleManualScan = async () => {
    dispatch(setScanning(true));
    try {
      const scannedSongs = await scannerService.scanDeviceMusic({ forceRescan: true });
      const scannedArtists = await databaseService.getAllArtists();
      const scannedAlbums = await databaseService.getAllAlbums();
      const scannedFolders = await databaseService.getFolders();
      dispatch(
        setLibraryData({
          songs: scannedSongs,
          artists: scannedArtists,
          albums: scannedAlbums,
          folders: scannedFolders,
        })
      );
    } catch (e) {
      console.warn(e);
    } finally {
      dispatch(setScanning(false));
    }
  };

  const handleImport = async () => {
    dispatch(setScanning(true));
    try {
      await FileImporterService.importAudioFiles();
      const allSongs = await databaseService.getAllSongs();
      const allArtists = await databaseService.getAllArtists();
      const allAlbums = await databaseService.getAllAlbums();
      const allFolders = await databaseService.getFolders();
      dispatch(
        setLibraryData({
          songs: allSongs,
          artists: allArtists,
          albums: allAlbums,
          folders: allFolders,
        })
      );
    } finally {
      dispatch(setScanning(false));
    }
  };

  return (
    <GlassBackground style={styles.container}>
      <Header title="Settings" subtitle="Appearance, Glass UI & Audio Engine" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Section: Glassmorphism Theme */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          APPEARANCE (GLASSMORPHISM)
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <View style={styles.themeRow}>
            <WaterButton
              onPress={() => dispatch(setThemeMode('system'))}
              style={[
                styles.themeOption,
                {
                  backgroundColor:
                    themeMode === 'system' ? colors.secondaryGlow : 'transparent',
                  borderColor:
                    themeMode === 'system' ? colors.secondary : colors.glassBorder,
                },
              ]}
            >
              <Smartphone
                size={16}
                color={themeMode === 'system' ? colors.secondary : colors.textMuted}
              />
              <View style={styles.themeLabelBox}>
                <Text
                  style={[
                    styles.themeTitle,
                    {
                      color:
                        themeMode === 'system' ? colors.textPrimary : colors.textSecondary,
                    },
                  ]}
                >
                  System
                </Text>
                <Text style={[styles.themeSub, { color: colors.textMuted }]}>Auto</Text>
              </View>
            </WaterButton>

            <WaterButton
              onPress={() => dispatch(setThemeMode('dark'))}
              style={[
                styles.themeOption,
                {
                  backgroundColor:
                    themeMode === 'dark' ? colors.primaryGlow : 'transparent',
                  borderColor:
                    themeMode === 'dark' ? colors.primary : colors.glassBorder,
                },
              ]}
            >
              <Moon
                size={16}
                color={themeMode === 'dark' ? colors.primaryLight : colors.textMuted}
              />
              <View style={styles.themeLabelBox}>
                <Text
                  style={[
                    styles.themeTitle,
                    {
                      color:
                        themeMode === 'dark' ? colors.textPrimary : colors.textSecondary,
                    },
                  ]}
                >
                  AMOLED
                </Text>
                <Text style={[styles.themeSub, { color: colors.textMuted }]}>
                  #000
                </Text>
              </View>
            </WaterButton>

            <WaterButton
              onPress={() => dispatch(setThemeMode('light'))}
              style={[
                styles.themeOption,
                {
                  backgroundColor:
                    themeMode === 'light' ? colors.secondaryGlow : 'transparent',
                  borderColor:
                    themeMode === 'light' ? colors.secondary : colors.glassBorder,
                },
              ]}
            >
              <Sun
                size={16}
                color={themeMode === 'light' ? colors.secondary : colors.textMuted}
              />
              <View style={styles.themeLabelBox}>
                <Text
                  style={[
                    styles.themeTitle,
                    {
                      color:
                        themeMode === 'light' ? colors.textPrimary : colors.textSecondary,
                    },
                  ]}
                >
                  Milk
                </Text>
                <Text style={[styles.themeSub, { color: colors.textMuted }]}>
                  White
                </Text>
              </View>
            </WaterButton>
          </View>
        </View>

        {/* Section: Glassmorphism Notification Player Style */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          NOTIFICATION PLAYER (GLASS STYLE)
        </Text>
        <View
          style={[
            styles.notifCard,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
              shadowColor: colors.shadowColor,
            },
          ]}
        >
          <View pointerEvents="none" style={styles.notifWaveWrap}>
            <WaterWaveVisualizer
              isPlaying={isPlaying}
              width={width - 34}
              height={34}
              compact
            />
          </View>
          <View style={styles.notifTopRow}>
            <View
              style={[
                styles.notifArtBox,
                {
                  backgroundColor: colors.surfaceHighlight,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              {currentSong?.artworkUri ? (
                <Image
                  source={{ uri: currentSong.artworkUri }}
                  style={styles.notifArt}
                />
              ) : (
                <Music size={20} color={colors.secondary} />
              )}
            </View>
            <View style={styles.notifMeta}>
              <Text style={[styles.notifAppLabel, { color: colors.secondary }]}>
                ROSH • SYSTEM MEDIA GLASS
              </Text>
              <Text
                style={[styles.notifTitle, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {currentSong?.title || 'Ready to Play'}
              </Text>
              <Text
                style={[styles.notifArtist, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {currentSong?.artist || 'Offline Glass Audio Engine'}
              </Text>
            </View>
          </View>
          <View style={styles.notifControls}>
            <WaterButton
              onPress={() => audioService.skipToPrevious()}
              style={[
                styles.notifCtrlBtn,
                {
                  backgroundColor: colors.surfaceHighlight,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <SkipBack size={18} color={colors.textPrimary} />
            </WaterButton>
            <WaterButton
              onPress={async () => {
                if (isPlaying) {
                  await audioService.pause();
                  dispatch(setIsPlaying(false));
                } else {
                  await audioService.play();
                  dispatch(setIsPlaying(true));
                }
              }}
              rippleColor="rgba(255, 255, 255, 0.45)"
              style={[styles.notifPlayBtn, { backgroundColor: colors.primary }]}
            >
              {isPlaying ? (
                <Pause size={18} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
              )}
            </WaterButton>
            <WaterButton
              onPress={() => audioService.skipToNext()}
              style={[
                styles.notifCtrlBtn,
                {
                  backgroundColor: colors.surfaceHighlight,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <SkipForward size={18} color={colors.textPrimary} />
            </WaterButton>
          </View>
        </View>

        {/* Section: Library & Scanning */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          LIBRARY & SCANNING
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <WaterButton onPress={handleManualScan} style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <RefreshCw size={20} color={colors.primaryLight} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  Rescan Device Audio
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  Scan MediaStore and local storage for new tracks
                </Text>
              </View>
            </View>
          </WaterButton>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <WaterButton onPress={handleImport} style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <FolderDown size={20} color={colors.secondary} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  Import Audio Files
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  Pick audio files from Files app into Rosh sandbox
                </Text>
              </View>
            </View>
          </WaterButton>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Shield size={20} color={colors.accentEmerald} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  Scan on App Start
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  Automatically check for new songs when app opens
                </Text>
              </View>
            </View>
            <Switch
              value={autoScanOnStart}
              onValueChange={val => {
                dispatch(setAutoScanOnStart(val));
              }}
              trackColor={{ false: colors.surfaceHighlight, true: colors.primary }}
              thumbColor={autoScanOnStart ? '#FFFFFF' : colors.textMuted}
            />
          </View>
        </View>

        {/* Section: Audio Playback */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          AUDIO QUALITY & EQUALIZER
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <WaterButton
            onPress={() => navigation.navigate('Equalizer')}
            style={styles.rowItem}
          >
            <View style={styles.rowLeft}>
              <Sliders size={20} color={colors.primary} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  5-Band Equalizer & DSP
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  Bass Boost, 3D Virtualizer & 9 audio presets
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </WaterButton>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Headphones size={20} color={colors.secondary} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  Headphone Disconnect
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  Pause playback when headphones or Bluetooth disconnect
                </Text>
              </View>
            </View>
            <Switch
              value={pauseOnDisconnect}
              onValueChange={val => {
                dispatch(setPauseOnHeadphoneDisconnect(val));
              }}
              trackColor={{ false: colors.surfaceHighlight, true: colors.primary }}
              thumbColor={pauseOnDisconnect ? '#FFFFFF' : colors.textMuted}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Sparkles size={20} color={colors.primaryLight} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  Gapless Playback
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  Seamless transition between consecutive tracks
                </Text>
              </View>
            </View>
            <Switch
              value={gapless}
              onValueChange={val => {
                dispatch(setGaplessPlayback(val));
              }}
              trackColor={{ false: colors.surfaceHighlight, true: colors.primary }}
              thumbColor={gapless ? '#FFFFFF' : colors.textMuted}
            />
          </View>
        </View>

        {/* Section: Storage Management */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          STORAGE MANAGEMENT
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <HardDrive size={20} color={colors.secondary} />
              <View style={styles.textContainer}>
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
                  Indexed Offline Library
                </Text>
                <Text style={[styles.itemSubtitle, { color: colors.textMuted }]}>
                  {songs.length} local tracks • {(
                    songs.reduce((acc, s) => acc + (s.size || 0), 0) /
                    (1024 * 1024)
                  ).toFixed(1)} MB
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section: Filtered Folders */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>
          EXCLUDED FOLDERS
        </Text>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.glassBackground,
              borderColor: colors.glassBorder,
            },
          ]}
        >
          {excludedFolders.map((folder) => (
            <View
              key={folder}
              style={[styles.folderRow, { borderBottomColor: colors.divider }]}
            >
              <FolderMinus size={18} color={colors.accentRose} />
              <Text
                style={[styles.folderPath, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {folder}
              </Text>
            </View>
          ))}
        </View>

        {/* App Branding Footer */}
        <View style={styles.aboutBox}>
          <Text style={[styles.aboutTitle, { color: colors.textPrimary }]}>Rosh</Text>
          <Text style={[styles.aboutVersion, { color: colors.secondary }]}>
            Version 1.0.0 (Liquid Glass Edition)
          </Text>
          <Text style={[styles.aboutTagline, { color: colors.textMuted }]}>
            Feel every beat. No accounts. No tracking. Pure local audio.
          </Text>
        </View>
      </ScrollView>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 150,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  themeRow: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  themeLabelBox: {
    marginLeft: 10,
  },
  themeTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  themeSub: {
    fontSize: 11,
    marginTop: 1,
  },
  notifCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    overflow: 'hidden',
    position: 'relative',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 6,
  },
  notifWaveWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.5,
  },
  notifTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  notifArtBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notifArt: {
    width: '100%',
    height: '100%',
  },
  notifMeta: {
    flex: 1,
  },
  notifAppLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginBottom: 2,
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  notifArtist: {
    fontSize: 12,
    marginTop: 1,
  },
  notifControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  notifCtrlBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifPlayBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  textContainer: {
    marginLeft: 14,
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
  },
  folderPath: {
    fontSize: 12,
    marginLeft: 10,
    flex: 1,
  },
  aboutBox: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
  },
  aboutTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 3,
  },
  aboutVersion: {
    fontSize: 12,
    marginTop: 2,
  },
  aboutTagline: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
});

export default SettingsScreen;
