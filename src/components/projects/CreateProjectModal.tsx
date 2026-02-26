import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string) => Promise<void>;
  isLoading: boolean;
}

export function CreateProjectModal({ visible, onClose, onCreate, isLoading }: Props) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleClose = () => {
    if (isLoading) return;
    setName('');
    setDescription('');
    onClose();
  };

  const handleCreate = async () => {
    if (!name.trim() || isLoading) return;
    await onCreate(name.trim(), description.trim());
    setName('');
    setDescription('');
  };

  const canCreate = name.trim().length >= 2;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />

        <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>New Project</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Give your project a name — you can describe the website in the chat.
            </Text>

            <Text style={[styles.label, { color: colors.textMuted }]}>Project Name *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Acme Marketing Site"
              placeholderTextColor={colors.textFaint}
              autoFocus
              maxLength={80}
              returnKeyType="next"
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>Description (optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
              value={description}
              onChangeText={setDescription}
              placeholder="A brief description to help the AI understand your goals..."
              placeholderTextColor={colors.textFaint}
              multiline
              numberOfLines={3}
              maxLength={500}
              textAlignVertical="top"
              returnKeyType="done"
              onSubmitEditing={handleCreate}
            />

            <View style={styles.buttons}>
              <TouchableOpacity
                style={[styles.cancelBtn, { backgroundColor: colors.surfaceRaised }]}
                onPress={handleClose}
                disabled={isLoading}
              >
                <Text style={[styles.cancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.createBtn, { backgroundColor: colors.primary }, (!canCreate || isLoading) && styles.btnDisabled]}
                onPress={handleCreate}
                disabled={!canCreate || isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.createText}>Create Project</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay:  { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },

  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    borderTopWidth: 1,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },

  title:    { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  subtitle: { fontSize: 13, lineHeight: 18, marginBottom: 20 },

  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    borderWidth: 1,
  },
  textArea: { minHeight: 88 },

  buttons:   { flexDirection: 'row', marginTop: 24, gap: 10 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  cancelText: { fontWeight: '600', fontSize: 15 },
  createBtn:  { flex: 2, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  createText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  btnDisabled: { opacity: 0.4 },
});
