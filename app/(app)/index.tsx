import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AntDesign } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useProjectStore } from '../../src/stores/projectStore';
import { useChatStore } from '../../src/stores/chatStore';
import { ProjectCard } from '../../src/components/projects/ProjectCard';
import { CreateProjectModal } from '../../src/components/projects/CreateProjectModal';
import { LoadingSpinner } from '../../src/components/common/LoadingSpinner';
import { useTheme } from '../../src/theme/ThemeContext';
import { Project } from '../../src/types';

export default function ProjectListScreen() {
  const {
    projects, fetchProjects, createProject, selectProject,
    deleteProject, renameProject, isLoading,
  } = useProjectStore();
  const { reset: resetChat } = useChatStore();
  const { colors } = useTheme();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleSelectProject = (project: Project) => {
    resetChat();
    selectProject(project);
    router.push(`/(app)/workspace/${project.id}`);
  };

  const handleCreate = async (name: string, description: string) => {
    setIsCreating(true);
    try {
      const project = await createProject({ name, description });
      setShowCreateModal(false);
      resetChat();
      selectProject(project);
      router.push(`/(app)/workspace/${project.id}`);
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading && projects.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* ── Header ─────────────────────────────────────── */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>WebForge</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>AI Website Builder</Text>
        </View>
      </View>

      {/* ── Section title ───────────────────────────────── */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Projects</Text>
        <Text style={[styles.projectCount, { color: colors.textFaint }]}>{projects.length}</Text>
      </View>

      {/* ── Project list ────────────────────────────────── */}
      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={handleSelectProject}
            onDelete={async (p) => { await deleteProject(p.id); }}
            onRename={async (p, name) => { await renameProject(p.id, name); }}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchProjects}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <AntDesign name="folder-open" size={40} color={colors.border} style={styles.emptyIcon} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No projects yet</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              Tap the + button to create your first AI-powered website
            </Text>
          </View>
        }
        contentContainerStyle={
          projects.length === 0 ? styles.emptyContainer : styles.listContent
        }
        showsVerticalScrollIndicator={false}
      />

      {/* ── FAB ──────────────────────────────────────────── */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
        onPress={() => setShowCreateModal(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <CreateProjectModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreate}
        isLoading={isCreating}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title:    { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 2 },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  sectionTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  projectCount: { fontSize: 12, fontWeight: '600' },

  listContent:    { paddingBottom: 100 },
  emptyContainer: { flex: 1 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyIcon:  { marginBottom: 16 },
  emptyTitle: { fontSize: 17, fontWeight: '600', marginBottom: 8 },
  emptyText:  { fontSize: 14, textAlign: 'center', lineHeight: 20 },

  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  fabIcon: { color: '#FFFFFF', fontSize: 30, lineHeight: 34, fontWeight: '300' },
});
