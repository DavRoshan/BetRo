import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii } from '../../theme/tokens';

interface GlassBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Full-screen Liquid Glass dark canvas (#08090D) with subtle ambient depth orbs.
 */
export const GlassBackground: React.FC<GlassBackgroundProps> = ({ children, style }) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      {!reduceTransparency && (
        <>
          <View
            pointerEvents="none"
            style={[styles.orbTopRight, { backgroundColor: colors.orbPrimary }]}
          />
          <View
            pointerEvents="none"
            style={[styles.orbBottomLeft, { backgroundColor: colors.orbSecondary }]}
          />
        </>
      )}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  orbTopRight: {
    position: 'absolute',
    top: -80,
    right: -70,
    width: 260,
    height: 260,
    borderRadius: radii.pill,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: 60,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: radii.pill,
  },
});

export default GlassBackground;
