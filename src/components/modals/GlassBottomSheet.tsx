import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, shadows, spacing } from '../../theme/tokens';

interface GlassBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Spec GlassBottomSheet: glassFill, 32 top radius, drag handle, dimmed backdrop.
 */
export const GlassBottomSheet: React.FC<GlassBottomSheetProps> = ({
  visible,
  onClose,
  children,
  contentStyle,
}) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.sheet,
                shadows.glass,
                {
                  backgroundColor: reduceTransparency
                    ? colors.backgroundElevated
                    : colors.glassFillStrong,
                  borderTopColor: colors.glassBorderLight,
                  borderLeftColor: colors.glassBorderLight,
                  borderRightColor: colors.glassBorderDim,
                  borderBottomColor: colors.glassBorderDim,
                },
                contentStyle,
              ]}
            >
              <View style={styles.handleWrap}>
                <View style={[styles.handle, { backgroundColor: colors.textTertiary }]} />
              </View>
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radii.sheetTop,
    borderTopRightRadius: radii.sheetTop,
    paddingTop: spacing.sm + 4,
    paddingHorizontal: spacing.screenPadding,
    paddingBottom: spacing.xl,
    maxHeight: '82%',
    borderWidth: 1,
  },
  handleWrap: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radii.pill,
  },
});

export default GlassBottomSheet;
