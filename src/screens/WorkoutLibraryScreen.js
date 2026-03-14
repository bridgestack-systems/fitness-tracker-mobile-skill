import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { EXERCISES, WORKOUTS } from '../data/exercises';

const { width } = Dimensions.get('window');

const CATEGORIES = ['All', 'Strength', 'Cardio', 'Core', 'HIIT'];
const DIFFICULTY_COLORS = {
  Beginner: '#4CAF50',
  Intermediate: '#FFC107',
  Advanced: '#F44336',
};

function ExerciseCard({ exercise, onPress }) {
  return (
    <TouchableOpacity style={styles.exerciseCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.exerciseCardLeft}>
        <View style={styles.exerciseIconWrap}>
          <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
        </View>
        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={styles.exerciseMuscles}>{exercise.muscleGroups.join(' · ')}</Text>
          <View style={styles.exerciseBadgeRow}>
            <View
              style={[
                styles.difficultyBadge,
                { backgroundColor: DIFFICULTY_COLORS[exercise.difficulty] + '22' },
              ]}
            >
              <Text
                style={[
                  styles.difficultyText,
                  { color: DIFFICULTY_COLORS[exercise.difficulty] },
                ]}
              >
                {exercise.difficulty}
              </Text>
            </View>
            <Text style={styles.caloriesText}>
              {exercise.caloriesPerRep
                ? `~${(exercise.caloriesPerRep * (exercise.defaultReps || 15)).toFixed(0)} cal/set`
                : `~${exercise.caloriesPerMinute} cal/min`}
            </Text>
          </View>
        </View>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

function WorkoutCard({ workout, onPress }) {
  return (
    <TouchableOpacity style={styles.workoutCard} onPress={onPress} activeOpacity={0.8}>
      <LinearGradient
        colors={['#1E1E1E', '#252525']}
        style={styles.workoutCardInner}
      >
        <View style={styles.workoutCardTop}>
          <Text style={styles.workoutCardIcon}>{workout.icon}</Text>
          <View
            style={[
              styles.difficultyBadge,
              { backgroundColor: DIFFICULTY_COLORS[workout.difficulty] + '22' },
            ]}
          >
            <Text
              style={[
                styles.difficultyText,
                { color: DIFFICULTY_COLORS[workout.difficulty] },
              ]}
            >
              {workout.difficulty}
            </Text>
          </View>
        </View>
        <Text style={styles.workoutCardName}>{workout.name}</Text>
        <Text style={styles.workoutCardDesc} numberOfLines={2}>
          {workout.description}
        </Text>
        <View style={styles.workoutCardMeta}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>⏱</Text>
            <Text style={styles.metaText}>{workout.duration}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>🔥</Text>
            <Text style={styles.metaText}>{workout.calories} cal</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>💪</Text>
            <Text style={styles.metaText}>{workout.exercises.length} exercises</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

function ExerciseDetailModal({ exercise, visible, onClose, onStart }) {
  if (!exercise) return null;
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalIcon}>{exercise.icon}</Text>
              <View style={styles.modalTitleArea}>
                <Text style={styles.modalTitle}>{exercise.name}</Text>
                <Text style={styles.modalCategory}>{exercise.category}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.modalClose}>
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDescription}>{exercise.description}</Text>

            <View style={styles.modalStats}>
              {[
                { label: 'Equipment', value: exercise.equipment },
                { label: 'Difficulty', value: exercise.difficulty },
                {
                  label: 'Default',
                  value: exercise.defaultReps
                    ? `${exercise.defaultSets} × ${exercise.defaultReps} reps`
                    : `${exercise.defaultSets} × ${exercise.duration} min`,
                },
                {
                  label: 'Burns',
                  value: exercise.caloriesPerRep
                    ? `${exercise.caloriesPerRep} cal/rep`
                    : `${exercise.caloriesPerMinute} cal/min`,
                },
              ].map((stat) => (
                <View key={stat.label} style={styles.statItem}>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.sectionTitle}>How to do it</Text>
            {exercise.instructions.map((step, i) => (
              <View key={i} style={styles.instructionRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={styles.instructionText}>{step}</Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Target Muscles</Text>
            <View style={styles.muscleTagRow}>
              {exercise.muscleGroups.map((m) => (
                <View key={m} style={styles.muscleTag}>
                  <Text style={styles.muscleTagText}>{m}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={styles.startBtnWrapper}
              onPress={() => { onClose(); onStart(exercise); }}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#FF6B35', '#FF8C61']}
                style={styles.startBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.startBtnText}>Start Exercise</Text>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export default function WorkoutLibraryScreen({ navigation }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTab, setActiveTab] = useState('exercises'); // 'exercises' | 'workouts'
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filteredExercises =
    activeCategory === 'All'
      ? EXERCISES
      : EXERCISES.filter((e) => e.category === activeCategory);

  const handleExercisePress = (exercise) => {
    setSelectedExercise(exercise);
    setModalVisible(true);
  };

  const handleStartExercise = (exercise) => {
    navigation.navigate('ActiveWorkout', { exercise });
  };

  const handleStartWorkout = (workout) => {
    const firstExercise = EXERCISES.find((e) => e.id === workout.exercises[0].exerciseId);
    navigation.navigate('ActiveWorkout', {
      exercise: firstExercise,
      workout,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Library</Text>
          <Text style={styles.headerSubtitle}>Choose your workout</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{EXERCISES.length} exercises</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['exercises', 'workouts'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'exercises' ? '🏋️ Exercises' : '📋 Workouts'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Category filter (exercises only) */}
      {activeTab === 'exercises' && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryPill, activeCategory === cat && styles.categoryPillActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryPillText,
                  activeCategory === cat && styles.categoryPillTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* List */}
      {activeTab === 'exercises' ? (
        <FlatList
          data={filteredExercises}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ExerciseCard exercise={item} onPress={() => handleExercisePress(item)} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={WORKOUTS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <WorkoutCard workout={item} onPress={() => handleStartWorkout(item)} />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <ExerciseDetailModal
        exercise={selectedExercise}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onStart={handleStartExercise}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  headerTitle: { fontSize: 28, color: COLORS.text, ...FONTS.bold },
  headerSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  countBadge: {
    backgroundColor: COLORS.primary + '22',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  countText: { fontSize: 12, color: COLORS.primary, ...FONTS.semibold },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.medium },
  tabTextActive: { color: '#fff', ...FONTS.semibold },
  categoryRow: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm, gap: SPACING.sm },
  categoryPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryPillText: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.medium },
  categoryPillTextActive: { color: '#fff' },
  listContent: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl },

  // Exercise card
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  exerciseCardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  exerciseIconWrap: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  exerciseIcon: { fontSize: 26 },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: 16, color: COLORS.text, ...FONTS.semibold, marginBottom: 2 },
  exerciseMuscles: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 6 },
  exerciseBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  difficultyBadge: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 2 },
  difficultyText: { fontSize: 11, ...FONTS.semibold },
  caloriesText: { fontSize: 11, color: COLORS.textMuted },
  chevron: { fontSize: 24, color: COLORS.textMuted, marginLeft: SPACING.sm },

  // Workout card
  workoutCard: { marginBottom: SPACING.md, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.card },
  workoutCardInner: { padding: SPACING.md, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border },
  workoutCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  workoutCardIcon: { fontSize: 32 },
  workoutCardName: { fontSize: 20, color: COLORS.text, ...FONTS.bold, marginBottom: 4 },
  workoutCardDesc: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.md, lineHeight: 18 },
  workoutCardMeta: { flexDirection: 'row', gap: SPACING.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaIcon: { fontSize: 12 },
  metaText: { fontSize: 12, color: COLORS.textSecondary, ...FONTS.medium },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
    maxHeight: '90%',
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, alignSelf: 'center', marginBottom: SPACING.md },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  modalIcon: { fontSize: 40, marginRight: SPACING.md },
  modalTitleArea: { flex: 1 },
  modalTitle: { fontSize: 22, color: COLORS.text, ...FONTS.bold },
  modalCategory: { fontSize: 13, color: COLORS.primary, ...FONTS.medium },
  modalClose: { padding: 8 },
  modalCloseText: { fontSize: 18, color: COLORS.textSecondary },
  modalDescription: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22, marginBottom: SPACING.lg },
  modalStats: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.lg },
  statItem: { backgroundColor: COLORS.surfaceLight, borderRadius: RADIUS.md, padding: SPACING.md, flex: 1, minWidth: (width - SPACING.lg * 2 - SPACING.sm) / 2 - 1 },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginBottom: 4, ...FONTS.medium },
  statValue: { fontSize: 14, color: COLORS.text, ...FONTS.semibold },
  sectionTitle: { fontSize: 16, color: COLORS.text, ...FONTS.bold, marginBottom: SPACING.md },
  instructionRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.sm, gap: SPACING.sm },
  stepNumber: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  stepNumberText: { fontSize: 12, color: '#fff', ...FONTS.bold },
  instructionText: { flex: 1, fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  muscleTagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl },
  muscleTag: { backgroundColor: COLORS.primary + '22', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  muscleTagText: { fontSize: 12, color: COLORS.primary, ...FONTS.semibold },
  startBtnWrapper: { borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.button },
  startBtn: { paddingVertical: 18, alignItems: 'center' },
  startBtnText: { fontSize: 18, color: '#fff', ...FONTS.bold },
});
