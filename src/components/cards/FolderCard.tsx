import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Folder as FolderIcon, ChevronRight } from 'lucide-react-native';
import { Folder } from '../../types';
import { colors } from '../../theme/colors';

interface FolderCardProps {
  folder: Folder;
  onPress: () => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({ folder, onPress }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={styles.container}
    >
      <View style={styles.iconContainer}>
        <FolderIcon size={24} color={colors.secondary} />
      </View>
      <View style={styles.infoContainer}>
        <Text style={styles.name} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={styles.path} numberOfLines={1}>
          {folder.path}
        </Text>
        <Text style={styles.count}>
          {folder.songCount} {folder.songCount === 1 ? 'song' : 'songs'}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  path: {
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: 4,
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryLight,
  },
});

export default FolderCard;

