import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  StatusBar,
} from 'react-native';
import {
  RefreshCw,
  FolderDown,
  Shield,
  Headphones,
  Sliders,
  FolderMinus,
  Sparkles,
} from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setAutoScanOnStart,
  setPauseOnHeadphoneDisconnect,
  setGaplessPlayback,
} from '../../store/slices/settingsSlice';
import scannerService from '../../features/musicScanner/scannerService';
import { FileImporterService } from '../../features/musicScanner/fileImporterService';
import databaseService from '../../database/databaseService';
import { setLibraryData, setScanning } from '../../store/slices/librarySlice';
import Header from '../../components/common/Header';

export const SettingsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const autoScanOnStart = useAppSelector(state => state.settings.autoScanOnStart);
  const pauseOnDisconnect = useAppSelector(
    state => state.settings.pauseOnHeadphoneDisconnect
  );
  const gapless = useAppSelector(state => state.settings.gaplessPlayback);
  const excludedFolders = useAppSelector(state => state.settings.excludedFolders);
  const isScanning = useAppSelector(state => state.library.isScanning);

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
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header title="Settings" subtitle="Preferences & Audio Engine" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Section: Library & Scanning */}
        <Text style={styles.sectionHeader}>LIBRARY & SCANNING</Text>
        <View style={styles.card}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleManualScan}
            style={styles.rowItem}
          >
            <View style={styles.rowLeft}>
              <RefreshCw size={20} color={colors.primaryLight} />
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>Rescan Device Audio</Text>
                <Text style={styles.itemSubtitle}>
                  Scan MediaStore and local storage for new tracks
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleImport}
            style={styles.rowItem}
          >
            <View style={styles.rowLeft}>
              <FolderDown size={20} color={colors.secondary} />
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>Import Audio Files</Text>
                <Text style={styles.itemSubtitle}>
                  Pick audio files from Files app into BETRO sandbox
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Shield size={20} color={colors.accentEmerald} />
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>Scan on App Start</Text>
                <Text style={styles.itemSubtitle}>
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
        <Text style={styles.sectionHeader}>AUDIO PLAYBACK ENGINE</Text>
        <View style={styles.card}>
          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Headphones size={20} color={colors.secondary} />
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>Headphone Disconnect</Text>
                <Text style={styles.itemSubtitle}>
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

          <View style={styles.divider} />

          <View style={styles.rowItem}>
            <View style={styles.rowLeft}>
              <Sparkles size={20} color={colors.primaryLight} />
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>Gapless Playback</Text>
                <Text style={styles.itemSubtitle}>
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

        {/* Section: Filtered Folders */}
        <Text style={styles.sectionHeader}>EXCLUDED FOLDERS</Text>
        <View style={styles.card}>
          {excludedFolders.map((folder, index) => (
            <View key={folder} style={styles.folderRow}>
              <FolderMinus size={18} color={colors.accentRose} />
              <Text style={styles.folderPath} numberOfLines={1}>
                {folder}
              </Text>
            </View>
          ))}
        </View>

        {/* App Branding Footer */}
        <View style={styles.aboutBox}>
          <Text style={styles.aboutTitle}>BETRO</Text>
          <Text style={styles.aboutVersion}>Version 1.0.0 (Offline Edition)</Text>
          <Text style={styles.aboutTagline}>
            Feel every beat. No accounts. No tracking. Pure local audio.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 120,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.2,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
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
    color: colors.textPrimary,
  },
  itemSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: 16,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  folderPath: {
    fontSize: 12,
    color: colors.textSecondary,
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
    color: colors.textPrimary,
    letterSpacing: 3,
  },
  aboutVersion: {
    fontSize: 12,
    color: colors.secondary,
    marginTop: 2,
  },
  aboutTagline: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
});

export default SettingsScreen;

