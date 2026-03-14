import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { getWorkoutHistory, getWeeklyStats, getTotalStats } from '../utils/storage';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - SPACING.md * 2;
const BAR_AREA_HEIGHT = 160;

// Custom bar chart using React Native Views (no external chart library needed)
function BarChart({ data, valueKey, color, maxValue, formatLabel }) {
  const max = maxValue || Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <View style={chartStyles.container}>
      {/* Bars */}
      <View style={chartStyles.barsRow}>
        {data.map((item, i) => {
          const barHeight = Math.max((item[valueKey] / max) * BAR_AREA_HEIGHT, item[valueKey] > 0 ? 4 : 0);
          return (
            <View key={i} style={chartStyles.barColumn}>
              <Text style={chartStyles.barValue}>
                {item[valueKey] > 0 ? formatLabel(item[valueKey]) : ''}
              </Text>
              <View style={chartStyles.barBackground}>
                <View
                  style={[
                    chartStyles.barFill,
                    { height: barHeight, backgroundColor: color },
                  ]}
                />
              </View>
              <Text style={chartStyles.barLabel}>{item.day}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const chartStyles = StyleSheet.create({
  container: { width: '100%' },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: BAR_AREA_HEIGHT + 50,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barValue: { fontSize: 9, color: COLORS.textMuted, ...FONTS.medium, height: 12 },
  barBackground: {
    width: 28,
    height: BAR_AREA_HEIGHT,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 6, minHeight: 0 },
  barLabel: { fontSize: 10, color: COLORS.textSecondary, ...FONTS.medium },
});

function StatCard({ icon, value, label, color = COLORS.primary, subtitle }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={styles.statCardIcon}>{icon}</Text>
      <Text style={[styles.statCardValue, { color }]}>{value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
      {subtitle && <Text style={styles.statCardSubtitle}>{subtitle}</Text>}
    </View>
  );
}

function HistoryItem({ session }) {
  return (
    <View style={styles.historyItem}>
      <View style={styles.historyLeft}>
        <View style={styles.historyDot} />
        <View>
          <Text style={styles.historyName}>{session.workoutName || session.exerciseName}</Text>
          <Text style={styles.historyDate}>
            {new Date(session.completedAt).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
      <View style={styles.historyRight}>
        <Text style={styles.historyCalories}>🔥 {session.caloriesBurned} cal</Text>
        <Text style={styles.historyDuration}>{session.durationMinutes} min</Text>
      </View>
    </View>
  );
}

// Generate sample history for demo purposes if history is empty
function generateSampleHistory() {
  const exercises = [
    { name: 'Push-Ups', calories: 45, duration: 15 },
    { name: 'Squats', calories: 52, duration: 18 },
    { name: 'Running', calories: 280, duration: 30 },
    { name: 'Plank', calories: 25, duration: 10 },
    { name: 'Burpees', calories: 120, duration: 20 },
    { name: 'Jump Rope', calories: 150, duration: 15 },
  ];

  const sessions = [];
  const now = new Date();

  // Spread 12 workouts across the past 2 weeks
  const offsets = [0, 1, 1, 2, 3, 4, 4, 5, 7, 8, 9, 11];
  offsets.forEach((daysAgo, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - daysAgo);
    d.setHours(7 + (i % 3) * 2, 30, 0, 0);
    const ex = exercises[i % exercises.length];
    sessions.push({
      id: `sample_${i}`,
      exerciseName: ex.name,
      workoutName: ex.name,
      caloriesBurned: ex.calories + Math.floor(Math.random() * 20),
      durationMinutes: ex.duration,
      totalSets: 3,
      completedAt: d.toISOString(),
    });
  });

  return sessions;
}

export default function ProgressScreen() {
  const [weeklyData, setWeeklyData] = useState([]);
  const [totalStats, setTotalStats] = useState({ totalWorkouts: 0, totalCalories: 0, totalMinutes: 0, currentStreak: 0 });
  const [history, setHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [chartType, setChartType] = useState('calories'); // 'calories' | 'workouts'

  const loadData = async () => {
    let h = await getWorkoutHistory();
    if (h.length === 0) h = generateSampleHistory();
    setHistory(h);
    setWeeklyData(getWeeklyStats(h));
    setTotalStats(getTotalStats(h));
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const weeklyCalMax = Math.max(...weeklyData.map((d) => d.calories), 1);
  const weeklyWorkoutMax = Math.max(...weeklyData.map((d) => d.workouts), 1);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Progress</Text>
        <Text style={styles.headerSubtitle}>Track your fitness journey</Text>
      </View>

      {/* Streak banner */}
      {totalStats.currentStreak > 0 && (
        <View style={styles.streakBanner}>
          <Text style={styles.streakFire}>🔥</Text>
          <View>
            <Text style={styles.streakTitle}>{totalStats.currentStreak} Day Streak!</Text>
            <Text style={styles.streakSubtitle}>Keep the momentum going</Text>
          </View>
        </View>
      )}

      {/* Overall stats */}
      <View style={styles.statsGrid}>
        <StatCard icon="🏋️" value={totalStats.totalWorkouts} label="Workouts" color={COLORS.primary} />
        <StatCard icon="🔥" value={`${totalStats.totalCalories}`} label="Calories" color="#FF4500" subtitle="kcal total" />
        <StatCard icon="⏱" value={`${totalStats.totalMinutes}`} label="Minutes" color={COLORS.warning} subtitle="total active" />
        <StatCard icon="🔥" value={`${totalStats.currentStreak}`} label="Day Streak" color={COLORS.success} />
      </View>

      {/* Weekly chart */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>This Week</Text>
          <View style={styles.chartToggleRow}>
            {['calories', 'workouts'].map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chartToggle, chartType === t && styles.chartToggleActive]}
                onPress={() => setChartType(t)}
              >
                <Text style={[styles.chartToggleText, chartType === t && styles.chartToggleTextActive]}>
                  {t === 'calories' ? '🔥 Cal' : '💪 Sets'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <BarChart
          data={weeklyData}
          valueKey={chartType}
          color={chartType === 'calories' ? COLORS.primary : COLORS.success}
          maxValue={chartType === 'calories' ? weeklyCalMax : weeklyWorkoutMax}
          formatLabel={(v) => (chartType === 'calories' ? `${v}` : `${v}`)}
        />

        <View style={styles.chartSummaryRow}>
          <View style={styles.chartSummaryItem}>
            <Text style={styles.chartSummaryValue}>
              {weeklyData.reduce((s, d) => s + d.calories, 0)}
            </Text>
            <Text style={styles.chartSummaryLabel}>cal this week</Text>
          </View>
          <View style={styles.chartSummaryDivider} />
          <View style={styles.chartSummaryItem}>
            <Text style={styles.chartSummaryValue}>
              {weeklyData.reduce((s, d) => s + d.workouts, 0)}
            </Text>
            <Text style={styles.chartSummaryLabel}>workouts</Text>
          </View>
          <View style={styles.chartSummaryDivider} />
          <View style={styles.chartSummaryItem}>
            <Text style={styles.chartSummaryValue}>
              {weeklyData.filter((d) => d.workouts > 0).length}/7
            </Text>
            <Text style={styles.chartSummaryLabel}>active days</Text>
          </View>
        </View>
      </View>

      {/* Calorie breakdown */}
      <View style={styles.breakdownCard}>
        <Text style={styles.sectionTitle}>Calorie Breakdown</Text>
        {weeklyData.filter((d) => d.calories > 0).length === 0 ? (
          <Text style={styles.emptyText}>No data this week. Start a workout!</Text>
        ) : (
          weeklyData.map((d, i) =>
            d.calories > 0 ? (
              <View key={i} style={styles.breakdownRow}>
                <Text style={styles.breakdownDay}>{d.day}</Text>
                <View style={styles.breakdownBarBg}>
                  <View
                    style={[
                      styles.breakdownBarFill,
                      { width: `${(d.calories / weeklyCalMax) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.breakdownValue}>{d.calories}</Text>
              </View>
            ) : null
          )
        )}
      </View>

      {/* Recent workouts */}
      <View style={styles.historyCard}>
        <Text style={styles.sectionTitle}>Recent Workouts</Text>
        {history.length === 0 ? (
          <Text style={styles.emptyText}>No workouts logged yet.</Text>
        ) : (
          history.slice(0, 10).map((session) => (
            <HistoryItem key={session.id} session={session} />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: SPACING.xxl },
  header: { paddingHorizontal: SPACING.md, paddingTop: SPACING.lg, paddingBottom: SPACING.md },
  headerTitle: { fontSize: 28, color: COLORS.text, ...FONTS.bold },
  headerSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },

  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.primary + '22',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '44',
  },
  streakFire: { fontSize: 36 },
  streakTitle: { fontSize: 16, color: COLORS.text, ...FONTS.bold },
  streakSubtitle: { fontSize: 12, color: COLORS.textSecondary },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.sm,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
  },
  statCard: {
    flex: 1,
    minWidth: (width - SPACING.md * 2 - SPACING.sm) / 2 - 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  statCardIcon: { fontSize: 22, marginBottom: 4 },
  statCardValue: { fontSize: 28, ...FONTS.heavy, lineHeight: 32 },
  statCardLabel: { fontSize: 12, color: COLORS.textSecondary, ...FONTS.medium },
  statCardSubtitle: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },

  chartCard: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  chartTitle: { fontSize: 18, color: COLORS.text, ...FONTS.bold },
  chartToggleRow: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: RADIUS.sm, padding: 2, gap: 2 },
  chartToggle: { paddingHorizontal: SPACING.sm, paddingVertical: 5, borderRadius: RADIUS.sm - 2 },
  chartToggleActive: { backgroundColor: COLORS.primary },
  chartToggleText: { fontSize: 11, color: COLORS.textSecondary, ...FONTS.medium },
  chartToggleTextActive: { color: '#fff' },
  chartSummaryRow: { flexDirection: 'row', marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  chartSummaryItem: { flex: 1, alignItems: 'center' },
  chartSummaryValue: { fontSize: 18, color: COLORS.text, ...FONTS.bold },
  chartSummaryLabel: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  chartSummaryDivider: { width: 1, backgroundColor: COLORS.border },

  breakdownCard: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  sectionTitle: { fontSize: 16, color: COLORS.text, ...FONTS.bold, marginBottom: SPACING.md },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm, gap: SPACING.sm },
  breakdownDay: { width: 30, fontSize: 12, color: COLORS.textSecondary, ...FONTS.medium },
  breakdownBarBg: { flex: 1, height: 8, backgroundColor: COLORS.border, borderRadius: 4, overflow: 'hidden' },
  breakdownBarFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  breakdownValue: { width: 34, fontSize: 11, color: COLORS.textMuted, textAlign: 'right', ...FONTS.medium },
  emptyText: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', paddingVertical: SPACING.md },

  historyCard: {
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  historyLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  historyDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  historyName: { fontSize: 14, color: COLORS.text, ...FONTS.semibold },
  historyDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  historyRight: { alignItems: 'flex-end' },
  historyCalories: { fontSize: 13, color: COLORS.primary, ...FONTS.semibold },
  historyDuration: { fontSize: 11, color: COLORS.textMuted },
});
