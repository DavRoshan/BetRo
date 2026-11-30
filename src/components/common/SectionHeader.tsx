import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface SectionHeaderProps {
  title: string;
  actionText?: string;
  onActionPress?: () => void;
  count?: number;
}

/**
 * Spec SectionHeader: title (22 semibold) on the left, "See All" in accent on the right.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  actionText,
  onActionPress,
  count,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
        {count !== undefined && (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: colors.glassFill,
                borderColor: colors.glassBorderDim,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: colors.textSecondary }]}>
              {count}
            </Text>
          </View>
        )}
      </View>
      {actionText && onActionPress && (
        <WaterButton onPress={onActionPress} style={styles.actionButton}>
          <Text style={[styles.actionText, { color: colors.accent }]}>
            {actionText}
          </Text>
        </WaterButton>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    ...typography.title,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radii.pill,
    marginLeft: spacing.sm,
    borderWidth: 1,
  },
  badgeText: {
    ...typography.caption,
  },
  actionButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radii.pill,
  },
  actionText: {
    ...typography.bodySemibold,
  },
});

export default SectionHeader;
