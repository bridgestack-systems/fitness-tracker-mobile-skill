import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  WORKOUT_HISTORY: '@fitness_workout_history',
  USER_PROFILE: '@fitness_user_profile',
  TOTAL_WORKOUTS: '@fitness_total_workouts',
};

// --- Workout History ---

export async function saveWorkoutSession(session) {
  try {
    const existing = await getWorkoutHistory();
    const updated = [session, ...existing].slice(0, 100); // keep last 100
    await AsyncStorage.setItem(KEYS.WORKOUT_HISTORY, JSON.stringify(updated));
  } catch (e) {
    console.error('saveWorkoutSession error:', e);
  }
}

export async function getWorkoutHistory() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.WORKOUT_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('getWorkoutHistory error:', e);
    return [];
  }
}

// --- User Profile ---

export async function saveUserProfile(profile) {
  try {
    await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error('saveUserProfile error:', e);
  }
}

export async function getUserProfile() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USER_PROFILE);
    return raw
      ? JSON.parse(raw)
      : {
          name: 'Athlete',
          age: 28,
          weight: 70,
          height: 175,
          goal: 'Get Fit',
          joinDate: new Date().toISOString(),
        };
  } catch (e) {
    console.error('getUserProfile error:', e);
    return null;
  }
}

// --- Weekly Stats Helpers ---

export function getWeeklyStats(history) {
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    return {
      day: days[d.getDay()],
      date: d.toDateString(),
      calories: 0,
      workouts: 0,
    };
  });

  history.forEach((session) => {
    const sessionDate = new Date(session.completedAt).toDateString();
    const slot = weekData.find((w) => w.date === sessionDate);
    if (slot) {
      slot.calories += session.caloriesBurned || 0;
      slot.workouts += 1;
    }
  });

  return weekData;
}

export function getTotalStats(history) {
  return {
    totalWorkouts: history.length,
    totalCalories: history.reduce((sum, s) => sum + (s.caloriesBurned || 0), 0),
    totalMinutes: history.reduce((sum, s) => sum + (s.durationMinutes || 0), 0),
    currentStreak: calculateStreak(history),
  };
}

function calculateStreak(history) {
  if (!history.length) return 0;
  const sortedDates = [...new Set(
    history.map((s) => new Date(s.completedAt).toDateString())
  )].map((d) => new Date(d)).sort((a, b) => b - a);

  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  for (const d of sortedDates) {
    const diff = Math.round((current - d) / (1000 * 60 * 60 * 24));
    if (diff === 0 || diff === 1) {
      streak++;
      current = d;
    } else {
      break;
    }
  }
  return streak;
}
