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
import {
  ArrowRight,
  Bell,
  Disc3,
  Music,
  Play,
  Sliders,
} from 'lucide-react-native';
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
import IconGlassButton from '../../components/common/IconGlassButton';
import SectionHeader from '../../components/common/SectionHeader';
import AlbumCard from '../../components/cards/AlbumCard';
import PlaylistCard from '../../components/cards/PlaylistCard';
import WaterButton from '../../components/common/WaterButton';

const APP_AVATAR = require('../../../Appicon.png');

type CategoryKey = 'all' | 'favorites' | 'recent' | 'albums' | 'artists' | 'playlists';

const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'favorites', label: 'Favorites' },
  { key: 'recent', label: 'Recent' },
  { key: 'albums', label: 'Albums' },
  { key: 'artists', label: 'Artists' },
  { key: 'playlists', label: 'Playlists' },
];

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
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');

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

  const popularSongs = useMemo(() => {
    if (activeCategory === 'favorites') {
      const favs = songs.filter(s => s.isFavorite);
      return favs.length > 0 ? favs.slice(0, 12) : songs.slice(0, 12);
    }
    if (activeCategory === 'recent') {
      return [...songs].reverse().slice(0, 12);
    }
    return songs.slice(0, 12);
  }, [songs, activeCategory]);

  const handleCategoryPress = (key: CategoryKey) => {
    if (key === 'albums') {
      navigation.navigate('LibraryTab', { initialSegment: 'albums' });
      return;
    }
    if (key === 'artists') {
      navigation.navigate('LibraryTab', { initialSegment: 'artists' });
      return;
    }
    if (key === 'playlists') {
      navigation.navigate('Playlists');
      return;
    }
    setActiveCategory(key);
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + spacing.md,
            paddingBottom: insets.bottom + spacing.floatingBottomClearance,
          },
        ]}
        onScroll={scrollNav?.handleScroll}
        scrollEventThrottle={16}
      >
        {/* 1. TuneHive-style Profile Avatar + Greeting + Bell / Appearance */}
        <StaggerReveal index={0} style={styles.topHeader}>
          <View style={styles.profileLeft}>
            <View
              style={[
                styles.avatarWrap,
                {
                  borderColor: colors.accent,
                  backgroundColor: colors.glassFill,
                },
              ]}
            >
              <Image
                source={currentSong?.artworkUri ? { uri: currentSong.artworkUri } : APP_AVATAR}
                style={styles.avatarImg}
              />
            </View>
            <View>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                {getGreeting()}!
              </Text>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                Rosh Listener
              </Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <IconGlassButton
              onPress={() => navigation.navigate('Queue')}
              accessibilityLabel="Open Queue"
              icon={<Bell size={19} color={colors.textPrimary} />}
            />
            <IconGlassButton
              onPress={() => navigation.navigate('Appearance')}
              accessibilityLabel="Appearance Customization"
              icon={<Sliders size={19} color={colors.textPrimary} />}
            />
          </View>
        </StaggerReveal>

        {/* 2. Select Categories */}
        <StaggerReveal index={1} style={styles.section}>
          <Text style={[styles.sectionTitleOnly, { color: colors.textPrimary }]}>
            Select Categories
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {CATEGORIES.map(cat => {
              const selected = activeCategory === cat.key;
              return (
                <WaterButton
                  key={cat.key}
                  onPress={() => handleCategoryPress(cat.key)}
                  haptic
                  style={[
                    styles.categoryChip,
                    selected
                      ? {
                          backgroundColor: colors.accent,
                          borderColor: colors.accent,
                        }
                      : {
                          backgroundColor: colors.glassFill,
                          borderColor: colors.glassBorderLight,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: selected ? colors.onAccent : colors.textPrimary },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </WaterButton>
              );
            })}
          </ScrollView>
        </StaggerReveal>

        {/* 3. Popular Songs */}
        {popularSongs.length > 0 && (
          <StaggerReveal index={2} style={styles.section}>
            <SectionHeader
              title="Popular Songs"
              actionText="See all"
              onActionPress={() =>
                navigation.navigate('LibraryTab', { initialSegment: 'songs' })
              }
            />
            <FlatList
              horizontal
              data={popularSongs}
              keyExtractor={item => `pop-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => (
                <WaterButton
                  onPress={() => handlePlaySong(item, popularSongs)}
                  haptic
                  style={styles.popularCard}
                >
                  <View
                    style={[
                      styles.popularArtBox,
                      shadows.card,
                      {
                        backgroundColor: reduceTransparency
                          ? colors.backgroundElevated
                          : colors.glassFill,
                        borderColor: colors.glassBorderDim,
                      },
                    ]}
                  >
                    {item.artworkUri ? (
                      <Image source={{ uri: item.artworkUri }} style={styles.popularArt} />
                    ) : (
                      <View style={styles.popularPlaceholder}>
                        <Music size={34} color={colors.accent} />
                      </View>
                    )}
                  </View>
                  <View style={styles.popularTitleRow}>
                    <View style={[styles.limeBar, { backgroundColor: colors.accent }]} />
                    <Text
                      style={[styles.popularTitle, { color: colors.textPrimary }]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                  </View>
                  <Text
                    style={[styles.popularArtist, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {item.artist}
                  </Text>
                </WaterButton>
              )}
            />
          </StaggerReveal>
        )}

        {/* 4. New Collection */}
        <StaggerReveal index={3} style={styles.section}>
          <SectionHeader
            title="New Collection"
            actionText="Shuffle"
            onActionPress={handleShuffleAll}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            decelerationRate="fast"
          >
            {featuredCollections.map(card => (
              <WaterButton
                key={card.id}
                onPress={card.onPlay}
                style={[
                  styles.collectionCard,
                  shadows.artwork,
                  {
                    width: Math.min(width * 0.72, 280),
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
                    <Disc3 size={56} color={colors.accent} />
                  </View>
                )}
                <View
                  pointerEvents="none"
                  style={[styles.featuredScrim, { backgroundColor: colors.scrimMedium }]}
                />
                <View style={styles.collectionContent}>
                  <Text style={[styles.collectionTitle, { color: colors.textPrimary }]}>
                    {card.title}
                  </Text>
                  <Text
                    style={[styles.collectionSubtitle, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {card.subtitle}
                  </Text>
                  <View style={styles.collectionArrowRow}>
                    <ArrowRight size={20} color={colors.accent} />
                  </View>
                </View>
              </WaterButton>
            ))}
          </ScrollView>
        </StaggerReveal>

        {/* 5. Recently Played */}
        {recentlyPlayedAlbums.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="Recently Played"
              actionText="See all"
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

        {/* 6. Recently Added */}
        {recentlyAddedAlbums.length > 0 && (
          <StaggerReveal index={4} style={styles.section}>
            <SectionHeader
              title="Recently Added"
              actionText="See all"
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

        {/* 7. Favorite Playlists */}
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
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    flex: 1,
  },
  avatarWrap: {
    width: 46,
    height: 46,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  greeting: {
    ...typography.caption,
  },
  userName: {
    ...typography.headline,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitleOnly: {
    ...typography.title,
    paddingHorizontal: spacing.screenPadding,
  },
  categoryRow: {
    paddingHorizontal: spacing.screenPadding,
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.md + 4,
    height: 38,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipText: {
    ...typography.body,
    fontWeight: '600',
  },
  popularCard: {
    width: 144,
    marginRight: spacing.cardGap,
  },
  popularArtBox: {
    width: 144,
    height: 144,
    borderRadius: radii.artwork,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  popularArt: {
    width: '100%',
    height: '100%',
  },
  popularPlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popularTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  limeBar: {
    width: 3,
    height: 14,
    borderRadius: radii.pill,
  },
  popularTitle: {
    ...typography.bodySemibold,
    flex: 1,
  },
  popularArtist: {
    ...typography.caption,
    marginTop: 2,
    paddingLeft: 9,
  },
  collectionCard: {
    height: 152,
    borderRadius: radii.card,
    borderWidth: 1,
    overflow: 'hidden',
    marginRight: spacing.cardGap,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  collectionContent: {
    padding: spacing.md,
    gap: 4,
  },
  collectionTitle: {
    ...typography.title,
  },
  collectionSubtitle: {
    ...typography.caption,
  },
  collectionArrowRow: {
    marginTop: spacing.xs,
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
