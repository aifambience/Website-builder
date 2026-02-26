import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  onSend: (message: string) => void;
  onCancel?: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, onCancel, isStreaming, disabled }: Props) {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const { colors } = useTheme();

  const canSend = text.trim().length > 0 && !isStreaming && !disabled;

  const handleSend = () => {
    if (!canSend) return;
    const trimmed = text.trim();
    setText('');
    onSend(trimmed);
  };

  return (
    <View style={[styles.container, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
      <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            { backgroundColor: colors.surface, borderColor: colors.border, color: colors.textPrimary },
          ]}
          value={text}
          onChangeText={setText}
          placeholder="Describe what to build or change..."
          placeholderTextColor={colors.textFaint}
          multiline
          maxLength={4000}
          editable={!isStreaming && !disabled}
          returnKeyType="default"
          blurOnSubmit={false}
          textAlignVertical="top"
        />

        {isStreaming ? (
          <TouchableOpacity
            style={[styles.actionBtn, styles.stopBtn, { backgroundColor: colors.surfaceRaised }]}
            onPress={onCancel}
            hitSlop={8}
          >
            <View style={[styles.stopIcon, { backgroundColor: colors.textPrimary }]} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.primary }, !canSend && styles.btnDisabled]}
            onPress={handleSend}
            disabled={!canSend}
            hitSlop={8}
          >
            <Text style={styles.sendArrow}>↑</Text>
          </TouchableOpacity>
        )}
      </View>

      {isStreaming && (
        <View style={styles.streamingIndicator}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.streamingText, { color: colors.textMuted }]}>Generating...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 14,
    lineHeight: 20,
    maxHeight: 130,
    minHeight: 46,
    borderWidth: 1,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 3,
  },
  stopBtn:    {},
  btnDisabled: { opacity: 0.35 },
  sendArrow:   { color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginTop: -2 },
  stopIcon:    { width: 12, height: 12, borderRadius: 2 },

  streamingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  streamingText: { fontSize: 12 },
});
