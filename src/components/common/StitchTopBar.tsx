import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ListMusic, Sliders } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import WaterButton from './WaterButton';

interface StitchTopBarProps {
  title: string;
  onQueuePress: () => void;
  onAppearancePress: () => void;
}

/**
 * Stitch Liquid Glass Acoustic fixed top header bar shared across Home, Search, Library, and Settings.
 */
export const StitchTopBar: React.FC<StitchTopBarProps> = ({
  title,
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
        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.right}>
        <WaterButton
          onPress={onQueuePress}
          haptic
          accessibilityLabel="Open Queue"
          style={styles.iconBtn}
        >
          <ListMusic size={20} color={colors.textPrimary} />
        </WaterButton>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radii.pill,
  },
  title: {
    ...typography.title,
    fontSize: 20,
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
