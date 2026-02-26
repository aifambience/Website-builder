import React, { useEffect, useRef } from 'react';
import { FlatList, StyleSheet, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ChatMessage } from '../../types';
import { ChatBubble } from './ChatBubble';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  messages: ChatMessage[];
  bottomPadding?: number;
}

export function ChatList({ messages, bottomPadding = 0 }: Props) {
  const { colors } = useTheme();
  const listRef = useRef<FlatList>(null);
  const lastContentLength = useRef(0);

  const lastMessage = messages[messages.length - 1];
  const lastContentLen = lastMessage?.content?.length ?? 0;

  useEffect(() => {
    if (lastContentLen !== lastContentLength.current || messages.length > 0) {
      lastContentLength.current = lastContentLen;
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 30);
    }
  }, [messages.length, lastContentLen]);

  if (messages.length === 0) {
    return (
      <View style={[styles.emptyState, { backgroundColor: colors.background }]}>
        <Ionicons name="chatbubble-outline" size={32} color={colors.border} style={styles.emptyIcon} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Start building</Text>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          Describe the website you want to create, or tell me what to change.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <ChatBubble message={item} />}
      style={[styles.list, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: 12 + bottomPadding }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
    />
  );
}

const styles = StyleSheet.create({
  list:    { flex: 1 },
  content: { paddingVertical: 12 },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon:  { marginBottom: 12 },
  emptyTitle: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  emptyText:  { fontSize: 13, textAlign: 'center', lineHeight: 20 },
});
