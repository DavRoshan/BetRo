import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii } from '../../theme/tokens';

interface ArtworkBackgroundProps {
  artworkUri?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Spec Section 1.1 & 5.10 ArtworkBackground:
 * Supports Faded Album Art, Blurred Artwork, Gradient, and Solid modes,
 * adapting scrim contrast cleanly between AMOLED Black and Milk White Light themes.
 */
export const ArtworkBackground: React.FC<ArtworkBackgroundProps> = ({
  artworkUri,
  children,
  style,
}) => {
  const { colors, isDark, reduceMotion, reduceTransparency, appearance } =
    useTheme();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const driftAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      fadeAnim.setValue(1);
      return;
    }
    fadeAnim.setValue(0.35);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [artworkUri, reduceMotion, fadeAnim]);

  useEffect(() => {
    if (reduceMotion || !artworkUri || reduceTransparency) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(driftAnim, {
          toValue: 1,
          duration: 7000,
          useNativeDriver: true,
        }),
        Animated.timing(driftAnim, {
          toValue: 0,
          duration: 7000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [artworkUri, reduceMotion, reduceTransparency, driftAnim]);

  const backdropScale = driftAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1.06, 1.16],
  });

  const showArtwork =
    Boolean(artworkUri) &&
    !reduceTransparency &&
    appearance.backgroundStyle !== 'solid' &&
    appearance.backgroundStyle !== 'gradient';

  const isFadedMode = appearance.backgroundStyle === 'faded';
  const effectiveBlur = isFadedMode
    ? Math.max(8, Math.round(appearance.blurAmount * 0.35))
    : appearance.blurAmount;

  const scrimOpacity = isFadedMode
    ? appearance.fadeStrength
    : isDark
    ? 0.72
    : 0.78;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      {showArtwork ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              {
                opacity: fadeAnim,
                transform: [{ scale: reduceMotion ? 1.06 : backdropScale }],
              },
            ]}
          >
            <Image
              source={{ uri: artworkUri }}
              style={styles.backdropImage}
              blurRadius={effectiveBlur}
              resizeMode="cover"
            />
          </Animated.View>
          <View
            pointerEvents="none"
            style={[
              styles.backdropTint,
              {
                backgroundColor: colors.background,
                opacity: scrimOpacity * (isDark ? 0.85 : 0.9),
              },
            ]}
          />
          {appearance.fadeDirection !== 'fullscreen' && (
            <View
              pointerEvents="none"
              style={[
                appearance.fadeDirection === 'edges'
                  ? styles.edgeScrim
                  : isDark
                  ? styles.bottomScrimDark
                  : styles.bottomScrimLight,
                {
                  backgroundColor: colors.background,
                },
              ]}
            />
          )}
        </>
      ) : appearance.backgroundStyle !== 'solid' ? (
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
      ) : null}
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
    opacity: 0.92,
  },
  backdropTint: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomScrimDark: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '48%',
    opacity: 0.78,
  },
  bottomScrimLight: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '48%',
    opacity: 0.85,
  },
  edgeScrim: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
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

export default ArtworkBackground;
