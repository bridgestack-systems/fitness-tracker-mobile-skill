import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../utils/theme';

const { width, height } = Dimensions.get('window');

const FEATURES = [
  { icon: '🏋️', label: 'Workouts' },
  { icon: '📊', label: 'Progress' },
  { icon: '⏱️', label: 'Timer' },
  { icon: '🔥', label: 'Calories' },
];

export default function WelcomeScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoScale, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />

      {/* Background circles */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      {/* Logo area */}
      <Animated.View style={[styles.logoArea, { transform: [{ scale: logoScale }] }]}>
        <LinearGradient
          colors={['#FF6B35', '#FF4500']}
          style={styles.logoContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.logoIcon}>⚡</Text>
        </LinearGradient>
        <Text style={styles.appName}>FitTrack</Text>
        <Text style={styles.tagline}>Your Personal Fitness Coach</Text>
      </Animated.View>

      {/* Feature pills */}
      <Animated.View
        style={[styles.features, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <View style={styles.featureRow}>
          {FEATURES.map((f) => (
            <View key={f.label} style={styles.featurePill}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureLabel}>{f.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* CTA Buttons */}
      <Animated.View
        style={[styles.buttonsArea, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Main', { screen: 'WorkoutLibrary' })}
          style={styles.primaryBtnWrapper}
        >
          <LinearGradient
            colors={['#FF6B35', '#FF8C61']}
            style={styles.primaryBtn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.primaryBtnText}>Start Training</Text>
            <Text style={styles.primaryBtnArrow}>→</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => navigation.navigate('Main', { screen: 'Progress' })}
          style={styles.secondaryBtn}
        >
          <Text style={styles.secondaryBtnText}>View My Progress</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Bottom nav hint */}
      <Animated.View style={[styles.bottomHint, { opacity: fadeAnim }]}>
        <Text style={styles.bottomHintText}>Tap the tabs below to explore all features</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  bgCircle1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 107, 53, 0.08)',
  },
  bgCircle2: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 107, 53, 0.05)',
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.button,
  },
  logoIcon: {
    fontSize: 52,
  },
  appName: {
    fontSize: 42,
    color: COLORS.text,
    letterSpacing: 2,
    ...FONTS.heavy,
    marginBottom: SPACING.xs,
  },
  tagline: {
    fontSize: 16,
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    ...FONTS.regular,
  },
  features: {
    width: '100%',
    marginBottom: SPACING.xl,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  featurePill: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  featureIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  featureLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    ...FONTS.medium,
  },
  buttonsArea: {
    width: '100%',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  primaryBtnWrapper: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    ...SHADOWS.button,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  primaryBtnText: {
    fontSize: 18,
    color: '#fff',
    ...FONTS.bold,
    letterSpacing: 0.5,
  },
  primaryBtnArrow: {
    fontSize: 20,
    color: '#fff',
    ...FONTS.bold,
  },
  secondaryBtn: {
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 16,
    color: COLORS.primary,
    ...FONTS.semibold,
  },
  bottomHint: {
    position: 'absolute',
    bottom: 32,
  },
  bottomHintText: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
