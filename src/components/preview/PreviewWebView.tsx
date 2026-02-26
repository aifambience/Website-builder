import React, { useCallback, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import { useProjectStore } from '../../stores/projectStore';
import { useTheme } from '../../theme/ThemeContext';
import { ENV } from '../../config/env';

interface Props {
  onOpenFullscreen?: () => void;
}

// ─────────────────────────────────────────────────────────────
// PreviewWebView — the live preview panel.
//
// CRITICAL DESIGN PRINCIPLES:
//
// 1. The app NEVER generates or stores HTML/CSS/JS.
//    We only load a URL that the server controls.
//
// 2. Cache busting via `key={previewVersion}`:
//    Changing the `key` prop makes React fully unmount and remount
//    the WebView, which is more reliable than calling reload() or
//    changing just the `source`.
//
// 3. cacheEnabled={false} + incognito={true}:
//    Prevents native cache and session leakage between projects.
//
// 4. originWhitelist restricts navigation to preview domain only.
// ─────────────────────────────────────────────────────────────

function originFromUrl(url: string): string {
  if (url.startsWith('http://localhost')) return 'http://localhost:*';
  try {
    const { protocol, hostname } = new URL(url);
    return `${protocol}//${hostname}`;
  } catch {
    return url;
  }
}

const BASE_ORIGIN = originFromUrl(ENV.previewBaseUrl);

export function PreviewWebView({ onOpenFullscreen }: Props) {
  const { previewUrl, previewVersion, refreshPreview } = useProjectStore();
  const { colors } = useTheme();
  const [httpErrorCode, setHttpErrorCode] = useState<number | null>(null);

  useEffect(() => {
    setHttpErrorCode(null);
  }, [previewVersion]);

  const handleReload = useCallback(() => {
    setHttpErrorCode(null);
    refreshPreview();
  }, [refreshPreview]);

  if (!previewUrl) {
    return (
      <View style={[styles.placeholder, { backgroundColor: colors.surface }]}>
        <Text style={[styles.placeholderIcon, { color: colors.borderStrong }]}>◌</Text>
        <Text style={[styles.placeholderTitle, { color: colors.textMuted }]}>No preview yet</Text>
        <Text style={[styles.placeholderSub, { color: colors.textFaint }]}>
          Send a message below to generate your website
        </Text>
      </View>
    );
  }

  if (httpErrorCode !== null) {
    const isBuilding = httpErrorCode === 404;
    return (
      <View style={[styles.placeholder, { backgroundColor: colors.surface }]}>
        <Text style={styles.placeholderIcon}>{isBuilding ? '⏳' : '⚠️'}</Text>
        <Text style={[styles.placeholderTitle, { color: colors.textMuted }]}>
          {isBuilding ? 'Build in progress' : `Preview error (${httpErrorCode})`}
        </Text>
        <Text style={[styles.placeholderSub, { color: colors.textFaint }]}>
          {isBuilding
            ? 'Your site is being built for the first time.\nTap Reload in ~1 minute.'
            : 'The preview returned an unexpected error.'}
        </Text>
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: colors.surfaceRaised }]}
          onPress={handleReload}
        >
          <Text style={[styles.retryText, { color: colors.textMuted }]}>Reload</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <WebView
        key={previewVersion}
        source={{ uri: previewUrl }}
        style={styles.webView}
        originWhitelist={[BASE_ORIGIN, originFromUrl(previewUrl)].filter(Boolean)}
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
            <Text style={[styles.errorTitle, { color: colors.error }]}>Preview unavailable</Text>
            <Text style={[styles.errorDesc, { color: colors.textMuted }]}>{desc} (code {code})</Text>
            <TouchableOpacity
              style={[styles.retryBtn, { backgroundColor: colors.surfaceRaised }]}
              onPress={handleReload}
            >
              <Text style={[styles.retryText, { color: colors.textMuted }]}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
        onHttpError={(event) => {
          const code = event.nativeEvent.statusCode;
          if (code === 404 || code >= 500) setHttpErrorCode(code);
        }}
      />

      <View style={[styles.toolbar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.toolbarBtn} onPress={handleReload} hitSlop={8}>
          <Text style={[styles.toolbarIcon, { color: colors.textMuted }]}>↻</Text>
          <Text style={[styles.toolbarLabel, { color: colors.textFaint }]}>Reload</Text>
        </TouchableOpacity>

        {onOpenFullscreen && (
          <TouchableOpacity style={styles.toolbarBtn} onPress={onOpenFullscreen} hitSlop={8}>
            <Text style={[styles.toolbarIcon, { color: colors.textMuted }]}>⛶</Text>
            <Text style={[styles.toolbarLabel, { color: colors.textFaint }]}>Expand</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webView:   { flex: 1, backgroundColor: '#FFFFFF' },

  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  placeholderIcon:  { fontSize: 36, marginBottom: 12 },
  placeholderTitle: { fontSize: 15, fontWeight: '600', marginBottom: 6 },
  placeholderSub:   { fontSize: 13, textAlign: 'center', lineHeight: 18, marginBottom: 16 },

  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
  },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toolbarIcon:  { fontSize: 16 },
  toolbarLabel: { fontSize: 11 },

  errorView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: { fontSize: 15, fontWeight: '600', marginBottom: 6 },
  errorDesc:  { fontSize: 12, textAlign: 'center', marginBottom: 16 },
  retryBtn:   { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6 },
  retryText:  { fontSize: 13 },
});
