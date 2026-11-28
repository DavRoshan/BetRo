import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';

interface GlassBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Full-screen iPhone-style ambient glass canvas.
 * Renders AMOLED Black (#000000) in Dark mode and Milk White (#F5F7FC) in Light mode
 * with soft translucent orbs behind frosted glass surfaces.
 */
export const GlassBackground: React.FC<GlassBackgroundProps> = ({ children, style }) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      <View
        pointerEvents="none"
        style={[
          styles.orbTopRight,
          { backgroundColor: colors.orbPrimary },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.orbBottomLeft,
          { backgroundColor: colors.orbSecondary },
        ]}
      />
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
    borderRadius: 130,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: 60,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
});

export default GlassBackground;
