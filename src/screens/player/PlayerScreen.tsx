import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  View,
  Text,
  StyleSheet,
  Image,
  useWindowDimensions,
} from 'react-native';
import {
  ChevronDown,
  ChevronLeft,
  ListMusic,
  Heart,
  Music,
  MessageSquareQuote,
  Radio,
  MoreHorizontal,
  Check,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
} from 'lucide-react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setIsPlaying,
  setRepeatModeAction,
  setShuffle,
} from '../../store/slices/playerSlice';
import {
  NowPlayingStyleMode,
  updateAppearance,
} from '../../store/slices/settingsSlice';
import { toggleSongFavoriteInState } from '../../store/slices/librarySlice';
import audioService from '../../features/audio/audioService';
import databaseService from '../../database/databaseService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import GlassCard from '../../components/common/GlassCard';
import IconGlassButton from '../../components/common/IconGlassButton';
import PrimaryButton from '../../components/common/PrimaryButton';
import SegmentedGlass from '../../components/common/SegmentedGlass';
import ProgressBar from '../../components/player/ProgressBar';
import PlayerControls from '../../components/player/PlayerControls';
import WaterVolumeSlider from '../../components/player/WaterVolumeSlider';
import SleepTimerModal from '../../components/modals/SleepTimerModal';
import GlassBottomSheet from '../../components/modals/GlassBottomSheet';
import SongOptionsModal from '../../components/modals/SongOptionsModal';
import AddToPlaylistModal from '../../components/modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';
import { setPlaylists } from '../../store/slices/playlistSlice';
import WaterButton from '../../components/common/WaterButton';

/**
 * Unified Now Playing screen supporting 3 switchable UI styles (Section 5.13):
 * 1. Liquid Glass Classic (default)
 * 2. Full Art Fade (edge-to-edge art fading smoothly + horizontal swipe track change)
 * 3. Vinyl Disc (GPU-spinning vinyl record + animated tonearm + wide glass capsule)
 */
