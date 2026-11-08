import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
} from 'react-native';
import {
  ChevronDown,
  ListMusic,
  Sliders,
  Moon,
  Heart,
  Music,
} from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setIsPlaying,
  setRepeatModeAction,
  setShuffle,
} from '../../store/slices/playerSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import ProgressBar from '../../components/player/ProgressBar';
import PlayerControls from '../../components/player/PlayerControls';
import SleepTimerModal from '../../components/modals/SleepTimerModal';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = width - 64;

export const PlayerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 1;
  const isShuffle = useAppSelector(state => state.player.shuffle);
  const repeatMode = useAppSelector(state => state.player.repeatMode);
  const sleepTimer = useAppSelector(state => state.player.sleepTimer);

  const [sleepTimerVisible, setSleepTimerVisible] = useState(false);

  if (!currentSong) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No song is currently playing</Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handlePlayPause = async () => {
    if (isPlaying) {
      await audioService.pause();
      dispatch(setIsPlaying(false));
    } else {
      await audioService.play();
      dispatch(setIsPlaying(true));
    }
  };

  const handleNext = async () => {
    await audioService.skipToNext();
  };

  const handlePrevious = async () => {
    await audioService.skipToPrevious();
  };

  const handleToggleShuffle = async () => {
    const nextVal = await audioService.toggleShuffle();
    dispatch(setShuffle(nextVal));
  };

  const handleCycleRepeat = async () => {
    const modes: ('off' | 'all' | 'one')[] = ['off', 'all', 'one'];
    const nextIdx = (modes.indexOf(repeatMode) + 1) % modes.length;
    const nextMode = modes[nextIdx];
    await audioService.setRepeatMode(nextMode);
    dispatch(setRepeatModeAction(nextMode));
  };

  const handleToggleFavorite = async () => {
    await databaseService.toggleFavorite(currentSong.id);
    dispatch(toggleSongFavoriteInState(currentSong.id));
  };

  const handleSeek = async (seconds: number) => {
    await audioService.seekTo(seconds);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
          style={styles.iconCircle}
        >
          <ChevronDown size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.playingFrom}>PLAYING FROM</Text>
          <Text style={styles.albumName} numberOfLines={1}>
            {currentSong.album || 'Local Music'}
          </Text>
        </View>

        <View style={styles.topActions}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setSleepTimerVisible(true)}
            style={[
              styles.iconCircle,
              sleepTimer.isActive && styles.activeTimerCircle,
            ]}
          >
            <Moon
              size={20}
              color={sleepTimer.isActive ? colors.secondary : colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Large Album Artwork */}
      <View style={styles.artworkSection}>
        <View style={styles.artworkFrame}>
          {currentSong.artworkUri ? (
            <Image
              source={{ uri: currentSong.artworkUri }}
              style={styles.artworkImage}
            />
          ) : (
            <View style={styles.placeholderArtwork}>
              <Music size={72} color={colors.primaryLight} />
            </View>
          )}
        </View>
      </View>

      {/* Song Details & Favorite */}
      <View style={styles.metaSection}>
        <View style={styles.titleArtistBox}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {currentSong.title}
          </Text>
          <Text style={styles.artistName} numberOfLines={1}>
            {currentSong.artist}
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleToggleFavorite}
          style={styles.favoriteButton}
        >
          <Heart
            size={24}
            color={currentSong.isFavorite ? colors.accentRose : colors.textMuted}
            fill={currentSong.isFavorite ? colors.accentRose : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      {/* Scrubber Progress Bar */}
      <ProgressBar
        position={position}
        duration={duration}
        onSeek={handleSeek}
      />

      {/* Main Playback Controls */}
      <PlayerControls
        isPlaying={isPlaying}
        isShuffle={isShuffle}
        repeatMode={repeatMode}
        onPlayPause={handlePlayPause}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onToggleShuffle={handleToggleShuffle}
        onCycleRepeat={handleCycleRepeat}
      />

      {/* Bottom Auxiliary Bar: Equalizer & Queue */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Equalizer')}
          style={styles.auxPill}
        >
          <Sliders size={18} color={colors.textSecondary} />
          <Text style={styles.auxPillText}>Equalizer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Queue')}
          style={styles.auxPill}
        >
          <ListMusic size={18} color={colors.textSecondary} />
          <Text style={styles.auxPillText}>Queue</Text>
        </TouchableOpacity>
      </View>

      <SleepTimerModal
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 16,
    marginBottom: 16,
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.primary,
    borderRadius: 20,
  },
  backBtnText: {
    color: '#FFF',
    fontWeight: '700',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 12,
  },
  playingFrom: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.5,
  },
  albumName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTimerCircle: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
  },
  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  artworkFrame: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  artworkImage: {
    width: '100%',
    height: '100%',
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  metaSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
  },
  titleArtistBox: {
    flex: 1,
    marginRight: 16,
  },
  songTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  artistName: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  favoriteButton: {
    padding: 8,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 16,
  },
  auxPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  auxPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginLeft: 8,
  },
});

export default PlayerScreen;

