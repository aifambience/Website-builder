import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, router } from 'expo-router';
import { useProjectStore } from '../../../src/stores/projectStore';
import { useTheme } from '../../../src/theme/ThemeContext';
import { ENV } from '../../../src/config/env';

// ─────────────────────────────────────────────────────────────
// Fullscreen Preview Screen
//
// Renders the same stable preview URL as the workspace but
// full-screen for better inspection / QA experience.
// The read-only URL bar communicates clearly that this is a
// PREVIEW environment, not production.
// ─────────────────────────────────────────────────────────────

const PREVIEW_ORIGIN = ENV.previewBaseUrl.startsWith('http://localhost')
  ? 'http://localhost:*'
  : ENV.previewBaseUrl;

export default function FullscreenPreviewScreen() {
  const { previewUrl, previewVersion, refreshPreview, currentProject } = useProjectStore();
  const { colors } = useTheme();

  const handleRefresh = useCallback(() => refreshPreview(), [refreshPreview]);

  if (!previewUrl) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={8}>
            <Text style={[styles.closeIcon, { color: colors.textMuted }]}>✕</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Preview</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.emptyState}>
          <Text style={[styles.emptyIcon, { color: colors.borderStrong }]}>◌</Text>
          <Text style={[styles.emptyText, { color: colors.textPrimary }]}>No preview generated yet</Text>
          <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
            Go back and send a message to build your site
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const displayUrl = previewUrl.split('?')[0];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── Header ──────────────────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={8}>
          <Text style={[styles.closeIcon, { color: colors.textMuted }]}>✕</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
          {currentProject?.name ?? 'Preview'}
        </Text>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshBtn} hitSlop={8}>
          <Text style={[styles.refreshIcon, { color: colors.textMuted }]}>↻</Text>
        </TouchableOpacity>
      </View>

      {/* ── Read-only URL bar ────────────────────────────── */}
      <View style={[styles.urlBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={[styles.previewPill, { backgroundColor: colors.primarySubtle }]}>
          <Text style={[styles.previewPillText, { color: colors.accent }]}>PREVIEW</Text>
        </View>
        <Text style={[styles.urlText, { color: colors.textFaint }]} numberOfLines={1}>
          {displayUrl}
        </Text>
      </View>

      {/* ── Full-screen WebView ──────────────────────────── */}
      <WebView
        key={previewVersion}
        source={{ uri: previewUrl }}
        style={styles.webView}
        originWhitelist={[PREVIEW_ORIGIN]}
        allowFileAccess={false}
        allowUniversalAccessFromFileURLs={false}
        allowFileAccessFromFileURLs={false}
        cacheEnabled={false}
        incognito={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        geolocationEnabled={false}
        mediaPlaybackRequiresUserAction={true}
        renderError={(_domain, code, desc) => (
          <View style={[styles.errorView, { backgroundColor: colors.surface }]}>
            <Text style={[styles.errorTitle, { color: colors.error }]}>Preview Unavailable</Text>
            <Text style={[styles.errorCode, { color: colors.textMuted }]}>HTTP {code}</Text>
            <Text style={[styles.errorDesc, { color: colors.textMuted }]}>{desc}</Text>
            <TouchableOpacity
              style={[styles.retryBtn, { backgroundColor: colors.surfaceRaised }]}
              onPress={handleRefresh}
            >
              <Text style={[styles.retryText, { color: colors.textMuted }]}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
        onHttpError={(e) => {
          console.warn('[FullscreenPreview] HTTP error', e.nativeEvent.statusCode);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  closeBtn:    { padding: 4 },
  closeIcon:   { fontSize: 18 },
  title:       { flex: 1, fontSize: 15, fontWeight: '600' },
  spacer:      { width: 30 },
  refreshBtn:  { padding: 4 },
  refreshIcon: { fontSize: 22 },

  urlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
  },
  previewPill:     { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  previewPillText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.3 },
  urlText:         { flex: 1, fontSize: 11, fontFamily: 'monospace' },

  webView: { flex: 1, backgroundColor: '#FFFFFF' },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyIcon:    { fontSize: 40, marginBottom: 16 },
  emptyText:    { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { fontSize: 13, textAlign: 'center' },

  errorView:  { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  errorCode:  { fontSize: 12, marginBottom: 6 },
  errorDesc:  { fontSize: 12, textAlign: 'center', marginBottom: 20 },
  retryBtn:   { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryText:  { fontSize: 13, fontWeight: '600' },
});
