import React, { useState } from 'react';
import { ActivityIndicator, View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import {
  RefreshCw,
  FolderDown,
  Shield,
  Headphones,
  FolderMinus,
  Sparkles,
  Sliders,
  ChevronRight,
  HardDrive,
  Volume2,
  Moon,
  Palette,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { palette, radii, spacing, typography } from '../../theme/tokens';
import { StaggerReveal } from '../../theme/motion';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setAutoScanOnStart,
  setPauseOnHeadphoneDisconnect,
  setGaplessPlayback,
  setThemeMode,
} from '../../store/slices/settingsSlice';
import scannerService from '../../features/musicScanner/scannerService';
import { FileImporterService } from '../../features/musicScanner/fileImporterService';
import databaseService from '../../database/databaseService';
import { setLibraryData, setScanning } from '../../store/slices/librarySlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import GlassCard from '../../components/common/GlassCard';
import GlassModal from '../../components/modals/GlassModal';
import PrimaryButton from '../../components/common/PrimaryButton';
import WaterButton from '../../components/common/WaterButton';

interface SettingRowProps {
  icon: React.ReactNode;
  badgeColor: string;
  title: string;
  value?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  showDivider?: boolean;
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon,
  badgeColor,
  title,
  value,
  onPress,
  rightElement,
  showDivider = true,
}) => {
  const { colors } = useTheme();
  const content = (
    <View
      style={[
        styles.row,
        showDivider && styles.rowDivider,
        showDivider && { borderBottomColor: colors.divider },
      ]}
    >
      <View style={[styles.iconBadge, { backgroundColor: badgeColor }]}>{icon}</View>
      <Text style={[styles.rowTitle, { color: colors.textPrimary }]} numberOfLines={1}>
        {title}
      </Text>
      {value && (
        <Text style={[styles.rowValue, { color: colors.textSecondary }]} numberOfLines={1}>
          {value}
        </Text>
      )}
      {rightElement ?? (onPress ? <ChevronRight size={18} color={colors.textTertiary} /> : null)}
    </View>
  );

  if (onPress) {
    return <WaterButton onPress={onPress}>{content}</WaterButton>;
  }
  return content;
};

