import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Settings, Play, Shuffle, Disc3, BarChart2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { useScrollNav } from '../../theme/scrollNavContext';
import { StaggerReveal } from '../../theme/motion';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import { Song } from '../../types';
import audioService from '../../features/audio/audioService';
import { setCurrentSong, setIsPlaying, setQueue, setShuffle } from '../../store/slices/playerSlice';
import databaseService from '../../database/databaseService';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import IconGlassButton from '../../components/common/IconGlassButton';
import PrimaryButton from '../../components/common/PrimaryButton';
import GlassButton from '../../components/common/GlassButton';
import SectionHeader from '../../components/common/SectionHeader';
import AlbumCard from '../../components/cards/AlbumCard';
import PlaylistCard from '../../components/cards/PlaylistCard';
import WaterButton from '../../components/common/WaterButton';

const getGreeting = (): string => {
  const hr = new Date().getHours();
  if (hr < 12) {
    return 'Good morning';
  }
  if (hr < 17) {
    return 'Good afternoon';
  }
  return 'Good evening';
};

export const HomeScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors, reduceTransparency } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollNav = useScrollNav();

  const songs = useAppSelector(state => state.library.songs);
  const albums = useAppSelector(state => state.library.albums);
  const playlists = useAppSelector(state => state.playlists.playlists);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const [recentAlbumTitles, setRecentAlbumTitles] = useState<string[]>([]);

  useEffect(() => {
    databaseService
      .getRecentHistory(20)
      .then(historySongs => {
        const titles = Array.from(
          new Set(historySongs.map(s => s.album).filter(Boolean))
        );
        setRecentAlbumTitles(titles);
      })
      .catch(() => {});
  }, [currentSong?.id]);

  const featuredWidth = Math.min(width * 0.85, 360);

  const handlePlaySong = useCallback(
    async (song: Song, songList: Song[]) => {
      dispatch(setCurrentSong(song));
      dispatch(setIsPlaying(true));
      dispatch(
        setQueue({
          songs: songList,
          startIndex: Math.max(0, songList.findIndex(s => s.id === song.id)),
        })
      );
      await audioService.playSong(song, songList);
    },
    [dispatch]
  );

  const handleShuffleAll = useCallback(async () => {
    if (songs.length === 0) {
      return;
    }
    const randomIndex = Math.floor(Math.random() * songs.length);
    const firstSong = songs[randomIndex];
    await audioService.setShuffleEnabled(true);
    dispatch(setShuffle(true));
    await handlePlaySong(firstSong, songs);
  }, [songs, dispatch, handlePlaySong]);

  const recentlyPlayedAlbums = useMemo(() => {
    if (recentAlbumTitles.length > 0) {
      const matched = recentAlbumTitles
        .map(t => albums.find(a => a.title === t))
        .filter((a): a is NonNullable<typeof a> => Boolean(a));
      if (matched.length > 0) {
        return matched.slice(0, 10);
      }
    }
    return albums.slice(0, 10);
  }, [albums, recentAlbumTitles]);
  const recentlyAddedAlbums = useMemo(() => [...albums].reverse().slice(0, 10), [albums]);
  const featuredCollections = useMemo(() => {
    const favSongs = songs.filter(s => s.isFavorite);
    return [
      {
        id: 'personal-mix',
        eyebrow: 'MADE FOR YOU',
        title: 'Personal Mix',
        subtitle: `${songs.length} tracks • ${albums.length} albums`,
        artworkUri: currentSong?.artworkUri || songs[0]?.artworkUri,
        onPlay: () => {
          if (songs.length > 0) {
            handlePlaySong(songs[0], songs);
          }
        },
        onShuffle: handleShuffleAll,
      },
      {
        id: 'favorites-mix',
        eyebrow: 'YOUR FAVORITES',
        title: 'Loved Tracks',
        subtitle: `${favSongs.length} favorite songs`,
        artworkUri: favSongs[0]?.artworkUri || albums[0]?.artworkUri,
        onPlay: () => {
          if (favSongs.length > 0) {
            handlePlaySong(favSongs[0], favSongs);
          } else if (songs.length > 0) {
            handlePlaySong(songs[0], songs);
          }
        },
        onShuffle: handleShuffleAll,
      },
    ];
  }, [songs, albums, currentSong, handlePlaySong, handleShuffleAll]);

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <StitchTopBar
        title="Home"
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + spacing.floatingBottomClearance,
          },
        ]}
        onScroll={scrollNav?.handleScroll}
        scrollEventThrottle={16}
      >
        {/* 1. Stitch Top Header + Greeting + Lossless Pill + Settings */}
        <StaggerReveal index={0} style={styles.topHeader}>
          <View>
            <View style={styles.greetingRow}>
              <View style={[styles.greetingDot, { backgroundColor: colors.accent }]} />
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                {getGreeting().toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.largeTitle, { color: colors.textPrimary }]}>
              Home
            </Text>
          </View>
          <View style={styles.headerRight}>
            <View
              style={[
                styles.losslessPill,
                {
                  backgroundColor: colors.glassFill,
                  borderColor: colors.glassBorderLight,
                },
              ]}
            >
              <BarChart2 size={14} color={colors.textPrimary} />
              <Text style={[styles.losslessText, { color: colors.textPrimary }]}>
                Lossless
              </Text>
            </View>
            <IconGlassButton
              onPress={() => navigation.navigate('SettingsTab')}
              accessibilityLabel="Open Settings"
              icon={<Settings size={20} color={colors.textPrimary} />}
            />
          </View>
        </StaggerReveal>

        {/* Quick Action Pills: Infinity Station + Shuffle Favorites */}
        <StaggerReveal index={1} style={styles.quickPillsRow}>
          <PrimaryButton
            title="Infinity Station"
            icon={<Play size={16} color={colors.textPrimary} fill={colors.textPrimary} />}
            onPress={() => {
              if (songs.length > 0) {
                handlePlaySong(songs[0], songs);
              }
            }}
            style={styles.quickPillBtn}
          />
          <GlassButton onPress={handleShuffleAll} style={styles.quickPillBtn}>
            <Shuffle size={16} color={colors.textPrimary} />
            <Text style={[styles.glassBtnLabel, { color: colors.textPrimary }]}>
              Shuffle All
            </Text>
          </GlassButton>
        </StaggerReveal>

        {/* 2. Recently Played */}
        {recentlyPlayedAlbums.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Recently Played"
              actionText="See All"
              onActionPress={() => navigation.navigate('LibraryTab')}
            />
            <FlatList
              horizontal
              data={recentlyPlayedAlbums}
              keyExtractor={item => `rp-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => (
                <AlbumCard
                  album={item}
                  onPress={() =>
                    navigation.navigate('AlbumDetail', {
                      albumId: item.id,
                      title: item.title,
                    })
                  }
                  onPlayPress={async () => {
                    const albumSongs = await databaseService.getSongsByAlbum(item.title);
                    if (albumSongs.length > 0) {
                      handlePlaySong(albumSongs[0], albumSongs);
                    }
                  }}
                />
              )}
            />
          </View>
        )}

        {/* 3. Made For You (Stitch Tall Featured Cards) */}
        <StaggerReveal index={2} style={styles.section}>
          <SectionHeader title="Made For You" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            decelerationRate="fast"
            snapToInterval={featuredWidth + spacing.cardGap}
          >
            {featuredCollections.map(card => (
              <WaterButton
                key={card.id}
                onPress={card.onPlay}
                style={[
                  styles.featuredCard,
                  shadows.artwork,
                  {
                    width: featuredWidth,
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
                {card.artworkUri ? (
                  <Image source={{ uri: card.artworkUri }} style={styles.featuredArtwork} />
                ) : (
                  <View style={[styles.featuredPlaceholder, { backgroundColor: colors.accentSoft }]}>
                    <Disc3 size={64} color={colors.accent} />
                  </View>
                )}
                <View
                  pointerEvents="none"
                  style={[styles.featuredScrim, { backgroundColor: colors.scrimMedium }]}
                />
                <View style={styles.featuredTopRow}>
                  <View
                    style={[
                      styles.featuredTagPill,
                      {
                        backgroundColor: colors.glassFillStrong,
                        borderColor: colors.glassBorderLight,
                      },
                    ]}
                  >
                    <View style={[styles.greetingDot, { backgroundColor: colors.accent }]} />
                    <Text style={[styles.featuredEyebrow, { color: colors.textPrimary }]}>
                      {card.eyebrow}
                    </Text>
                  </View>
                </View>
                <View style={styles.featuredContent}>
                  <View style={styles.featuredBottomRow}>
                    <View style={styles.featuredMeta}>
                      <Text style={[styles.featuredTitle, { color: colors.textPrimary }]}>
                        {card.title}
                      </Text>
                      <Text
                        style={[styles.featuredSubtitle, { color: colors.textSecondary }]}
                        numberOfLines={1}
                      >
                        {card.subtitle}
                      </Text>
                    </View>
                    <WaterButton
                      onPress={card.onPlay}
                      haptic
                      accessibilityLabel={`Play ${card.title}`}
                      style={[
                        styles.featuredPlayCircle,
                        shadows.accentGlow,
                        { backgroundColor: colors.textPrimary },
                      ]}
                    >
                      <Play
                        size={22}
                        color={colors.background}
                        fill={colors.background}
                      />
                    </WaterButton>
                  </View>
                </View>
              </WaterButton>
            ))}
          </ScrollView>
        </StaggerReveal>

        {/* 4. Recently Added (Stitch 2-Column Grid) */}
        {recentlyAddedAlbums.length > 0 && (
          <StaggerReveal index={4} style={styles.section}>
            <SectionHeader
              title="Recently Added"
              actionText="See All"
              onActionPress={() =>
                navigation.navigate('LibraryTab', { initialSegment: 'albums' })
              }
            />
            <View style={styles.recentGrid}>
              {recentlyAddedAlbums.slice(0, 4).map(item => (
                <View key={`ra-${item.id}`} style={styles.recentGridCell}>
                  <AlbumCard
                    album={item}
                    size={Math.floor(
                      (width - spacing.screenPadding * 2 - spacing.cardGap) / 2
                    )}
                    noMargin
                    onPress={() =>
                      navigation.navigate('AlbumDetail', {
                        albumId: item.id,
                        title: item.title,
                      })
                    }
                    onPlayPress={async () => {
                      const albumSongs = await databaseService.getSongsByAlbum(
                        item.title
                      );
                      if (albumSongs.length > 0) {
                        handlePlaySong(albumSongs[0], albumSongs);
                      }
                    }}
                  />
                </View>
              ))}
            </View>
          </StaggerReveal>
        )}

        {/* 5. Favorite Playlists (Stitch Wide Cards) */}
        {playlists.length > 0 && (
          <StaggerReveal index={5} style={styles.section}>
            <SectionHeader
              title="Favorite Playlists"
              actionText="Explore"
              onActionPress={() => navigation.navigate('Playlists')}
            />
            {playlists.slice(0, 4).map(item => (
              <PlaylistCard
                key={`pl-${item.id}`}
                playlist={item}
                variant="row"
                onPress={() =>
                  navigation.navigate('PlaylistDetail', {
                    playlistId: item.id,
                    name: item.name,
                  })
                }
              />
            ))}
          </StaggerReveal>
        )}
      </ScrollView>
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    gap: spacing.sectionGap,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  greetingDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
  },
  greeting: {
    ...typography.caption,
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  losslessPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm + 4,
    height: 36,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  losslessText: {
    ...typography.caption,
    fontWeight: '600',
  },
  quickPillsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.cardGap,
  },
  quickPillBtn: {
    flex: 1,
    height: 44,
  },
  largeTitle: {
    ...typography.largeTitle,
  },
  section: {
    gap: spacing.sm,
  },
  horizontalList: {
    paddingHorizontal: spacing.screenPadding,
  },
  recentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.screenPadding,
    justifyContent: 'space-between',
    gap: spacing.cardGap,
  },
  recentGridCell: {
    marginBottom: spacing.xs,
  },
  featuredCard: {
    height: 300,
    borderRadius: radii.largeCard,
    borderWidth: 1,
    overflow: 'hidden',
    marginRight: spacing.cardGap,
    position: 'relative',
    justifyContent: 'space-between',
  },
  featuredTopRow: {
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  featuredArtwork: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  featuredPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  featuredContent: {
    padding: spacing.screenPadding,
  },
  featuredBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.cardGap,
  },
  featuredMeta: {
    flex: 1,
  },
  featuredPlayCircle: {
    width: 52,
    height: 52,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredEyebrow: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  featuredTitle: {
    ...typography.title,
  },
  featuredSubtitle: {
    ...typography.body,
    marginTop: 2,
  },
  glassBtnLabel: {
    ...typography.bodySemibold,
  },
});

export default HomeScreen;
