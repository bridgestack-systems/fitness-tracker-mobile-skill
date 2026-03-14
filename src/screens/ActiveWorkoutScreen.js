import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Vibration,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';
import { saveWorkoutSession } from '../utils/storage';

const { width } = Dimensions.get('window');

const TIMER_STATES = { IDLE: 'idle', RUNNING: 'running', PAUSED: 'paused', RESTING: 'resting' };
const REST_DURATION = 30; // seconds between sets

function CircularTimer({ elapsed, total, size = 200, color = COLORS.primary }) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? Math.min(elapsed / total, 1) : 0;
  const strokeDash = circumference * (1 - progress);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Background track */}
      <View
        style={{
          position: 'absolute',
          width: size - 20,
          height: size - 20,
          borderRadius: (size - 20) / 2,
          borderWidth: 8,
          borderColor: COLORS.border,
        }}
      />
      {/* Progress arc approximation using rotation */}
      <View
        style={{
          position: 'absolute',
          width: size - 20,
          height: size - 20,
          borderRadius: (size - 20) / 2,
          borderWidth: 8,
          borderColor: 'transparent',
          borderTopColor: progress > 0 ? color : 'transparent',
          borderRightColor: progress > 0.25 ? color : 'transparent',
          borderBottomColor: progress > 0.5 ? color : 'transparent',
          borderLeftColor: progress > 0.75 ? color : 'transparent',
          transform: [{ rotate: '-90deg' }],
        }}
      />
    </View>
  );
}

