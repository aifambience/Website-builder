import React, { useEffect, useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  Animated,
  Platform,
  useWindowDimensions,
  LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useProjectStore } from '../../../src/stores/projectStore';
import { useChatStore } from '../../../src/stores/chatStore';
import { PreviewWebView } from '../../../src/components/preview/PreviewWebView';
import { ChatList } from '../../../src/components/chat/ChatList';
import { ChatInput } from '../../../src/components/chat/ChatInput';
import { StatusBanner } from '../../../src/components/chat/StatusBanner';
import { ErrorBoundary } from '../../../src/components/common/ErrorBoundary';
import { useTheme } from '../../../src/theme/ThemeContext';

const HEADER_HEIGHT = 52;
const PREVIEW_RATIO = 0.38;

export default function WorkspaceScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const { currentProject } = useProjectStore();
  const {
    messages, isStreaming, buildStatus, statusMessage,
    sendMessage, cancelStream, loadHistory, reset,
  } = useChatStore();

  const inputBottom = useRef(new Animated.Value(insets.bottom)).current;
  const [kbHeight, setKbHeight] = useState(0);
  const [inputHeight, setInputHeight] = useState(76);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = Keyboard.addListener(showEvent, (e) => {
      setKbHeight(e.endCoordinates.height);
      Animated.timing(inputBottom, {
        toValue: e.endCoordinates.height,
        duration: e.duration || 250,
        useNativeDriver: false,
      }).start();
    });

    const onHide = Keyboard.addListener(hideEvent, (e) => {
      setKbHeight(0);
      Animated.timing(inputBottom, {
        toValue: insets.bottom,
        duration: e.duration || 200,
        useNativeDriver: false,
      }).start();
    });

    return () => { onShow.remove(); onHide.remove(); };
  }, [insets.bottom, inputBottom]);

  const handleInputLayout = (e: LayoutChangeEvent) => {
    setInputHeight(e.nativeEvent.layout.height);
  };

  const previewHeight = Math.floor(
    (screenHeight - insets.top - HEADER_HEIGHT) * PREVIEW_RATIO,
  );

  useEffect(() => {
    if (projectId) loadHistory(projectId);
    return () => reset();
  }, [projectId, loadHistory, reset]);

  const handleSend = useCallback((content: string) => {
    if (!projectId) return;
    sendMessage(projectId, content);
  }, [projectId, sendMessage]);

  const handleOpenFullscreen = useCallback(() => {
    router.push(`/(app)/preview/${projectId}`);
  }, [projectId]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>

      {/* ── Header ──────────────────────────────────────── */}
      <View style={[styles.header, { height: HEADER_HEIGHT, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Text style={[styles.backIcon, { color: colors.accent }]}>‹</Text>
        </TouchableOpacity>
        <View style={styles.titleBlock}>
          <Text style={[styles.projectName, { color: colors.textPrimary }]} numberOfLines={1}>
            {currentProject?.name ?? 'Workspace'}
          </Text>
          <View style={[styles.previewBadge, { backgroundColor: colors.primarySubtle }]}>
            <Text style={[styles.previewBadgeText, { color: colors.accent }]}>PREVIEW</Text>
          </View>
        </View>
        <View style={styles.headerEnd} />
      </View>

      {/* ── Preview panel ─────────────────────────────────── */}
      <View style={[styles.previewPanel, { height: previewHeight, backgroundColor: colors.surface }]}>
        <ErrorBoundary fallbackMessage="Preview failed to render">
          <PreviewWebView onOpenFullscreen={handleOpenFullscreen} />
        </ErrorBoundary>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* ── Chat panel ───────────────────────────────────── */}
      <View style={styles.chatPanel}>
        <StatusBanner status={buildStatus} message={statusMessage} />

        {currentProject && !currentProject.previewUrl && buildStatus === 'idle' && (
          <View style={[styles.deployPendingBanner, { backgroundColor: colors.surface, borderLeftColor: colors.warning }]}>
            <Text style={styles.deployPendingIcon}>⏳</Text>
            <Text style={[styles.deployPendingText, { color: colors.textMuted }]}>
              First build in progress — preview will appear once it finishes.
            </Text>
          </View>
        )}

        <ChatList
          messages={messages}
          bottomPadding={inputHeight + kbHeight}
        />

        <Animated.View
          style={[styles.floatingInput, { bottom: inputBottom, backgroundColor: colors.background }]}
          onLayout={handleInputLayout}
        >
          <ChatInput
            onSend={handleSend}
            onCancel={cancelStream}
            isStreaming={isStreaming}
          />
          <View style={[styles.inputSafeArea, { height: insets.bottom, backgroundColor: colors.background }]} />
        </Animated.View>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn:   { padding: 4 },
  backIcon:  { fontSize: 30, lineHeight: 30 },
  titleBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  projectName:      { fontSize: 15, fontWeight: '600', flexShrink: 1 },
  previewBadge:     { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  previewBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.3 },
  headerEnd: { width: 36 },

  previewPanel: {},
  divider:     { height: 1 },

  chatPanel: {
    flex: 1,
    position: 'relative',
  },

  floatingInput: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  inputSafeArea: {},

  deployPendingBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderLeftWidth: 3,
    gap: 8,
  },
  deployPendingIcon: { fontSize: 13 },
  deployPendingText: { fontSize: 11, flex: 1, lineHeight: 16 },
});
