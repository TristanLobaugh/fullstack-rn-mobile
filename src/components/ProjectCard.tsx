import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Project, ProjectStatus } from '../types/project';

interface ProjectCardProps {
  project: Project;
  onPress?: (project: Project) => void;
}

const STATUS_CONFIG: Record<
    ProjectStatus,
    { label: string; bg: string; text: string}
> = {
    planned: { label: 'Planned', bg: '#E2E8F0', text: '#334155' },
    in_progress: { label: 'In Progress', bg: '#DBEAFE', text: '#1D4ED8' },
    completed: { label: 'Completed', bg: '#DCFCE7', text: '#15803D' },
};

export function ProjectCard({ project, onPress }: ProjectCardProps) {
    const statusStyle = STATUS_CONFIG[project.status];
    const completedSteps = project.steps.filter((s) => s.completed).length;
  
    return (
      <Pressable
        onPress={() => onPress?.(project)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{project.title}</Text>
          <View style={[styles.badge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.badgeText, { color: statusStyle.text }]}>
              {statusStyle.label}
            </Text>
          </View>
        </View>
  
        {project.room ? <Text style={styles.room}>{project.room}</Text> : null}
  
        <Text style={styles.meta}>
          Steps: {completedSteps}/{project.steps.length} · Materials:{' '}
          {project.materials.length}
        </Text>
      </Pressable>
    );
  }

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardPressed: {
    opacity: 0.75,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#0F172A',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  room: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  meta: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 10,
  },
});
  