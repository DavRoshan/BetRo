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
import { glassTokens, radii, spacing, typography } from '../../theme/tokens';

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
 * Spec SegmentedGlass: capsule container with a sliding selected pill.
 */
export function SegmentedGlass<T extends string>({
  options,
  selectedKey,
  onSelect,
}: SegmentedGlassProps<T>) {
  const { colors, reduceMotion, reduceTransparency } = useTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const selectedIndex = Math.max(
    0,
    options.findIndex(o => o.key === selectedKey)
  );
  const translateX = useRef(new Animated.Value(0)).current;
  const padding = 4;
  const segmentWidth =
    containerWidth > 0 ? (containerWidth - padding * 2) / options.length : 0;

  useEffect(() => {
    if (segmentWidth <= 0) {
      return;
    }
    const target = selectedIndex * segmentWidth;
    if (reduceMotion) {
      translateX.setValue(target);
      return;
    }
    Animated.spring(translateX, {
      toValue: target,
      useNativeDriver: true,
      tension: glassTokens.springTension,
      friction: glassTokens.springFriction,
    }).start();
  }, [selectedIndex, segmentWidth, reduceMotion, translateX]);

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.container,
        {
          backgroundColor: reduceTransparency
            ? colors.backgroundElevated
            : colors.glassFill,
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
              transform: [{ translateX }],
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
            style={styles.segment}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                isActive ? styles.labelActive : styles.labelIdle,
                {
                  color: isActive ? colors.textPrimary : colors.textSecondary,
                },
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
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: 4,
    height: 44,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  segment: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  label: {
    ...typography.caption,
  },
  labelActive: {
    fontWeight: '600',
  },
  labelIdle: {
    fontWeight: '500',
  },
});

export default SegmentedGlass;
