import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Music } from 'lucide-react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing, typography } from '../../theme/tokens';
import PrimaryButton from './PrimaryButton';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  actionText?: string;
  onActionPress?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  subtitle,
  actionText,
  onActionPress,
}) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconCircle,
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
        {icon || <Music size={36} color={colors.accent} />}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      )}
      {actionText && onActionPress && (
        <PrimaryButton title={actionText} onPress={onActionPress} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    marginVertical: spacing.xxl,
  },
  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
  },
  title: {
    ...typography.headline,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
    marginBottom: spacing.lg,
  },
});

export default EmptyState;
