import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTheme } from '../../theme/useTheme';
import WaterButton from '../common/WaterButton';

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
  const { colors } = useTheme();
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim());
      setName('');
      onClose();
    }
  };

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
                {
                  backgroundColor: colors.glassStrong,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Text style={[styles.title, { color: colors.textPrimary }]}>New Playlist</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Give your custom playlist a name
              </Text>

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.glassBackground,
                    color: colors.textPrimary,
                    borderColor: colors.glassBorder,
                  },
                ]}
                placeholder="e.g. Late Night Vibe"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={setName}
                autoFocus
                autoCapitalize="sentences"
              />

              <View style={styles.actions}>
                <WaterButton onPress={onClose} style={styles.cancelButton}>
                  <Text style={[styles.cancelText, { color: colors.textMuted }]}>Cancel</Text>
                </WaterButton>

                <WaterButton
                  onPress={handleCreate}
                  style={[
                    styles.createButton,
                    { backgroundColor: colors.primary },
                    !name.trim() && styles.disabledButton,
                  ]}
                  disabled={!name.trim()}
                >
                  <Text style={styles.createText}>Create</Text>
                </WaterButton>
              </View>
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
    padding: 24,
  },
  card: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 20,
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    marginBottom: 24,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 12,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  createButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
  },
  disabledButton: {
    opacity: 0.5,
  },
  createText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default CreatePlaylistModal;
