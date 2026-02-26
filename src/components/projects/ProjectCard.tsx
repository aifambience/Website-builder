import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  Dimensions,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Project } from '../../types';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  project: Project;
  onPress: (project: Project) => void;
  onDelete: (project: Project) => Promise<void>;
  onRename: (project: Project, newName: string) => Promise<void>;
}

// Semantic status colors — fixed regardless of theme
const STATUS_COLORS: Record<Project['status'], string> = {
  idle:       '#64748B',
  generating: '#7C3AED',
  deploying:  '#F59E0B',
  ready:      '#10B981',
  error:      '#EF4444',
};

const STATUS_LABELS: Record<Project['status'], string> = {
  idle:       'Idle',
  generating: 'Generating',
  deploying:  'Deploying',
  ready:      'Ready',
  error:      'Error',
};

export function ProjectCard({ project, onPress, onDelete, onRename }: Props) {
  const { colors } = useTheme();
  const statusColor = STATUS_COLORS[project.status] ?? '#64748B';
  const statusLabel = STATUS_LABELS[project.status] ?? project.status;

  const updatedAt = new Date(project.updatedAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });

  const menuBtnRef = useRef<View>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 });
  const [renameVisible, setRenameVisible] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const openDropdown = () => {
    menuBtnRef.current?.measureInWindow((x, y, w, h) => {
      const screenWidth = Dimensions.get('window').width;
      setDropdownPos({ top: y + h + 6, right: screenWidth - x - w });
      setDropdownVisible(true);
    });
  };

  const handleEditTitlePress = () => {
    setDropdownVisible(false);
    setRenameText(project.name);
    setTimeout(() => setRenameVisible(true), 150);
  };

  const handleDeletePress = () => {
    setDropdownVisible(false);
    Alert.alert(
      'Delete Project',
      `Delete "${project.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsBusy(true);
            try { await onDelete(project); } finally { setIsBusy(false); }
          },
        },
      ],
    );
  };

  const handleRenameConfirm = async () => {
    if (!renameText.trim() || isBusy) return;
    setIsBusy(true);
    try {
      await onRename(project, renameText.trim());
      setRenameVisible(false);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      {/* ── Card ──────────────────────────────────────────────── */}
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderLeftColor: statusColor }]}
        onPress={() => onPress(project)}
        activeOpacity={0.75}
      >
        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
              {project.name}
            </Text>
            <View style={[styles.statusPill, { borderColor: statusColor }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
            </View>
          </View>

          {project.description ? (
            <Text style={[styles.description, { color: colors.textMuted }]} numberOfLines={2}>
              {project.description}
            </Text>
          ) : null}

          <Text style={[styles.date, { color: colors.textFaint }]}>Updated {updatedAt}</Text>
        </View>

        <TouchableOpacity
          ref={menuBtnRef}
          style={styles.menuBtn}
          onPress={(e) => { e.stopPropagation(); openDropdown(); }}
          hitSlop={8}
        >
          <Ionicons name="ellipsis-vertical" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </TouchableOpacity>

      {/* ── Dropdown ──────────────────────────────────────────── */}
      <Modal visible={dropdownVisible} transparent animationType="none" onRequestClose={() => setDropdownVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>

        <View style={[
          styles.dropdown,
          { top: dropdownPos.top, right: dropdownPos.right, backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong },
        ]}>
          <TouchableOpacity style={styles.dropdownItem} onPress={handleEditTitlePress}>
            <Ionicons name="pencil-outline" size={15} color={colors.textMuted} />
            <Text style={[styles.dropdownItemText, { color: colors.textPrimary }]}>Edit Title</Text>
          </TouchableOpacity>

          <View style={[styles.dropdownDivider, { backgroundColor: colors.border }]} />

          <TouchableOpacity style={styles.dropdownItem} onPress={handleDeletePress}>
            <Ionicons name="trash-outline" size={15} color={colors.error} />
            <Text style={[styles.dropdownItemText, { color: colors.error }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* ── Rename dialog ─────────────────────────────────────── */}
      <Modal visible={renameVisible} transparent animationType="fade" onRequestClose={() => setRenameVisible(false)}>
        <TouchableWithoutFeedback onPress={() => !isBusy && setRenameVisible(false)}>
          <View style={styles.dialogBackdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.dialogWrapper} pointerEvents="box-none">
          <View style={[styles.dialog, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong }]}>
            <Text style={[styles.dialogTitle, { color: colors.textPrimary }]}>Edit Title</Text>

            <TextInput
              style={[styles.dialogInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary }]}
              value={renameText}
              onChangeText={setRenameText}
              placeholder="Project name"
              placeholderTextColor={colors.textFaint}
              autoFocus
              maxLength={80}
              returnKeyType="done"
              onSubmitEditing={handleRenameConfirm}
              selectTextOnFocus
            />

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={[styles.dialogCancelBtn, { backgroundColor: colors.surface }]}
                onPress={() => setRenameVisible(false)}
                disabled={isBusy}
              >
                <Text style={[styles.dialogCancelText, { color: colors.textMuted }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dialogSaveBtn, { backgroundColor: colors.primary }, (!renameText.trim() || isBusy) && styles.btnDisabled]}
                onPress={handleRenameConfirm}
                disabled={!renameText.trim() || isBusy}
              >
                {isBusy
                  ? <ActivityIndicator size="small" color="#fff" />
                  : <Text style={styles.dialogSaveText}>Save</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
    borderLeftWidth: 4,
    overflow: 'hidden',
  },
  body:        { flex: 1, padding: 14 },
  nameRow:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  name:        { flex: 1, fontSize: 15, fontWeight: '600' },
  statusPill:  { borderRadius: 10, borderWidth: 1, paddingHorizontal: 7, paddingVertical: 2 },
  statusText:  { fontSize: 10, fontWeight: '600' },
  description: { fontSize: 13, lineHeight: 18, marginBottom: 6 },
  date:        { fontSize: 11 },
  menuBtn: {
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 16,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },

  dropdown: {
    position: 'absolute',
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 12,
    overflow: 'hidden',
  },
  dropdownItem:     { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 13 },
  dropdownItemText: { fontSize: 14, fontWeight: '500' },
  dropdownDivider:  { height: 1 },

  dialogBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  dialogWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  dialog: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  dialogTitle:      { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  dialogInput:      { borderRadius: 10, borderWidth: 1, fontSize: 15, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16 },
  dialogActions:    { flexDirection: 'row', gap: 10 },
  dialogCancelBtn:  { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  dialogCancelText: { fontSize: 14, fontWeight: '500' },
  dialogSaveBtn:    { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  dialogSaveText:   { color: '#fff', fontSize: 14, fontWeight: '600' },
  btnDisabled:      { opacity: 0.4 },
});
