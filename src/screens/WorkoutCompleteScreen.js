import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';

const { width } = Dimensions.get('window');

export default function WorkoutCompleteScreen({ route, navigation }) {
  const { session } = route.params || {};
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 50, friction: 7 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const stats = [
    { label: 'Calories Burned', value: `${session?.caloriesBurned || 0}`, unit: 'kcal', icon: '🔥' },
    { label: 'Duration', value: `${session?.durationMinutes || 0}`, unit: 'min', icon: '⏱' },
    { label: 'Sets Completed', value: `${session?.totalSets || 0}`, unit: 'sets', icon: '💪' },
  ];

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <LinearGradient
        colors={['#0F0F0F', '#1A0A04', '#0F0F0F']}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
        {/* Trophy */}
        <View style={styles.trophyWrap}>
          <Text style={styles.trophyEmoji}>🏆</Text>
        </View>
        <Text style={styles.title}>Workout Complete!</Text>
        <Text style={styles.subtitle}>
          Great job finishing {session?.exerciseName || 'your workout'}!
        </Text>
      </Animated.View>

      <Animated.View style={[styles.statsSection, { opacity: fadeAnim }]}>
        {/* Stats row */}
        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Text style={styles.statIcon}>{stat.icon}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statUnit}>{stat.unit}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Motivational message */}
        <View style={styles.motivationCard}>
          <Text style={styles.motivationText}>
            "The pain you feel today will be the strength you feel tomorrow. Keep pushing! 💪"
          </Text>
        </View>

        {/* Action buttons */}
        <TouchableOpacity
          style={styles.primaryBtnWrapper}
          onPress={() => navigation.navigate('Main', { screen: 'Progress' })}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={['#FF6B35', '#FF8C61']}
            style={styles.primaryBtn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.primaryBtnText}>View Progress 📊</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Main', { screen: 'WorkoutLibrary' })}
        >
          <Text style={styles.secondaryBtnText}>Back to Library</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.xl },
  content: { alignItems: 'center', marginBottom: SPACING.xxl },
  trophyWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.primary + '44',
  },
  trophyEmoji: { fontSize: 60 },
  title: { fontSize: 32, color: COLORS.text, ...FONTS.heavy, marginBottom: SPACING.sm },
  subtitle: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center' },
  statsSection: { width: '100%' },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIcon: { fontSize: 22, marginBottom: 4 },
  statValue: { fontSize: 24, color: COLORS.primary, ...FONTS.heavy, lineHeight: 28 },
  statUnit: { fontSize: 11, color: COLORS.textMuted, marginBottom: 2 },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, textAlign: 'center', ...FONTS.medium },
  motivationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  motivationText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, fontStyle: 'italic' },
  primaryBtnWrapper: { borderRadius: RADIUS.lg, overflow: 'hidden', marginBottom: SPACING.md, ...SHADOWS.button },
  primaryBtn: { paddingVertical: 18, alignItems: 'center' },
  primaryBtnText: { fontSize: 17, color: '#fff', ...FONTS.bold },
  secondaryBtn: { paddingVertical: 16, alignItems: 'center' },
  secondaryBtnText: { fontSize: 15, color: COLORS.textSecondary, ...FONTS.medium },
});