export const SettingsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, themeMode } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollNav = useScrollNav();

  const songs = useAppSelector(state => state.library.songs);
  const isScanning = useAppSelector(state => state.library.isScanning);
  const autoScanOnStart = useAppSelector(state => state.settings.autoScanOnStart);
  const pauseOnDisconnect = useAppSelector(
    state => state.settings.pauseOnHeadphoneDisconnect
  );
  const gapless = useAppSelector(state => state.settings.gaplessPlayback);
  const excludedFolders = useAppSelector(state => state.settings.excludedFolders);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const [excludedModalVisible, setExcludedModalVisible] = useState(false);
  const [storageStatus, setStorageStatus] = useState<string | null>(null);

  const handleManualScan = async () => {
    if (isScanning) {
      return;
    }
    dispatch(setScanning(true));
    setStorageStatus('Scanning...');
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
      setStorageStatus(`${scannedSongs.length} tracks`);
    } catch (e) {
      console.warn(e);
      setStorageStatus('Scan failed');
    } finally {
      dispatch(setScanning(false));
    }
  };

  const handleImport = async () => {
    if (isScanning) {
      return;
    }
    dispatch(setScanning(true));
    try {
      const imported = await FileImporterService.importAudioFiles();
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
      setStorageStatus(
        imported.length > 0 ? `Imported ${imported.length}` : `${allSongs.length} tracks`
      );
    } finally {
      dispatch(setScanning(false));
    }
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <StitchTopBar
        title="Settings"
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={scrollNav?.handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + spacing.floatingBottomClearance,
          },
        ]}
      >
        <StaggerReveal index={0}>
          <View style={styles.eyebrowRow}>
            <View style={[styles.eyebrowDot, { backgroundColor: colors.accent }]} />
            <Text style={[styles.eyebrowText, { color: colors.textSecondary }]}>
              PREFERENCES
            </Text>
          </View>
          <Text style={[styles.largeTitle, { color: colors.textPrimary }]}>Settings</Text>
        </StaggerReveal>

        {/* Audio Quality */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
            AUDIO QUALITY
          </Text>
          <GlassCard noPadding>
            <SettingRow
              icon={<Volume2 size={18} color={colors.textPrimary} />}
              badgeColor={palette.accent}
              title="Lossless Offline Engine"
              value="Native"
            />
            <SettingRow
              icon={<Sparkles size={18} color={colors.textPrimary} />}
              badgeColor={palette.indigo}
              title="Gapless Playback"
              showDivider={false}
              rightElement={
                <Switch
                  value={gapless}
                  onValueChange={val => {
                    dispatch(setGaplessPlayback(val));
                    databaseService.setSetting('gaplessPlayback', String(val));
                  }}
                  trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                  thumbColor={colors.textPrimary}
                />
              }
            />
          </GlassCard>
        </View>

        {/* Playback */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
            PLAYBACK
          </Text>
          <GlassCard noPadding>
            <SettingRow
              icon={<Headphones size={18} color={colors.textPrimary} />}
              badgeColor={palette.teal}
              title="Pause on Disconnect"
              showDivider={false}
              rightElement={
                <Switch
                  value={pauseOnDisconnect}
                  onValueChange={val => {
                    dispatch(setPauseOnHeadphoneDisconnect(val));
                    databaseService.setSetting('pauseOnHeadphoneDisconnect', String(val));
                  }}
                  trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                  thumbColor={colors.textPrimary}
                />
              }
            />
          </GlassCard>
        </View>

        {/* Equalizer */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
            EQUALIZER
          </Text>
          <GlassCard noPadding>
            <SettingRow
              icon={<Sliders size={18} color={colors.textPrimary} />}
              badgeColor={palette.purple}
              title="5-Band Equalizer & DSP"
              value="Configure"
              onPress={() => navigation.navigate('Equalizer')}
              showDivider={false}
            />
          </GlassCard>
        </View>

        {/* Appearance */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
            APPEARANCE
          </Text>
          <GlassCard noPadding>
            <SettingRow
              icon={<Palette size={18} color={colors.textPrimary} />}
              badgeColor={palette.accent}
              title="Appearance & Customization"
              value="Customize"
              onPress={() => navigation.navigate('Appearance')}
            />
            <SettingRow
              icon={<Moon size={18} color={colors.textPrimary} />}
              badgeColor={palette.coral}
              title="Theme Mode"
              value={
                themeMode === 'system'
                  ? 'System'
                  : themeMode === 'light'
                  ? 'Milk White'
                  : 'AMOLED'
              }
              onPress={() => {
                const order: ('system' | 'light' | 'dark')[] = [
                  'system',
                  'light',
                  'dark',
                ];
                const next = order[(order.indexOf(themeMode) + 1) % order.length];
                dispatch(setThemeMode(next));
                databaseService.setSetting('theme', next);
              }}
              showDivider={false}
            />
          </GlassCard>
        </View>

        {/* Storage */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
            STORAGE
          </Text>
          <GlassCard noPadding>
            <SettingRow
              icon={<RefreshCw size={18} color={colors.textPrimary} />}
              badgeColor={palette.emerald}
              title="Rescan Local Music"
              value={storageStatus || `${songs.length} tracks`}
              onPress={handleManualScan}
              rightElement={
                isScanning ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : undefined
              }
            />
            <SettingRow
              icon={<FolderDown size={18} color={colors.textPrimary} />}
              badgeColor={palette.amber}
              title="Import Audio Files"
              onPress={handleImport}
            />
            <SettingRow
              icon={<HardDrive size={18} color={colors.textPrimary} />}
              badgeColor={palette.indigo}
              title="Auto-Scan on Launch"
              rightElement={
                <Switch
                  value={autoScanOnStart}
                  onValueChange={val => {
                    dispatch(setAutoScanOnStart(val));
                    databaseService.setSetting('autoScanOnStart', String(val));
                  }}
                  trackColor={{ false: colors.glassFillStrong, true: colors.accent }}
                  thumbColor={colors.textPrimary}
                />
              }
            />
            <SettingRow
              icon={<FolderMinus size={18} color={colors.textPrimary} />}
              badgeColor={palette.teal}
              title="Excluded Folders"
              value={`${excludedFolders.length}`}
              onPress={() => setExcludedModalVisible(true)}
              showDivider={false}
            />
          </GlassCard>
        </View>

        {/* About */}
        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
            ABOUT
          </Text>
          <GlassCard noPadding>
            <SettingRow
              icon={<Shield size={18} color={colors.textPrimary} />}
              badgeColor={palette.accent}
              title="Rosh Music Player"
              value="v1.0.0"
              showDivider={false}
            />
          </GlassCard>
        </View>
      </ScrollView>

      <GlassModal
        visible={excludedModalVisible}
        onClose={() => setExcludedModalVisible(false)}
      >
        <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
          Excluded Folders
        </Text>
        <Text style={[styles.modalBody, { color: colors.textSecondary }]}>
          {excludedFolders.length > 0
            ? excludedFolders.join('\n')
            : 'No folders are currently excluded from local music scans.'}
        </Text>
        <PrimaryButton
          title="Done"
          onPress={() => setExcludedModalVisible(false)}
        />
      </GlassModal>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sectionGap,
  },
  largeTitle: {
    ...typography.largeTitle,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
  },
  eyebrowText: {
    ...typography.caption,
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  group: {
    gap: spacing.sm,
  },
  groupTitle: {
    ...typography.caption,
    fontWeight: '600',
    letterSpacing: 0.8,
    paddingHorizontal: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    gap: spacing.cardGap,
  },
  rowDivider: {
    borderBottomWidth: 1,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: radii.thumbnail,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    ...typography.headline,
    flex: 1,
  },
  rowValue: {
    ...typography.body,
  },
  modalTitle: {
    ...typography.title,
    marginBottom: spacing.sm,
  },
  modalBody: {
    ...typography.body,
    marginBottom: spacing.lg,
  },
});

export default SettingsScreen;
