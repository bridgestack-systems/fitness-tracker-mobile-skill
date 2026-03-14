# FitTrack — React Native Fitness Tracker

A professional mobile fitness tracking app built with **Expo** and **React Native**. Features a dark-themed UI, workout library, real-time timer, rep counter, progress charts, and offline persistence.

---

## Screenshots Description

| Screen | Description |
|---|---|
| **Welcome** | Dark gradient hero with animated FitTrack logo (⚡), feature pills (Workouts, Progress, Timer, Calories), and CTA buttons to start training or view progress |
| **Workout Library** | Two-tab layout — "Exercises" with category filter chips (All/Strength/Cardio/Core/HIIT) and "Workouts" with pre-built routines. Each exercise card shows muscle groups, difficulty badge, and estimated calorie burn |
| **Exercise Detail Modal** | Bottom sheet with full description, step-by-step instructions, target muscles, stats grid, and "Start Exercise" button |
| **Active Workout** | Set progress dots, circular timer (for timed exercises) or large rep counter with +/- buttons, rest timer (30s auto-countdown), vibration feedback, and completed sets log |
| **Workout Complete** | Trophy animation, calories/duration/sets stats, motivational quote, and navigation to Progress |
| **Progress Dashboard** | Custom bar charts (calories & workout count), weekly summary stats, horizontal calorie breakdown, and recent workout history (pre-populated with sample data) |
| **Profile** | Avatar picker, editable body stats (age/weight/height), BMI calculator, achievement badges (6 unlock conditions), and fitness goal selector |

---

## Tech Stack

- **React Native** 0.83 + **Expo SDK** 55
- **React Navigation** v6 — Stack + Bottom Tabs
- **AsyncStorage** — offline data persistence
- **Expo Linear Gradient** — UI polish
- **Custom SVG-free bar charts** — built with RN Views (no external chart lib)
- **Vibration API** — haptic feedback on reps/set completion

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli` or use `npx expo`)
- Expo Go app on your iOS/Android device, **or** an iOS/Android simulator

### Install

```bash
git clone <repo-url>
cd fitness-tracker-mobile-skill
npm install
```

### Run

```bash
npx expo start
```

Then:
- **Expo Go (physical device):** Scan the QR code in your terminal
- **iOS Simulator:** Press `i` in the terminal
- **Android Emulator:** Press `a` in the terminal
- **Web (limited):** Press `w` in the terminal

---

## Project Structure

```
fitness-tracker-mobile-skill/
├── App.js                        # Root — navigation setup (Stack + Tabs)
├── src/
│   ├── screens/
│   │   ├── WelcomeScreen.js      # Hero + CTA buttons
│   │   ├── WorkoutLibraryScreen.js  # Exercises & workouts list
│   │   ├── ActiveWorkoutScreen.js   # Timer, rep counter, rest
│   │   ├── WorkoutCompleteScreen.js # Post-workout summary
│   │   ├── ProgressScreen.js     # Charts + history
│   │   └── ProfileScreen.js      # User stats + achievements
│   ├── data/
│   │   └── exercises.js          # 6 exercises + 4 workouts sample data
│   └── utils/
│       ├── storage.js            # AsyncStorage helpers + stat calculators
│       └── theme.js              # Colors, fonts, spacing constants
├── assets/                       # Expo default assets
├── app.json                      # Expo config
└── package.json
```

---

## Features

### Workout Library
- 6 exercises: Push-Ups, Squats, Running, Plank, Burpees, Jump Rope
- 4 pre-built workouts: Morning Power, HIIT Blast, Cardio Run, Core Crusher
- Category filtering (Strength / Cardio / Core / HIIT)
- Exercise detail modal with instructions and muscle groups

### Active Workout
- **Rep-based exercises:** Large tap target `+ Rep` button, haptic feedback, auto-start timer
- **Time-based exercises:** Circular progress timer with play/pause
- 30-second rest timer between sets with skip option
- Automatic calorie calculation on completion

### Progress Dashboard
- Weekly bar chart (calories or workout count)
- 7-day calorie breakdown
- Overall stats: total workouts, calories, minutes, streak
- Recent workout history (seeded with 12 sample sessions if empty)

### Profile
- Editable name, avatar, age, weight, height, fitness goal
- BMI calculation with health category
- 6 achievement badges with unlock conditions
- All data persisted via AsyncStorage

---

## Calorie Burn Rates (Sample Data)

| Exercise | Rate |
|---|---|
| Push-Ups | 0.5 cal/rep |
| Squats | 0.4 cal/rep |
| Running | 10 cal/min |
| Plank | 5 cal/min |
| Burpees | 1.5 cal/rep |
| Jump Rope | 12 cal/min |

---

## Customization

- **Add exercises:** Edit `src/data/exercises.js`
- **Change colors/theme:** Edit `src/utils/theme.js`
- **Rest duration:** Change `REST_DURATION` constant in `ActiveWorkoutScreen.js`
- **History limit:** Change `.slice(0, 100)` in `storage.js`
