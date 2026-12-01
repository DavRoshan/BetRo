import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, ListMusic, Sliders } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface StitchTopBarProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightExtra?: React.ReactNode;
  onQueuePress?: () => void;
  onAppearancePress?: () => void;
}

/**
 * Stitch Liquid Glass Acoustic fixed top header bar shared across tabs and detail screens.
 */
export const StitchTopBar: React.FC<StitchTopBarProps> = ({
  title,
  showBack = false,
  onBack,
  rightExtra,
  onQueuePress,
  onAppearancePress,
}) => {
  const { colors, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          paddingTop: insets.top + spacing.xs,
          backgroundColor: reduceTransparency
            ? colors.backgroundElevated
            : colors.glassDock,
          borderBottomColor: colors.glassBorderDim,
        },
      ]}
    >
      <View style={styles.left}>
        {showBack ? (
          <WaterButton
            onPress={onBack}
            haptic
            accessibilityLabel="Back"
            style={styles.backBtn}
          >
            <ChevronLeft size={22} color={colors.textPrimary} />
          </WaterButton>
        ) : (
          <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        )}
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.right}>
        {rightExtra}
        {onQueuePress && (
          <WaterButton
            onPress={onQueuePress}
            haptic
            accessibilityLabel="Open Queue"
            style={styles.iconBtn}
          >
            <ListMusic size={20} color={colors.textPrimary} />
          </WaterButton>
        )}
        {onAppearancePress && (
          <WaterButton
            onPress={onAppearancePress}
            haptic
            accessibilityLabel="Appearance Customization"
            style={[
              styles.avatarBtn,
              { backgroundColor: colors.textPrimary },
            ]}
          >
            <Sliders size={16} color={colors.background} />
          </WaterButton>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginRight: spacing.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.xs,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radii.pill,
  },
  title: {
    ...typography.title,
    fontSize: 20,
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default StitchTopBar;