export default function ActiveWorkoutScreen({ route, navigation }) {
  const { exercise, workout } = route.params || {};

  const [currentSet, setCurrentSet] = useState(1);
  const [repCount, setRepCount] = useState(0);
  const [timerState, setTimerState] = useState(TIMER_STATES.IDLE);
  const [elapsed, setElapsed] = useState(0);
  const [restElapsed, setRestElapsed] = useState(0);
  const [setsCompleted, setSetsCompleted] = useState([]);
  const [workoutStartTime] = useState(Date.now());

  const totalSets = exercise?.defaultSets || 3;
  const targetReps = exercise?.defaultReps || null;
  const targetDuration = exercise?.duration ? exercise.duration * 60 : null; // convert min→sec

  const timerRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const repAnim = useRef(new Animated.Value(1)).current;

  // Timer tick
  useEffect(() => {
    if (timerState === TIMER_STATES.RUNNING) {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => {
          const next = prev + 1;
          if (targetDuration && next >= targetDuration) {
            handleAutoCompleteSet();
          }
          return next;
        });
      }, 1000);
    } else if (timerState === TIMER_STATES.RESTING) {
      timerRef.current = setInterval(() => {
        setRestElapsed((prev) => {
          if (prev + 1 >= REST_DURATION) {
            clearInterval(timerRef.current);
            setTimerState(TIMER_STATES.IDLE);
            setRestElapsed(0);
            Vibration.vibrate([0, 200, 100, 200]);
            return REST_DURATION;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerState]);

  // Pulse animation when running
  useEffect(() => {
    if (timerState === TIMER_STATES.RUNNING) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [timerState]);

  const handleAutoCompleteSet = useCallback(() => {
    clearInterval(timerRef.current);
    completeCurrentSet(targetDuration);
  }, [targetDuration, currentSet]);

  const completeCurrentSet = (repsOrDuration) => {
    Vibration.vibrate(100);
    const setData = {
      set: currentSet,
      value: repsOrDuration || repCount,
      timestamp: Date.now(),
    };
    setSetsCompleted((prev) => [...prev, setData]);

    if (currentSet >= totalSets) {
      finishWorkout([...setsCompleted, setData]);
    } else {
      setCurrentSet((prev) => prev + 1);
      setRepCount(0);
      setElapsed(0);
      setTimerState(TIMER_STATES.RESTING);
    }
  };

  const handleCompleteSet = () => {
    if (timerState === TIMER_STATES.RESTING) return;
    completeCurrentSet(targetReps ? repCount : elapsed);
  };

  const handleAddRep = () => {
    if (timerState !== TIMER_STATES.RUNNING && timerState !== TIMER_STATES.IDLE) return;
    if (timerState === TIMER_STATES.IDLE) setTimerState(TIMER_STATES.RUNNING);
    Animated.sequence([
      Animated.timing(repAnim, { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.spring(repAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setRepCount((prev) => prev + 1);
    Vibration.vibrate(30);
  };

  const handleStartTimer = () => {
    if (timerState === TIMER_STATES.IDLE) setTimerState(TIMER_STATES.RUNNING);
    else if (timerState === TIMER_STATES.RUNNING) setTimerState(TIMER_STATES.PAUSED);
    else if (timerState === TIMER_STATES.PAUSED) setTimerState(TIMER_STATES.RUNNING);
  };

  const finishWorkout = async (finalSets) => {
    const durationMs = Date.now() - workoutStartTime;
    const caloriesBurned = exercise?.caloriesPerRep
      ? finalSets.reduce((sum, s) => sum + (s.value || 0) * exercise.caloriesPerRep, 0)
      : exercise?.caloriesPerMinute
      ? Math.round((durationMs / 60000) * exercise.caloriesPerMinute)
      : 50;

    const session = {
      id: Date.now().toString(),
      exerciseId: exercise?.id,
      exerciseName: exercise?.name,
      workoutName: workout?.name || exercise?.name,
      sets: finalSets,
      totalSets: totalSets,
      caloriesBurned: Math.round(caloriesBurned),
      durationMinutes: Math.round(durationMs / 60000),
      completedAt: new Date().toISOString(),
    };

    await saveWorkoutSession(session);

    navigation.replace('WorkoutComplete', { session });
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const isTimeBased = !!targetDuration;
  const isResting = timerState === TIMER_STATES.RESTING;
  const isIdle = timerState === TIMER_STATES.IDLE;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() =>
            Alert.alert('End Workout', 'Are you sure you want to quit?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Quit', style: 'destructive', onPress: () => navigation.goBack() },
            ])
          }
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.exerciseName}>{exercise?.name || 'Workout'}</Text>
          <Text style={styles.setProgress}>
            Set {currentSet} of {totalSets}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.headerIcon}>{exercise?.icon}</Text>
        </View>
      </View>

      {/* Set progress dots */}
      <View style={styles.setDots}>
        {Array.from({ length: totalSets }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.setDot,
              i < setsCompleted.length && styles.setDotDone,
              i === currentSet - 1 && !isResting && styles.setDotActive,
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Rest screen overlay */}
        {isResting && (
          <View style={styles.restScreen}>
            <Text style={styles.restTitle}>Rest Time 💤</Text>
            <Text style={styles.restSubtitle}>Catch your breath</Text>
            <Text style={styles.restTimer}>{formatTime(REST_DURATION - restElapsed)}</Text>
            <View style={styles.restProgress}>
              <View
                style={[
                  styles.restProgressBar,
                  { width: `${(restElapsed / REST_DURATION) * 100}%` },
                ]}
              />
            </View>
            <TouchableOpacity
              style={styles.skipRestBtn}
              onPress={() => {
                clearInterval(timerRef.current);
                setTimerState(TIMER_STATES.IDLE);
                setRestElapsed(0);
              }}
            >
              <Text style={styles.skipRestText}>Skip Rest →</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isResting && (
          <>
            {/* Main display */}
            <View style={styles.mainDisplay}>
              {isTimeBased ? (
                // Time-based exercise
                <Animated.View
                  style={[styles.timerWrapper, { transform: [{ scale: pulseAnim }] }]}
                >
                  <CircularTimer
                    elapsed={elapsed}
                    total={targetDuration}
                    size={210}
                    color={timerState === TIMER_STATES.RUNNING ? COLORS.primary : COLORS.textMuted}
                  />
                  <View style={styles.timerCenter}>
                    <Text style={styles.timerText}>{formatTime(elapsed)}</Text>
                    {targetDuration && (
                      <Text style={styles.timerTarget}>/ {formatTime(targetDuration)}</Text>
                    )}
                  </View>
                </Animated.View>
              ) : (
                // Rep-based exercise
                <View style={styles.repDisplay}>
                  <Text style={styles.repLabel}>Reps Completed</Text>
                  <Animated.Text
                    style={[styles.repCount, { transform: [{ scale: repAnim }] }]}
                  >
                    {repCount}
                  </Animated.Text>
                  {targetReps && (
                    <Text style={styles.repTarget}>Target: {targetReps} reps</Text>
                  )}
                  <View style={styles.repProgressBar}>
                    <View
                      style={[
                        styles.repProgressFill,
                        {
                          width: `${Math.min((repCount / (targetReps || 15)) * 100, 100)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              {/* Elapsed time for rep-based */}
              {!isTimeBased && (
                <View style={styles.elapsedRow}>
                  <Text style={styles.elapsedLabel}>⏱ Elapsed</Text>
                  <Text style={styles.elapsedTime}>{formatTime(elapsed)}</Text>
                </View>
              )}
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              {isTimeBased ? (
                // Timer controls
                <View style={styles.timerControls}>
                  <TouchableOpacity
                    style={styles.timerBtn}
                    onPress={() => { setElapsed(0); setTimerState(TIMER_STATES.IDLE); }}
                  >
                    <Text style={styles.timerBtnText}>↺</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.timerPlayBtn}
                    onPress={handleStartTimer}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={['#FF6B35', '#FF8C61']}
                      style={styles.timerPlayGradient}
                    >
                      <Text style={styles.timerPlayText}>
                        {timerState === TIMER_STATES.RUNNING ? '⏸' : '▶'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.timerBtn}
                    onPress={handleCompleteSet}
                  >
                    <Text style={styles.timerBtnText}>✓</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                // Rep controls
                <View style={styles.repControls}>
                  <TouchableOpacity
                    style={styles.repDecBtn}
                    onPress={() => setRepCount((r) => Math.max(0, r - 1))}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.repDecText}>−</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.addRepBtn}
                    onPress={handleAddRep}
                    activeOpacity={0.85}
                  >
                    <LinearGradient
                      colors={['#FF6B35', '#FF8C61']}
                      style={styles.addRepGradient}
                    >
                      <Text style={styles.addRepText}>+ Rep</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}

              {/* Complete Set button */}
              <TouchableOpacity
                style={styles.completeSetBtn}
                onPress={handleCompleteSet}
                activeOpacity={0.85}
              >
                <Text style={styles.completeSetText}>
                  {currentSet >= totalSets ? '🏆 Finish Workout' : '✅ Complete Set'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Completed sets summary */}
            {setsCompleted.length > 0 && (
              <View style={styles.completedSets}>
                <Text style={styles.completedTitle}>Completed Sets</Text>
                {setsCompleted.map((s, i) => (
                  <View key={i} style={styles.completedSetRow}>
                    <View style={styles.completedSetBadge}>
                      <Text style={styles.completedSetBadgeText}>Set {s.set}</Text>
                    </View>
                    <Text style={styles.completedSetValue}>
                      {isTimeBased ? formatTime(s.value) : `${s.value} reps`}
                    </Text>
                    <Text style={styles.completedCheck}>✓</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: { fontSize: 16, color: COLORS.textSecondary },
  headerCenter: { flex: 1, alignItems: 'center' },
  exerciseName: { fontSize: 20, color: COLORS.text, ...FONTS.bold },
  setProgress: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  headerRight: { width: 40, alignItems: 'center' },
  headerIcon: { fontSize: 28 },
  setDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  setDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.border,
  },
  setDotActive: { backgroundColor: COLORS.primary, transform: [{ scale: 1.3 }] },
  setDotDone: { backgroundColor: COLORS.success },
  scrollContent: { paddingHorizontal: SPACING.md, paddingBottom: SPACING.xxl },

  // Main display
  mainDisplay: { alignItems: 'center', marginBottom: SPACING.xl },
  timerWrapper: { alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
  timerCenter: { position: 'absolute', alignItems: 'center' },
  timerText: { fontSize: 46, color: COLORS.text, ...FONTS.bold, letterSpacing: 2 },
  timerTarget: { fontSize: 14, color: COLORS.textMuted, marginTop: 2 },

  repDisplay: { alignItems: 'center', paddingVertical: SPACING.xl },
  repLabel: { fontSize: 14, color: COLORS.textSecondary, ...FONTS.medium, marginBottom: SPACING.sm },
  repCount: { fontSize: 96, color: COLORS.primary, ...FONTS.heavy, lineHeight: 100 },
  repTarget: { fontSize: 14, color: COLORS.textMuted, marginTop: SPACING.sm },
  repProgressBar: {
    width: width - SPACING.md * 4,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    marginTop: SPACING.lg,
    overflow: 'hidden',
  },
  repProgressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },

  elapsedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  elapsedLabel: { fontSize: 13, color: COLORS.textSecondary },
  elapsedTime: { fontSize: 16, color: COLORS.text, ...FONTS.semibold, letterSpacing: 1 },

  // Controls
  controls: { gap: SPACING.md },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  timerBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timerBtnText: { fontSize: 22, color: COLORS.text },
  timerPlayBtn: { borderRadius: 40, overflow: 'hidden', ...SHADOWS.button },
  timerPlayGradient: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  timerPlayText: { fontSize: 32, color: '#fff' },

  repControls: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  repDecBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  repDecText: { fontSize: 28, color: COLORS.text, lineHeight: 32 },
  addRepBtn: { flex: 1, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.button },
  addRepGradient: { paddingVertical: 18, alignItems: 'center' },
  addRepText: { fontSize: 20, color: '#fff', ...FONTS.bold },

  completeSetBtn: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.success,
  },
  completeSetText: { fontSize: 16, color: COLORS.success, ...FONTS.bold },

  // Rest screen
  restScreen: { alignItems: 'center', paddingVertical: SPACING.xxl },
  restTitle: { fontSize: 28, color: COLORS.text, ...FONTS.bold, marginBottom: 4 },
  restSubtitle: { fontSize: 15, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  restTimer: { fontSize: 72, color: COLORS.warning, ...FONTS.heavy, letterSpacing: 2 },
  restProgress: {
    width: width - SPACING.md * 4,
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginTop: SPACING.xl,
    overflow: 'hidden',
  },
  restProgressBar: { height: '100%', backgroundColor: COLORS.warning, borderRadius: 4 },
  skipRestBtn: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  skipRestText: { fontSize: 15, color: COLORS.textSecondary, ...FONTS.medium },

  // Completed sets
  completedSets: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  completedTitle: { fontSize: 14, color: COLORS.textSecondary, ...FONTS.semibold, marginBottom: SPACING.sm },
  completedSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  completedSetBadge: { backgroundColor: COLORS.primary + '22', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3, marginRight: SPACING.md },
  completedSetBadgeText: { fontSize: 12, color: COLORS.primary, ...FONTS.semibold },
  completedSetValue: { flex: 1, fontSize: 14, color: COLORS.text, ...FONTS.medium },
  completedCheck: { fontSize: 16, color: COLORS.success },
});
