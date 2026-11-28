import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';
import { glassTokens } from '../../theme/tokens';

interface ArtworkBackgroundProps {
  artworkUri?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Full-bleed heavily blurred artwork backdrop with dark gradient scrim
 * and smooth opacity cross-fade when the track changes.
 */
export const ArtworkBackground: React.FC<ArtworkBackgroundProps> = ({
  artworkUri,
  children,
  style,
}) => {
  const { colors, reduceMotion, reduceTransparency } = useTheme();
  const [activeUri, setActiveUri] = useState<string | undefined>(artworkUri);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (artworkUri === activeUri) {return;}
    if (reduceMotion) {
      setActiveUri(artworkUri);
      fadeAnim.setValue(1);
      return;
    }
    fadeAnim.setValue(0.25);
    setActiveUri(artworkUri);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 420,
      useNativeDriver: true,
    }).start();
  }, [artworkUri, activeUri, reduceMotion, fadeAnim]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }, style]}>
      {activeUri && !reduceTransparency ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFillObject, { opacity: fadeAnim }]}
          >
            <Image
              source={{ uri: activeUri }}
              style={styles.backdropImage}
              blurRadius={glassTokens.artworkBlurRadius}
              resizeMode="cover"
            />
          </Animated.View>
          <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id="artworkScrim" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor={colors.scrimTop} />
                  <Stop offset="55%" stopColor={colors.scrimMid} />
                  <Stop offset="100%" stopColor={colors.scrimBottom} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#artworkScrim)" />
            </Svg>
          </View>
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
    transform: [{ scale: 1.15 }],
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
    width: 280,
    height: 280,
    borderRadius: 140,
  },
});

export default ArtworkBackground;
