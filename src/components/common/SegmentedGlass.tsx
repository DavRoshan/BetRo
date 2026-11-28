import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { glassTokens, radii, shadows, spacing, typography } from '../../theme/tokens';

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
}

interface SegmentedGlassProps<T extends string> {
  options: SegmentOption<T>[];
  selectedKey: T;
  onSelect: (key: T) => void;
}

/**
 * Liquid Glass capsule segmented control with sliding selected pill.
 */
export function SegmentedGlass<T extends string>({
  options,
  selectedKey,
  onSelect,
}: SegmentedGlassProps<T>) {
  const { colors, reduceMotion } = useTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const activeIndex = Math.max(
    0,
    options.findIndex(opt => opt.key === selectedKey)
  );
  const segmentWidth =
    containerWidth > 0 ? (containerWidth - spacing.xs * 2) / options.length : 0;

  useEffect(() => {
    if (segmentWidth <= 0) {return;}
    const targetX = activeIndex * segmentWidth;
    if (reduceMotion) {
      slideAnim.setValue(targetX);
      return;
    }
    Animated.spring(slideAnim, {
      toValue: targetX,
      useNativeDriver: true,
      tension: glassTokens.springTension,
      friction: glassTokens.springFriction,
    }).start();
  }, [activeIndex, segmentWidth, reduceMotion, slideAnim]);

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.container,
        {
          backgroundColor: colors.glassFill,
          borderTopColor: colors.glassBorderLight,
          borderLeftColor: colors.glassBorderLight,
          borderRightColor: colors.glassBorderDim,
          borderBottomColor: colors.glassBorderDim,
        },
      ]}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activePill,
            {
              width: segmentWidth,
              backgroundColor: colors.glassFillStrong,
              borderTopColor: colors.glassBorderLight,
              borderLeftColor: colors.glassBorderLight,
              borderRightColor: colors.glassBorderDim,
              borderBottomColor: colors.glassBorderDim,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        />
      )}
      {options.map(option => {
        const isActive = option.key === selectedKey;
        return (
          <Pressable
            key={option.key}
            onPress={() => onSelect(option.key)}
            style={styles.tab}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: isActive ? colors.textPrimary : colors.textSecondary },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    ...shadows.glass,
  },
  activePill: {
    position: 'absolute',
    top: spacing.xs,
    bottom: spacing.xs,
    left: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
});

export default SegmentedGlass;