export const PlayerScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceMotion, appearance } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const currentSong = useAppSelector(state => state.player.currentSong);
  const isPlaying = useAppSelector(state => state.player.isPlaying);
  const position = useAppSelector(state => state.player.position);
  const duration = useAppSelector(state => state.player.duration) || 1;
  const isShuffle = useAppSelector(state => state.player.shuffle);
  const repeatMode = useAppSelector(state => state.player.repeatMode);
  const playlists = useAppSelector(state => state.playlists.playlists);

  const [sleepTimerVisible, setSleepTimerVisible] = useState(false);
  const [outputSheetVisible, setOutputSheetVisible] = useState(false);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [addToPlaylistVisible, setAddToPlaylistVisible] = useState(false);
  const [createPlaylistVisible, setCreatePlaylistVisible] = useState(false);
  const [volume, setVolume] = useState(1);
  const busyRef = useRef(false);

  const styleMode = appearance.nowPlayingStyle || 'classic';
  const discSize = Math.min(width * 0.74, height * 0.36, 290);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const tonearmAnim = useRef(new Animated.Value(isPlaying ? 1 : 0)).current;
  const parallaxX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion || styleMode !== 'vinylDisc' || !isPlaying) {
      return;
    }
    spinAnim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 12000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [isPlaying, reduceMotion, styleMode, spinAnim]);

  useEffect(() => {
    if (reduceMotion) {
      tonearmAnim.setValue(isPlaying ? 1 : 0);
      return;
    }
    Animated.spring(tonearmAnim, {
      toValue: isPlaying ? 1 : 0,
      useNativeDriver: true,
      tension: 120,
      friction: 14,
    }).start();
  }, [isPlaying, reduceMotion, tonearmAnim]);

  useEffect(() => {
    audioService.getVolume().then(v => setVolume(v));
  }, []);

  const dismissResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dy > 14 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dy > 64) {
            navigation.goBack();
          }
        },
      }),
    [navigation]
  );

  const horizontalSwipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 18 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderMove: (_evt, gesture) => {
          if (!reduceMotion) {
            parallaxX.setValue(Math.max(-36, Math.min(36, gesture.dx * 0.2)));
          }
        },
        onPanResponderRelease: (_evt, gesture) => {
          Animated.spring(parallaxX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          if (gesture.dx < -60) {
            audioService.skipToNext();
          } else if (gesture.dx > 60) {
            audioService.skipToPrevious();
          }
        },
      }),
    [reduceMotion, parallaxX]
  );

  if (!currentSong) {
    return (
      <ArtworkBackground style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No song is currently playing
        </Text>
        <PrimaryButton title="Back" onPress={() => navigation.goBack()} />
      </ArtworkBackground>
    );
  }

  const handlePlayPause = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      if (isPlaying) {
        await audioService.pause();
        dispatch(setIsPlaying(false));
      } else {
        await audioService.play();
        dispatch(setIsPlaying(true));
      }
    } finally {
      busyRef.current = false;
    }
  };

  const handleNext = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      await audioService.skipToNext();
    } finally {
      busyRef.current = false;
    }
  };

  const handlePrevious = async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    try {
      await audioService.skipToPrevious();
    } finally {
      busyRef.current = false;
    }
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

  const handleVolumeChange = async (ratio: number) => {
    setVolume(ratio);
    await audioService.setVolume(ratio);
  };

  const spinDeg = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const tonearmDeg = tonearmAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-22deg', '0deg'],
  });

  const renderBottomRow = () => (
    <View style={styles.bottomRow}>
      <WaterButton
        onPress={() => navigation.navigate('Lyrics')}
        haptic
        style={[
          styles.bottomActionPill,
          {
            backgroundColor: colors.glassFill,
            borderColor: colors.glassBorderDim,
          },
        ]}
      >
        <MessageSquareQuote size={18} color={colors.accent} />
        <Text style={[styles.bottomActionLabel, { color: colors.textPrimary }]}>
          Lyrics
        </Text>
      </WaterButton>
      <WaterButton
        onPress={() => setOutputSheetVisible(true)}
        haptic
        style={[
          styles.bottomActionPill,
          {
            backgroundColor: colors.glassFill,
            borderColor: colors.glassBorderDim,
          },
        ]}
      >
        <Radio size={18} color={colors.textPrimary} />
        <Text style={[styles.bottomActionLabel, { color: colors.textPrimary }]}>
          Output
        </Text>
      </WaterButton>
      <WaterButton
        onPress={() => navigation.navigate('Queue')}
        haptic
        style={[
          styles.bottomActionPill,
          {
            backgroundColor: colors.glassFill,
            borderColor: colors.glassBorderDim,
          },
        ]}
      >
        <ListMusic size={18} color={colors.textPrimary} />
        <Text style={[styles.bottomActionLabel, { color: colors.textPrimary }]}>
          Queue
        </Text>
      </WaterButton>
    </View>
  );

  const renderMetaRow = (centered = false) => (
    <View style={[styles.metaRow, centered && styles.metaRowCentered]}>
      <View style={[styles.titleArtistBox, centered && styles.centeredTextWrap]}>
        <Text
          style={[
            styles.songTitle,
            centered && styles.centeredText,
            { color: colors.textPrimary },
          ]}
          numberOfLines={1}
        >
          {currentSong.title}
        </Text>
        <Text
          style={[
            styles.artistName,
            centered && styles.centeredText,
            { color: colors.textSecondary },
          ]}
          numberOfLines={1}
        >
          {currentSong.artist}
        </Text>
      </View>
      <View style={styles.metaActions}>
        <IconGlassButton
          onPress={handleToggleFavorite}
          active={currentSong.isFavorite}
          accessibilityLabel="Toggle favorite"
          icon={
            <Heart
              size={20}
              color={currentSong.isFavorite ? colors.accent : colors.textPrimary}
              fill={currentSong.isFavorite ? colors.accent : 'transparent'}
            />
          }
        />
        <IconGlassButton
          onPress={() => setOptionsModalVisible(true)}
          accessibilityLabel="More song options"
          icon={<MoreHorizontal size={20} color={colors.textPrimary} />}
        />
      </View>
    </View>
  );

  return (
    <ArtworkBackground artworkUri={currentSong.artworkUri} style={styles.container}>
      {/* Style 1 (Classic Radial) & Style 2 (Full Art Fade) Top Artwork Backdrop */}
      {(styleMode === 'classic' || styleMode === 'fullArtFade') && (
        <View
          pointerEvents="none"
          style={StyleSheet.absoluteFillObject}
        >
          {currentSong.artworkUri ? (
            <Animated.Image
              source={{ uri: currentSong.artworkUri }}
              style={[
                styleMode === 'classic' ? styles.classicTopArt : styles.fullArtImage,
                { transform: [{ translateX: parallaxX }] },
              ]}
              resizeMode="cover"
            />
          ) : null}
          <Svg
            width="100%"
            height="100%"
            style={StyleSheet.absoluteFillObject}
            preserveAspectRatio="none"
          >
            <Defs>
              <LinearGradient id="fullArtFadeGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.background} stopOpacity="0.45" />
                <Stop offset="0.18" stopColor={colors.background} stopOpacity="0" />
                <Stop
                  offset={styleMode === 'classic' ? '0.32' : '0.46'}
                  stopColor={colors.background}
                  stopOpacity="0"
                />
                <Stop
                  offset={styleMode === 'classic' ? '0.52' : '0.72'}
                  stopColor={colors.background}
                  stopOpacity="0.92"
                />
                <Stop
                  offset={styleMode === 'classic' ? '0.60' : '0.84'}
                  stopColor={colors.background}
                  stopOpacity="1"
                />
                <Stop offset="1" stopColor={colors.background} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#fullArtFadeGrad)" />
          </Svg>
        </View>
      )}

      <View
        style={[
          styles.inner,
          {
            paddingTop: insets.top + spacing.sm,
            paddingBottom: insets.bottom + spacing.md,
          },
        ]}
      >
        {/* Top Bar / Drag Handle + Stitch Style Switcher */}
        {styleMode === 'classic' || styleMode === 'fullArtFade' ? (
          <View {...dismissResponder.panHandlers} style={styles.fullArtTopBar}>
            <IconGlassButton
              onPress={() => navigation.goBack()}
              accessibilityLabel="Dismiss Now Playing"
              icon={
                styleMode === 'classic' ? (
                  <ChevronLeft size={20} color={colors.textPrimary} />
                ) : (
                  <ChevronDown size={20} color={colors.textPrimary} />
                )
              }
            />
            <IconGlassButton
              onPress={() => setOptionsModalVisible(true)}
              accessibilityLabel="More options"
              icon={<MoreHorizontal size={20} color={colors.textPrimary} />}
            />
          </View>
        ) : (
          <View {...dismissResponder.panHandlers} style={styles.dragZone}>
            <View style={[styles.dragHandle, { backgroundColor: colors.textTertiary }]} />
          </View>
        )}

        <View style={styles.styleSwitcherWrap}>
          <SegmentedGlass<NowPlayingStyleMode>
            options={[
              { key: 'classic', label: 'Classic' },
              { key: 'fullArtFade', label: 'Full Art' },
              { key: 'vinylDisc', label: 'Vinyl 33⅓' },
            ]}
            selectedKey={styleMode}
            onSelect={nextStyle => {
              dispatch(updateAppearance({ nowPlayingStyle: nextStyle }));
              databaseService.setSetting(
                'appearance',
                JSON.stringify({ ...appearance, nowPlayingStyle: nextStyle })
              );
            }}
          />
        </View>

        {/* Center Visual: Classic / Full Art Fade / Vinyl Disc */}
        {styleMode === 'fullArtFade' ? (
          <View
            {...horizontalSwipeResponder.panHandlers}
            style={styles.fullArtSwipeSpacer}
          />
        ) : styleMode === 'vinylDisc' ? (
          <View style={styles.artworkSection}>
            <View style={styles.vinylStage}>
              <Animated.View
                style={[
                  styles.vinylDisc,
                  shadows.artwork,
                  {
                    width: discSize,
                    height: discSize,
                    backgroundColor: colors.backgroundElevated,
                    borderColor: colors.glassBorderLight,
                    transform: [{ rotate: spinDeg }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.vinylGrooveOuter,
                    { borderColor: colors.glassBorderDim },
                  ]}
                />
                <View
                  style={[
                    styles.vinylLabel,
                    {
                      width: discSize * 0.48,
                      height: discSize * 0.48,
                      backgroundColor: colors.glassFillStrong,
                      borderColor: colors.glassBorderLight,
                    },
                  ]}
                >
                  {currentSong.artworkUri ? (
                    <Image
                      source={{ uri: currentSong.artworkUri }}
                      style={styles.artworkImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Music size={42} color={colors.textSecondary} />
                  )}
                </View>
                <View
                  style={[
                    styles.vinylSpindle,
                    { backgroundColor: colors.background },
                  ]}
                />
              </Animated.View>

              {/* Animated Tonearm */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.tonearmPivot,
                  {
                    backgroundColor: colors.glassFillStrong,
                    borderColor: colors.glassBorderLight,
                    transform: [{ rotate: tonearmDeg }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.tonearmBar,
                    { backgroundColor: colors.textSecondary },
                  ]}
                />
              </Animated.View>
            </View>
          </View>
        ) : (
          <View
            {...horizontalSwipeResponder.panHandlers}
            style={styles.classicTopSpacer}
          />
        )}

        {/* Meta + Controls */}
        {styleMode === 'classic' ? (
          <View style={styles.radialStage}>
            <View style={styles.radialTitleWrap}>
              <Text style={[styles.radialTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {currentSong.title}
              </Text>
              <Text style={[styles.radialArtist, { color: colors.textSecondary }]} numberOfLines={1}>
                {currentSong.artist}
              </Text>
            </View>

            {/* Curved SVG Progress Arc (exact de Casteljau sub-curve) */}
            {(() => {
              const arcW = Math.min(width - 40, 320);
              const arcH = 64;
              const startX = 14;
              const endX = arcW - 14;
              const midX = arcW / 2;
              const baseY = 52;
              const ctrlY = -4;
              const t = duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;
              const subCtrlX = (1 - t) * startX + t * midX;
              const subCtrlY = (1 - t) * baseY + t * ctrlY;
              const dotX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * midX + t * t * endX;
              const dotY = (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * ctrlY + t * t * baseY;
              const formatSec = (s: number) => {
                const m = Math.floor(s / 60);
                const r = Math.floor(s % 60);
                return `${m}:${r < 10 ? '0' : ''}${r}`;
              };
              const seekFromX = (x: number) => {
                const clamped = Math.min(endX, Math.max(startX, x));
                const ratio = (clamped - startX) / (endX - startX);
                handleSeek(ratio * duration);
              };
              return (
                <View
                  style={styles.arcWrap}
                  onStartShouldSetResponder={() => true}
                  onMoveShouldSetResponder={() => true}
                  onResponderMove={e => seekFromX(e.nativeEvent.locationX)}
                  onResponderRelease={e => seekFromX(e.nativeEvent.locationX)}
                >
                  <Svg width={arcW} height={arcH}>
                    <Path
                      d={`M ${startX} ${baseY} Q ${midX} ${ctrlY} ${endX} ${baseY}`}
                      stroke={colors.glassBorderLight}
                      strokeWidth={3}
                      fill="none"
                      strokeLinecap="round"
                    />
                    {t > 0.005 && (
                      <Path
                        d={`M ${startX} ${baseY} Q ${subCtrlX} ${subCtrlY} ${dotX} ${dotY}`}
                        stroke={colors.accent}
                        strokeWidth={3.5}
                        fill="none"
                        strokeLinecap="round"
                      />
                    )}
                    <Circle cx={dotX} cy={dotY} r={10} fill={colors.accentSoft} />
                    <Circle cx={dotX} cy={dotY} r={6} fill={colors.textPrimary} />
                  </Svg>
                  <View style={styles.arcMetaCenter}>
                    <WaterButton
                      onPress={handleToggleFavorite}
                      haptic
                      accessibilityLabel="Toggle favorite"
                      style={styles.arcHeartBtn}
                    >
                      <Heart
                        size={18}
                        color={currentSong.isFavorite ? colors.accent : colors.textSecondary}
                        fill={currentSong.isFavorite ? colors.accent : 'transparent'}
                      />
                    </WaterButton>
                    <Text style={[styles.arcTimeText, { color: colors.textSecondary }]}>
                      {formatSec(position)} / {formatSec(duration)}
                    </Text>
                  </View>
                </View>
              );
            })()}

            {/* Radial Shuffle / Repeat + Glowing Lime Play Orb */}
            <View style={styles.radialControlsRow}>
              <IconGlassButton
                onPress={handleToggleShuffle}
                active={isShuffle}
                accessibilityLabel="Shuffle"
                icon={
                  <Shuffle
                    size={18}
                    color={isShuffle ? colors.accent : colors.textSecondary}
                  />
                }
              />
              <WaterButton
                onPress={handlePrevious}
                haptic
                accessibilityLabel="Previous track"
                style={styles.radialSkipBtn}
              >
                <SkipBack size={24} color={colors.textPrimary} fill={colors.textPrimary} />
              </WaterButton>

              <View
                style={[
                  styles.orbOuterRing,
                  {
                    borderColor: colors.accentSoft,
                    backgroundColor: colors.accentSoft,
                  },
                ]}
              >
                <WaterButton
                  onPress={handlePlayPause}
                  haptic
                  accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
                  style={[
                    styles.limePlayOrb,
                    shadows.accentGlow,
                    { backgroundColor: colors.accent, shadowColor: colors.accent },
                  ]}
                >
                  {isPlaying ? (
                    <Pause size={28} color={colors.onAccent} fill={colors.onAccent} />
                  ) : (
                    <Play size={28} color={colors.onAccent} fill={colors.onAccent} />
                  )}
                </WaterButton>
              </View>

              <WaterButton
                onPress={handleNext}
                haptic
                accessibilityLabel="Next track"
                style={styles.radialSkipBtn}
              >
                <SkipForward size={24} color={colors.textPrimary} fill={colors.textPrimary} />
              </WaterButton>
              <IconGlassButton
                onPress={handleCycleRepeat}
                active={repeatMode !== 'off'}
                accessibilityLabel="Repeat mode"
                icon={
                  repeatMode === 'one' ? (
                    <Repeat1 size={18} color={colors.accent} />
                  ) : (
                    <Repeat
                      size={18}
                      color={repeatMode !== 'off' ? colors.accent : colors.textSecondary}
                    />
                  )
                }
              />
            </View>

            {renderBottomRow()}
          </View>
        ) : styleMode === 'vinylDisc' ? (
          <>
            {renderMetaRow(true)}
            <ProgressBar
              position={position}
              duration={duration}
              isPlaying={isPlaying}
              onSeek={handleSeek}
            />
            <View style={styles.panelHost}>
              <GlassCard noPadding style={styles.vinylCapsule}>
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
              </GlassCard>
            </View>
            <WaterVolumeSlider
              volume={volume}
              isPlaying={isPlaying}
              onChangeVolume={handleVolumeChange}
            />
            {renderBottomRow()}
          </>
        ) : (
          <View style={styles.fullArtLower}>
            {renderMetaRow(false)}
            <ProgressBar
              position={position}
              duration={duration}
              isPlaying={isPlaying}
              onSeek={handleSeek}
            />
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
            <WaterVolumeSlider
              volume={volume}
              isPlaying={isPlaying}
              onChangeVolume={handleVolumeChange}
            />
            {renderBottomRow()}
          </View>
        )}
      </View>

      <SleepTimerModal
        visible={sleepTimerVisible}
        onClose={() => setSleepTimerVisible(false)}
      />

      <GlassBottomSheet
        visible={outputSheetVisible}
        onClose={() => setOutputSheetVisible(false)}
      >
        <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Audio Output</Text>
        <WaterButton
          onPress={() => setOutputSheetVisible(false)}
          style={[styles.outputRow, { backgroundColor: colors.glassFill }]}
        >
          <Radio size={20} color={colors.accent} />
          <View style={styles.outputMeta}>
            <Text style={[styles.outputName, { color: colors.textPrimary }]}>
              This Device
            </Text>
            <Text style={[styles.outputSub, { color: colors.textSecondary }]}>
              Active playback route
            </Text>
          </View>
          <Check size={18} color={colors.accent} />
        </WaterButton>
      </GlassBottomSheet>

      <SongOptionsModal
        visible={optionsModalVisible}
        song={currentSong}
        onClose={() => setOptionsModalVisible(false)}
        onPlayNext={() => audioService.playNext(currentSong)}
        onAddToQueue={() => audioService.addToQueue(currentSong)}
        onAddToPlaylist={() => setAddToPlaylistVisible(true)}
        onToggleFavorite={handleToggleFavorite}
        onGoToAlbum={() =>
          navigation.navigate('AlbumDetail', {
            albumId: currentSong.albumId || currentSong.album,
            title: currentSong.album,
          })
        }
        onGoToArtist={() =>
          navigation.navigate('ArtistDetail', {
            artistId: currentSong.artistId || currentSong.artist,
            name: currentSong.artist,
          })
        }
      />

      <AddToPlaylistModal
        visible={addToPlaylistVisible}
        song={currentSong}
        playlists={playlists}
        onClose={() => setAddToPlaylistVisible(false)}
        onSelectPlaylist={async pid => {
          await databaseService.addSongToPlaylist(pid, currentSong.id);
          dispatch(setPlaylists(await databaseService.getAllPlaylists()));
        }}
        onCreateNewPlaylist={() => setCreatePlaylistVisible(true)}
      />

      <CreatePlaylistModal
        visible={createPlaylistVisible}
        onClose={() => setCreatePlaylistVisible(false)}
        onCreate={async plName => {
          const pl = await databaseService.createPlaylist(plName);
          await databaseService.addSongToPlaylist(pl.id, currentSong.id);
          dispatch(setPlaylists(await databaseService.getAllPlaylists()));
        }}
      />
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  emptyText: {
    ...typography.headline,
  },
  dragZone: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  dragHandle: {
    width: 40,
    height: 5,
    borderRadius: radii.pill,
  },
  styleSwitcherWrap: {
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  fullArtTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
  },
  fullArtImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '82%',
  },
  classicTopArt: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '62%',
  },
  classicTopSpacer: {
    flex: 1,
  },
  radialStage: {
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xs,
    gap: spacing.md,
  },
  radialTitleWrap: {
    alignItems: 'center',
    gap: 2,
  },
  radialTitle: {
    ...typography.title,
    textAlign: 'center',
  },
  radialArtist: {
    ...typography.body,
    textAlign: 'center',
  },
  arcWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  arcMetaCenter: {
    alignItems: 'center',
    marginTop: -spacing.sm,
    gap: 4,
  },
  arcHeartBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arcTimeText: {
    ...typography.caption,
    fontVariant: ['tabular-nums'],
  },
  radialControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  radialSkipBtn: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbOuterRing: {
    width: 92,
    height: 92,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limePlayOrb: {
    width: 72,
    height: 72,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullArtSwipeSpacer: {
    flex: 1,
  },
  fullArtLower: {
    gap: spacing.xs,
  },
  artworkSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  artworkFrame: {
    borderRadius: radii.artwork,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  vinylStage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylDisc: {
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  vinylGrooveOuter: {
    ...StyleSheet.absoluteFillObject,
    margin: 18,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  vinylLabel: {
    borderRadius: radii.pill,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylSpindle: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: radii.pill,
  },
  tonearmPivot: {
    position: 'absolute',
    top: 4,
    right: -12,
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  tonearmBar: {
    width: 4,
    height: 86,
    borderRadius: radii.pill,
    marginTop: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    marginBottom: spacing.xs,
  },
  metaRowCentered: {
    flexDirection: 'column',
    gap: spacing.sm,
  },
  titleArtistBox: {
    flex: 1,
    marginRight: spacing.cardGap,
  },
  centeredTextWrap: {
    marginRight: 0,
    alignItems: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
  songTitle: {
    ...typography.title,
  },
  artistName: {
    ...typography.headline,
    fontWeight: '400',
    marginTop: 2,
  },
  metaActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  panelHost: {
    paddingHorizontal: spacing.screenPadding,
  },
  controlsPanel: {
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  vinylCapsule: {
    borderRadius: radii.pill,
    paddingVertical: spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingTop: spacing.xs,
    gap: spacing.sm,
  },
  bottomActionPill: {
    flex: 1,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  bottomActionLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  sheetTitle: {
    ...typography.title,
    marginBottom: spacing.md,
  },
  outputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    gap: spacing.cardGap,
  },
  outputMeta: {
    flex: 1,
  },
  outputName: {
    ...typography.headline,
  },
  outputSub: {
    ...typography.caption,
  },
});

export default PlayerScreen;
