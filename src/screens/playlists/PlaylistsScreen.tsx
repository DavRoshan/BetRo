import React, { useState } from 'react';
import {
  StyleSheet,
  FlatList,
} from 'react-native';
import { Plus, ListMusic } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import databaseService from '../../database/databaseService';
import { addPlaylist } from '../../store/slices/playlistSlice';
import ArtworkBackground from '../../components/common/ArtworkBackground';
import WaterButton from '../../components/common/WaterButton';
import Header from '../../components/common/Header';
import PlaylistCard from '../../components/cards/PlaylistCard';
import EmptyState from '../../components/common/EmptyState';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const PlaylistsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const playlists = useAppSelector(state => state.playlists.playlists);
  const currentSong = useAppSelector(state => state.player.currentSong);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const handleCreatePlaylist = async (name: string) => {
    const newPl = await databaseService.createPlaylist(name);
    dispatch(addPlaylist(newPl));
  };

  return (
    <ArtworkBackground artworkUri={currentSong?.artworkUri} style={styles.container}>
      <Header
        title="Playlists"
        subtitle={`${playlists.length} custom playlists`}
        showBack={navigation.canGoBack()}
        onBack={() => navigation.goBack()}
        rightAction={
          <WaterButton
            onPress={() => setCreateModalVisible(true)}
            rippleColor="rgba(255, 255, 255, 0.45)"
            style={[
              styles.addButton,
              {
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
              },
            ]}
          >
            <Plus size={20} color="#FFFFFF" />
          </WaterButton>
        }
      />

      <FlatList
        data={playlists}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <PlaylistCard
            playlist={item}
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
            icon={<ListMusic size={42} color={colors.primaryLight} />}
            title="No Playlists Yet"
            subtitle="Create custom offline playlists to organize your favorite tracks."
            actionText="Create New Playlist"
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
  addButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  listContent: {
    paddingBottom: 150,
    paddingTop: 8,
  },
});

export default PlaylistsScreen;
