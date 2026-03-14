import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { getUserProfile, saveUserProfile, getWorkoutHistory, getTotalStats } from '../utils/storage';
import { EXERCISES } from '../data/exercises';

const { width } = Dimensions.get('window');

const GOALS = ['Get Fit', 'Lose Weight', 'Build Muscle', 'Improve Endurance', 'Stay Healthy'];
const AVATAR_OPTIONS = ['🏋️', '🤸', '🏃', '🧘', '⚡', '🦁'];

function AchievementBadge({ icon, title, description, unlocked }) {
  return (
    <View style={[styles.badge, !unlocked && styles.badgeLocked]}>
      <Text style={[styles.badgeIcon, !unlocked && { opacity: 0.3 }]}>{icon}</Text>
      <Text style={[styles.badgeTitle, !unlocked && styles.badgeLockedText]}>{title}</Text>
      <Text style={[styles.badgeDesc, !unlocked && styles.badgeLockedText]}>{description}</Text>
    </View>
  );
}

function EditField({ label, value, onChangeText, keyboardType = 'default', suffix }) {
  return (
    <View style={styles.editField}>
      <Text style={styles.editFieldLabel}>{label}</Text>
      <View style={styles.editFieldRow}>
        <TextInput
          style={styles.editInput}
          value={String(value)}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          placeholderTextColor={COLORS.textMuted}
          selectionColor={COLORS.primary}
        />
        {suffix && <Text style={styles.editFieldSuffix}>{suffix}</Text>}
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ totalWorkouts: 0, totalCalories: 0, totalMinutes: 0, currentStreak: 0 });
  const [editing, setEditing] = useState(false);
  const [draftProfile, setDraftProfile] = useState(null);

  const loadData = async () => {
    const p = await getUserProfile();
    setProfile(p);
    setDraftProfile({ ...p });
    const h = await getWorkoutHistory();
    setStats(getTotalStats(h));
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleSave = async () => {
    await saveUserProfile(draftProfile);
    setProfile(draftProfile);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraftProfile({ ...profile });
    setEditing(false);
  };

  const bmi = profile
    ? (profile.weight / ((profile.height / 100) ** 2)).toFixed(1)
    : '—';

  const bmiCategory =
    bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';

  const bmiColor =
    bmi < 18.5 ? COLORS.warning : bmi < 25 ? COLORS.success : bmi < 30 ? COLORS.warning : COLORS.error;

  const achievements = [
    { icon: '🥇', title: 'First Workout', description: 'Complete 1 workout', unlocked: stats.totalWorkouts >= 1 },
    { icon: '🔥', title: 'On Fire', description: '3 day streak', unlocked: stats.currentStreak >= 3 },
    { icon: '💪', title: 'Dedicated', description: '10 workouts done', unlocked: stats.totalWorkouts >= 10 },
    { icon: '⚡', title: 'Power User', description: 'Burn 500+ cal', unlocked: stats.totalCalories >= 500 },
    { icon: '🏆', title: 'Champion', description: '25 workouts done', unlocked: stats.totalWorkouts >= 25 },
    { icon: '🌟', title: 'Legend', description: '7 day streak', unlocked: stats.currentStreak >= 7 },
  ];

  const favoriteExercise = EXERCISES[Math.floor(Math.random() * EXERCISES.length)];

  if (!profile) return null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={['#1A0A04', COLORS.background]}
        style={styles.headerGrad}
      >
        <View style={styles.avatarRow}>
          <View style={styles.avatarWrap}>
            {editing ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.avatarPickerScroll}>
                {AVATAR_OPTIONS.map((a) => (
                  <TouchableOpacity
                    key={a}
                    style={[
                      styles.avatarOption,
                      (draftProfile?.avatar || '🏋️') === a && styles.avatarOptionActive,
                    ]}
                    onPress={() => setDraftProfile((p) => ({ ...p, avatar: a }))}
                  >
                    <Text style={styles.avatarOptionText}>{a}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.avatarEmoji}>{profile.avatar || '🏋️'}</Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={editing ? handleSave : () => setEditing(true)}
          >
            <Text style={styles.editBtnText}>{editing ? '✓ Save' : '✏️ Edit'}</Text>
          </TouchableOpacity>
        </View>

        {editing ? (
          <View style={styles.nameEditRow}>
            <TextInput
              style={styles.nameInput}
              value={draftProfile?.name || ''}
              onChangeText={(v) => setDraftProfile((p) => ({ ...p, name: v }))}
              placeholderTextColor={COLORS.textMuted}
              placeholder="Your name"
              selectionColor={COLORS.primary}
            />
          </View>
        ) : (
          <>
            <Text style={styles.profileName}>{profile.name}</Text>
            <Text style={styles.profileGoal}>Goal: {profile.goal}</Text>
            <Text style={styles.profileJoined}>
              Member since{' '}
              {new Date(profile.joinDate).toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          </>
        )}
      </LinearGradient>

      {/* Key stats */}
      <View style={styles.statsRow}>
        {[
          { label: 'Workouts', value: stats.totalWorkouts, icon: '🏋️' },
          { label: 'Calories', value: `${stats.totalCalories}`, icon: '🔥' },
          { label: 'Streak', value: `${stats.currentStreak}d`, icon: '⚡' },
          { label: 'Minutes', value: stats.totalMinutes, icon: '⏱' },
        ].map((s) => (
          <View key={s.label} style={styles.statItem}>
            <Text style={styles.statIcon}>{s.icon}</Text>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Body stats / Edit form */}
      <View style={styles.bodyCard}>
        <Text style={styles.sectionTitle}>Body Stats</Text>
        {editing ? (
          <View style={styles.editForm}>
            <EditField
              label="Age"
              value={draftProfile?.age || ''}
              onChangeText={(v) => setDraftProfile((p) => ({ ...p, age: v }))}
              keyboardType="numeric"
              suffix="yrs"
            />
            <EditField
              label="Weight"
              value={draftProfile?.weight || ''}
              onChangeText={(v) => setDraftProfile((p) => ({ ...p, weight: v }))}
              keyboardType="decimal-pad"
              suffix="kg"
            />
            <EditField
              label="Height"
              value={draftProfile?.height || ''}
              onChangeText={(v) => setDraftProfile((p) => ({ ...p, height: v }))}
              keyboardType="numeric"
              suffix="cm"
            />
            <Text style={styles.editFieldLabel}>Goal</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.goalScroll}>
              {GOALS.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.goalChip, draftProfile?.goal === g && styles.goalChipActive]}
                  onPress={() => setDraftProfile((p) => ({ ...p, goal: g }))}
                >
                  <Text style={[styles.goalChipText, draftProfile?.goal === g && styles.goalChipTextActive]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.bodyStats}>
            {[
              { label: 'Age', value: `${profile.age} years` },
              { label: 'Weight', value: `${profile.weight} kg` },
              { label: 'Height', value: `${profile.height} cm` },
            ].map((s) => (
              <View key={s.label} style={styles.bodyStatRow}>
                <Text style={styles.bodyStatLabel}>{s.label}</Text>
                <Text style={styles.bodyStatValue}>{s.value}</Text>
              </View>
            ))}
            <View style={[styles.bodyStatRow, styles.bmiRow]}>
              <Text style={styles.bodyStatLabel}>BMI</Text>
              <View style={styles.bmiRight}>
                <Text style={[styles.bodyStatValue, { color: bmiColor }]}>{bmi}</Text>
                <View style={[styles.bmiChip, { backgroundColor: bmiColor + '22' }]}>
                  <Text style={[styles.bmiChipText, { color: bmiColor }]}>{bmiCategory}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Achievements */}
      <View style={styles.achievementsCard}>
        <Text style={styles.sectionTitle}>
          Achievements{' '}
          <Text style={styles.achievementCount}>
            {achievements.filter((a) => a.unlocked).length}/{achievements.length}
          </Text>
        </Text>
        <View style={styles.badgesGrid}>
          {achievements.map((a) => (
            <AchievementBadge key={a.title} {...a} />
          ))}
        </View>
      </View>

      {/* Favorite exercise */}
      <View style={styles.favoriteCard}>
        <Text style={styles.sectionTitle}>Explore Next</Text>
        <View style={styles.favoriteInner}>
          <Text style={styles.favoriteIcon}>{favoriteExercise.icon}</Text>
          <View style={styles.favoriteInfo}>
            <Text style={styles.favoriteName}>{favoriteExercise.name}</Text>
            <Text style={styles.favoriteDesc}>{favoriteExercise.category} · {favoriteExercise.difficulty}</Text>
          </View>
          <Text style={styles.favoriteCalories}>
            {favoriteExercise.caloriesPerRep
              ? `~${(favoriteExercise.caloriesPerRep * 15).toFixed(0)} cal`
              : `${favoriteExercise.caloriesPerMinute} cal/min`}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SPACING.xxl },
  headerGrad: { padding: SPACING.md, paddingTop: SPACING.lg, marginBottom: SPACING.md },
  avatarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md },
  avatarWrap: { alignItems: 'flex-start' },
  avatarEmoji: { fontSize: 64 },
  avatarPickerScroll: { maxWidth: width - SPACING.md * 4 - 80 },
  avatarOption: { padding: SPACING.sm, borderRadius: RADIUS.sm, marginRight: SPACING.sm },
  avatarOptionActive: { backgroundColor: COLORS.primary + '44' },
  avatarOptionText: { fontSize: 32 },
  editBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editBtnText: { fontSize: 13, color: COLORS.text, ...FONTS.semibold },
  profileName: { fontSize: 28, color: COLORS.text, ...FONTS.heavy },
  profileGoal: { fontSize: 14, color: COLORS.primary, ...FONTS.medium, marginTop: 2 },
  profileJoined: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  nameEditRow: { marginBottom: SPACING.sm },
  nameInput: {
    fontSize: 24,
    color: COLORS.text,
    ...FONTS.bold,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.primary,
    paddingBottom: 4,
  },

  statsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statValue: { fontSize: 20, color: COLORS.primary, ...FONTS.bold },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, ...FONTS.medium },

  bodyCard: {
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  sectionTitle: { fontSize: 16, color: COLORS.text, ...FONTS.bold, marginBottom: SPACING.md },
  bodyStats: {},
  bodyStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  bmiRow: { borderBottomWidth: 0 },
  bodyStatLabel: { fontSize: 14, color: COLORS.textSecondary },
  bodyStatValue: { fontSize: 16, color: COLORS.text, ...FONTS.semibold },
  bmiRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  bmiChip: { borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3 },
  bmiChipText: { fontSize: 11, ...FONTS.semibold },

  editForm: { gap: SPACING.md },
  editField: {},
  editFieldLabel: { fontSize: 12, color: COLORS.textMuted, ...FONTS.medium, marginBottom: 4 },
  editFieldRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surfaceLight, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  editInput: { flex: 1, fontSize: 16, color: COLORS.text, paddingVertical: 12 },
  editFieldSuffix: { fontSize: 14, color: COLORS.textMuted },
  goalScroll: { marginTop: 4 },
  goalChip: { paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, marginRight: SPACING.sm },
  goalChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  goalChipText: { fontSize: 13, color: COLORS.textSecondary, ...FONTS.medium },
  goalChipTextActive: { color: '#fff' },
  cancelBtn: { paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 14, color: COLORS.textSecondary },

  achievementsCard: {
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  achievementCount: { color: COLORS.primary, fontSize: 14 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  badge: {
    width: (width - SPACING.md * 2 - SPACING.md - SPACING.sm * 2) / 3,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  badgeLocked: { opacity: 0.5 },
  badgeIcon: { fontSize: 28, marginBottom: 4 },
  badgeTitle: { fontSize: 11, color: COLORS.text, ...FONTS.semibold, textAlign: 'center' },
  badgeDesc: { fontSize: 9, color: COLORS.textMuted, textAlign: 'center', marginTop: 2 },
  badgeLockedText: { color: COLORS.textMuted },

  favoriteCard: {
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  favoriteInner: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  favoriteIcon: { fontSize: 36 },
  favoriteInfo: { flex: 1 },
  favoriteName: { fontSize: 16, color: COLORS.text, ...FONTS.semibold },
  favoriteDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  favoriteCalories: { fontSize: 14, color: COLORS.primary, ...FONTS.bold },
});
