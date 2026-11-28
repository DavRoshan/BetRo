import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Folder as FolderIcon, ChevronRight } from 'lucide-react-native';
import { Folder } from '../../types';
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

interface FolderCardProps {
  folder: Folder;
  onPress: () => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({ folder, onPress }) => {
  const { colors } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      scaleTo={0.97}
      style={[
        styles.container,
        {
          backgroundColor: colors.glassBackground,
          borderColor: colors.glassBorder,
        },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: colors.secondaryGlow }]}>
        <FolderIcon size={24} color={colors.secondary} />
      </View>
      <View style={styles.infoContainer}>
        <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={[styles.path, { color: colors.textMuted }]} numberOfLines={1}>
          {folder.path}
        </Text>
        <Text style={[styles.count, { color: colors.primaryLight }]}>
          {folder.songCount} {folder.songCount === 1 ? 'song' : 'songs'}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 26,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
    marginBottom: 2,
  },
  path: {
    fontSize: 11,
    marginBottom: 4,
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default FolderCard;
