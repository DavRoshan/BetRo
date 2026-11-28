import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens } from '../../theme/tokens';

interface ArtworkBackgroundProps {
  artworkUri?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Dynamic blurred artwork backdrop for Apple Music-style Liquid Glass depth.
 * Gently breathes with slow ambient motion unless Reduced Motion is enabled.
 */
export const ArtworkBackground: React.FC<ArtworkBackgroundProps> = ({
  artworkUri,
  children,
  style,
}) => {
  const { colors, isDark, reduceMotion } = useTheme();
  const driftAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion || !artworkUri) {return;}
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
  }, [artworkUri, reduceMotion, driftAnim]);

  const backdropScale = driftAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1.05, 1.16],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      {artworkUri ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              { transform: [{ scale: reduceMotion ? 1.08 : backdropScale }] },
            ]}
          >
            <Image
              source={{ uri: artworkUri }}
              style={styles.backdropImage}
              blurRadius={glassTokens.blurRadius}
              resizeMode="cover"
            />
          </Animated.View>
          <View
            pointerEvents="none"
            style={[
              styles.backdropTint,
              isDark ? styles.darkTint : styles.lightTint,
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
  darkTint: {
    backgroundColor: 'rgba(8, 9, 13, 0.72)',
  },
  lightTint: {
    backgroundColor: 'rgba(242, 242, 247, 0.80)',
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
