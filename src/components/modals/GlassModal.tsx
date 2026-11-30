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

interface GlassModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  cardStyle?: StyleProp<ViewStyle>;
}

/**
 * Spec GlassModal / Dialog: glass recipe, radius 28.
 */
export const GlassModal: React.FC<GlassModalProps> = ({
  visible,
  onClose,
  children,
  cardStyle,
}) => {
  const { colors, reduceTransparency } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.card,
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
                cardStyle,
              ]}
            >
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radii.modal,
    padding: spacing.lg,
    borderWidth: 1,
  },
});

export default GlassModal;
