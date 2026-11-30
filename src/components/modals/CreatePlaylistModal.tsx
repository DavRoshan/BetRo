import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, View, Text, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/useTheme';
import { radii, spacing, typography } from '../../theme/tokens';
import GlassModal from './GlassModal';
import GlassButton from '../common/GlassButton';
import PrimaryButton from '../common/PrimaryButton';

interface CreatePlaylistModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export const CreatePlaylistModal: React.FC<CreatePlaylistModalProps> = ({
  visible,
  onClose,
  onCreate,
}) => {
  const { colors, reduceTransparency } = useTheme();
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim());
      setName('');
      onClose();
    }
  };

  return (
    <GlassModal visible={visible} onClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>New Playlist</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Give your custom playlist a name
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: reduceTransparency
              ? colors.background
              : colors.glassFill,
            color: colors.textPrimary,
            borderTopColor: colors.glassBorderLight,
            borderLeftColor: colors.glassBorderLight,
            borderRightColor: colors.glassBorderDim,
            borderBottomColor: colors.glassBorderDim,
          },
        ]}
        placeholder="e.g. Late Night Vibe"
        placeholderTextColor={colors.textTertiary}
        value={name}
        onChangeText={setName}
        autoFocus
        autoCapitalize="sentences"
      />

      <View style={styles.actions}>
        <GlassButton onPress={onClose} style={styles.actionBtn}>
          <Text style={[styles.cancelText, { color: colors.textPrimary }]}>Cancel</Text>
        </GlassButton>

        <PrimaryButton
          title="Create"
          onPress={handleCreate}
          disabled={!name.trim()}
          style={styles.actionBtn}
        />
      </View>
      </KeyboardAvoidingView>
    </GlassModal>
  );
};

const styles = StyleSheet.create({
  title: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    marginBottom: spacing.md,
  },
  input: {
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...typography.body,
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.cardGap,
  },
  actionBtn: {
    flex: 1,
  },
  cancelText: {
    ...typography.bodySemibold,
  },
});

export default CreatePlaylistModal;
