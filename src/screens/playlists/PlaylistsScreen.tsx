import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Plus, ListMusic } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { spacing } from '../../theme/tokens';
import { useAppDispatch, useAppSelector } from '../../store';
import databaseService from '../../database/databaseService';
import { addPlaylist } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import StitchTopBar from '../../components/common/StitchTopBar';
import IconGlassButton from '../../components/common/IconGlassButton';
import PlaylistCard from '../../components/cards/PlaylistCard';
import EmptyState from '../../components/common/EmptyState';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const PlaylistsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const playlists = useAppSelector(state => state.playlists.playlists);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const handleCreatePlaylist = async (name: string) => {
    const newPl = await databaseService.createPlaylist(name);
    dispatch(addPlaylist(newPl));
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <StitchTopBar
        title="Playlists"
        showBack={navigation.canGoBack()}
        onBack={() => navigation.goBack()}
        onQueuePress={() => navigation.navigate('Queue')}
        onAppearancePress={() => navigation.navigate('Appearance')}
        rightExtra={
          <IconGlassButton
            onPress={() => setCreateModalVisible(true)}
            accessibilityLabel="New playlist"
            icon={<Plus size={20} color={colors.accent} />}
          />
        }
      />

      <FlatList
        data={playlists}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: spacing.sm,
          paddingBottom: insets.bottom + spacing.floatingBottomClearance,
        }}
        renderItem={({ item }) => (
          <PlaylistCard
            playlist={item}
            variant="row"
            onPress={() =>
              navigation.navigate('PlaylistDetail', {
                playlistId: item.id,
                name: item.name,
              })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<ListMusic size={36} color={colors.textSecondary} />}
            title="No Playlists Yet"
            subtitle="Create custom offline playlists to organize your favorite tracks."
            actionText="Create Playlist"
            onActionPress={() => setCreateModalVisible(true)}
          />
        }
      />

      <CreatePlaylistModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={handleCreatePlaylist}
      />
    </ArtworkBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default PlaylistsScreen;
