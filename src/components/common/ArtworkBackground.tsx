import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { blurTokens, radii } from '../../theme/tokens';

interface ArtworkBackgroundProps {
  artworkUri?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Spec ArtworkBackground: artwork blurred heavily (radius 60+), scaled to fill,
 * darkened with gradient scrim so text stays readable, cross-fades on song change.
 */
export const ArtworkBackground: React.FC<ArtworkBackgroundProps> = ({
  artworkUri,
  children,
  style,
}) => {
  const { colors, reduceMotion, reduceTransparency } = useTheme();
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
    outputRange: [1.08, 1.18],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      {artworkUri && !reduceTransparency ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              {
                opacity: fadeAnim,
                transform: [{ scale: reduceMotion ? 1.1 : backdropScale }],
              },
            ]}
          >
            <Image
              source={{ uri: artworkUri }}
              style={styles.backdropImage}
              blurRadius={blurTokens.artwork}
              resizeMode="cover"
            />
          </Animated.View>
          <View
            pointerEvents="none"
            style={[styles.backdropTint, { backgroundColor: colors.scrimMedium }]}
          />
          <View
            pointerEvents="none"
            style={[styles.bottomScrim, { backgroundColor: colors.scrimDark }]}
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
    opacity: 0.9,
  },
  backdropTint: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '45%',
    opacity: 0.55,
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
