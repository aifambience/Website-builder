import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { ChatMessage } from '../../types';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  message: ChatMessage;
}

function TypingDots() {
  const { colors } = useTheme();
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = (dot: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 300, useNativeDriver: true }),
        ]),
      );

    const a1 = pulse(dot1, 0);
    const a2 = pulse(dot2, 200);
    const a3 = pulse(dot3, 400);
    a1.start(); a2.start(); a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.dotsRow}>
      <Animated.View style={[styles.dot, { opacity: dot1, backgroundColor: colors.accent }]} />
      <Animated.View style={[styles.dot, { opacity: dot2, backgroundColor: colors.accent }]} />
      <Animated.View style={[styles.dot, { opacity: dot3, backgroundColor: colors.accent }]} />
    </View>
  );
}

export function ChatBubble({ message }: Props) {
  const { colors } = useTheme();
  const isUser = message.role === 'user';
  const cursorOpacity = useRef(new Animated.Value(1)).current;

  const showDots = !isUser && message.isStreaming && message.content === '';

  useEffect(() => {
    if (!message.isStreaming || message.content === '') {
      cursorOpacity.setValue(0);
      return;
    }

    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    );
    blink.start();
    return () => blink.stop();
  }, [message.isStreaming, message.content, cursorOpacity]);

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      {!isUser && (
        <View style={[styles.avatar, { backgroundColor: colors.primarySubtle }]}>
          <Text style={[styles.avatarText, { color: colors.accent }]}>AI</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? { backgroundColor: colors.bubbleUser, borderBottomRightRadius: 4 }
            : { backgroundColor: colors.bubbleAI, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
        ]}
      >
        {showDots ? (
          <TypingDots />
        ) : (
          <>
            <Text style={[styles.text, { color: isUser ? '#F3F4F6' : colors.textPrimary }]}>
              {message.content || (message.isStreaming ? '' : '_Empty response_')}
            </Text>
            {message.isStreaming && message.content !== '' && (
              <Animated.Text style={[styles.cursor, { color: colors.accent, opacity: cursorOpacity }]}>
                ▊
              </Animated.Text>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 4,
    paddingHorizontal: 12,
    gap: 8,
  },
  rowUser:      { justifyContent: 'flex-end' },
  rowAssistant: { justifyContent: 'flex-start' },

  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  avatarText: { fontSize: 9, fontWeight: '700' },

  bubble: {
    maxWidth: '78%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
  },

  text:   { fontSize: 14, lineHeight: 21, flexShrink: 1 },
  cursor: { fontSize: 14, marginLeft: 1 },

  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4 },
  dot:     { width: 7, height: 7, borderRadius: 4 },
});
