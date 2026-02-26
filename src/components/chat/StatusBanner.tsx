import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { BuildStatus } from '../../types';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  status: BuildStatus;
  message: string;
}

// Status colors are semantic — fixed regardless of theme
const STATUS_CONFIG: Record<BuildStatus, { color: string; icon: string; pulse: boolean }> = {
  idle:       { color: '#64748B', icon: '○', pulse: false },
  generating: { color: '#7C3AED', icon: '◌', pulse: true  },
  deploying:  { color: '#F59E0B', icon: '◌', pulse: true  },
  ready:      { color: '#10B981', icon: '✓', pulse: false },
  error:      { color: '#EF4444', icon: '✗', pulse: false },
};

export function StatusBanner({ status, message }: Props) {
  const { colors } = useTheme();
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.idle;

  useEffect(() => {
    if (!config.pulse) {
      opacityAnim.setValue(1);
      return;
    }
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacityAnim, { toValue: 0.4, duration: 600, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1.0, duration: 600, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [config.pulse, opacityAnim]);

  if (status === 'idle' || !message) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderLeftColor: config.color }]}>
      <Animated.Text style={[styles.icon, { color: config.color, opacity: opacityAnim }]}>
        {config.icon}
      </Animated.Text>
      <Text style={[styles.message, { color: colors.textMuted }]} numberOfLines={1}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderLeftWidth: 3,
  },
  icon:    { fontSize: 14, marginRight: 8, width: 16 },
  message: { fontSize: 12, flex: 1, letterSpacing: 0.2 },
});
