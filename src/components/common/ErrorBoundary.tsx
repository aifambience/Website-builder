import React, { Component, ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import type { ThemeColors } from '../../theme/colors';

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * React error boundary that catches unhandled render errors in its subtree.
 *
 * WHY this exists: Without this, a crash in the PreviewWebView or ChatList
 * would unmount the entire screen. Wrapping sub-panels in ErrorBoundary lets
 * the rest of the UI survive isolated failures.
 */
class ErrorBoundaryClass extends Component<Props & { colors: ThemeColors }, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary] Caught error:', error, info.componentStack);
  }

  private reset = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    const { colors } = this.props;
    if (this.state.hasError) {
      return (
        <View style={[styles.container, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Something went wrong</Text>
          <Text style={[styles.message, { color: colors.textMuted }]}>
            {this.props.fallbackMessage ?? this.state.error?.message ?? 'Unknown error'}
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={this.reset}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

// Functional wrapper so the class component can access theme via hook
export function ErrorBoundary({ children, fallbackMessage }: Props) {
  const { colors } = useTheme();
  return (
    <ErrorBoundaryClass colors={colors} fallbackMessage={fallbackMessage}>
      {children}
    </ErrorBoundaryClass>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title:      { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  message:    { fontSize: 13, textAlign: 'center', marginBottom: 24 },
  button:     { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});
