import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Folder as FolderIcon, ChevronRight } from 'lucide-react-native';
import { Folder } from '../../types';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import WaterButton from '../common/WaterButton';

interface FolderCardProps {
  folder: Folder;
  onPress: () => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({ folder, onPress }) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <WaterButton
      onPress={onPress}
      style={[
        styles.container,
        shadows.glass,
        {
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
      <View style={[styles.iconContainer, { backgroundColor: colors.accentSoft }]}>
        <FolderIcon size={22} color={colors.accent} />
      </View>
      <View style={styles.infoContainer}>
        <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={[styles.path, { color: colors.textTertiary }]} numberOfLines={1}>
          {folder.path}
        </Text>
        <Text style={[styles.count, { color: colors.textSecondary }]}>
          {folder.songCount} {folder.songCount === 1 ? 'song' : 'songs'}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textTertiary} />
    </WaterButton>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.card,
    padding: spacing.md,
    marginHorizontal: spacing.screenPadding,
    marginVertical: spacing.xs + 2,
    borderWidth: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.cardGap,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    ...typography.headline,
    marginBottom: 2,
  },
  path: {
    ...typography.caption,
    marginBottom: 2,
  },
  count: {
    ...typography.caption,
  },
});

export default FolderCard;
