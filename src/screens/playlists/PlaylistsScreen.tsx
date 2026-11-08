import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';
import { Plus, ListMusic } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { Playlist } from '../../types';
import databaseService from '../../database/databaseService';
import { setPlaylists, addPlaylist } from '../../store/slices/playlistSlice';
import Header from '../../components/common/Header';
import PlaylistCard from '../../components/cards/PlaylistCard';
import EmptyState from '../../components/common/EmptyState';
import CreatePlaylistModal from '../../components/modals/CreatePlaylistModal';

export const PlaylistsScreen = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const playlists = useAppSelector(state => state.playlists.playlists);
  const [createModalVisible, setCreateModalVisible] = useState(false);

  const handleCreatePlaylist = async (name: string) => {
    const newPl = await databaseService.createPlaylist(name);
    dispatch(addPlaylist(newPl));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <Header
        title="Playlists"
        subtitle={`${playlists.length} custom playlists`}
        rightAction={
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setCreateModalVisible(true)}
            style={styles.addButton}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  listContent: {
    paddingBottom: 110,
    paddingTop: 8,
  },
});

export default PlaylistsScreen;

