import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';

interface ArtworkBackgroundProps {
  artworkUri?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Dynamic blurred artwork backdrop for Apple Music-style Liquid Glass depth.
 * Falls back to ambient theme orbs when no artwork URI is available.
 */
export const ArtworkBackground: React.FC<ArtworkBackgroundProps> = ({
  artworkUri,
  children,
  style,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      {artworkUri ? (
        <>
          <Image
            source={{ uri: artworkUri }}
            style={styles.backdropImage}
            blurRadius={45}
            resizeMode="cover"
          />
          <View
            pointerEvents="none"
            style={[
              styles.backdropTint,
              {
                backgroundColor: isDark
                  ? 'rgba(8, 9, 13, 0.72)'
                  : 'rgba(249, 249, 251, 0.80)',
              },
            ]}
          />
        </>
      ) : (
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
  backdropImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.85,
  },
  backdropTint: {
    ...StyleSheet.absoluteFillObject,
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

export default ArtworkBackground;
