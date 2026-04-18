# IDENTITY.md — spiral-app

## What This Is
- **Name:** spiral-app
- **Type:** Native mobile app (Expo + React Native) — Replit Mobile App template
- **Stack:** Expo SDK 51 + React Native 0.74 + Expo Router v3 + AsyncStorage + TypeScript
- **Deploy:** Replit mobile template (phone-frame preview)
- **Status:** v1 build 2026-04-18

## Purpose
Daily check-in app that tracks user-configurable factors (mood, sleep hours, drinks, workouts, coffee, etc.) and surfaces correlations in their own data. v1 has no real AI — correlations are **static placeholders labeled as examples**. We validate UX first.

## Screens (v1)
1. **Onboarding** (`app/onboarding.tsx`) — splash + disclaimer "Self-knowledge tooling, not a medical device." Acknowledge → pick 3-5 factors to track from a preset list (mood, sleep_hours, drinks, workouts, coffee_cups, steps, screen_time, meditation). Redirect to /(tabs).
2. **Home** (`app/(tabs)/index.tsx`) — today's check-in form. One slider/input per tracked factor. "Save today's entry" button.
3. **History** (`app/(tabs)/history.tsx`) — pick a factor → simple line/bar over last 30 days using plain `<View>` bars (no chart library).
4. **Insights** (`app/(tabs)/insights.tsx`) — **static placeholder cards** labeled "example insight" (e.g., "When sleep < 6h, mood averaged 4.2 vs 6.8 otherwise"). Include "Real insights available at 14 days of data" footer.
5. **Settings** (`app/(tabs)/settings.tsx`) — edit tracked factors, export JSON, reset.

## Navigation
Bottom tabs: Home / History / Insights / Settings (4 tabs).

## Data model (AsyncStorage)
```ts
type Factor = { id: string; name: string; kind: 'scale' | 'number' | 'bool'; min?: number; max?: number };
type DailyEntry = { date: string; values: Record<string, number | boolean> };
// Keys: spiral:v1:onboarded, spiral:v1:factors, spiral:v1:entries
```

## Tech config
- Expo SDK 51, RN 0.74, Expo Router v3, AsyncStorage, react-native-safe-area-context.
- Dark-mode: bg `#0a0a0a`, ink `#f5f5f5`, accent `#6366f1`.
- `.replit`: run `npm run dev`, ports 5000+19000+19001.
- `package.json dev`: `expo start --web --port 5000`.
- `app.json` with `expo-router` plugin, `"web": { "bundler": "metro", "output": "single" }`.

## Non-negotiables
- **No medical claims.**
- **Insights are clearly labeled "example" in v1.** No fabricated correlations presented as real.
- **Works offline.**
- **No analytics.**
- **No emojis in UI or code.**
- **No `<div>`/`window`/`localStorage`** — RN primitives only.

## Verification
`npm install` clean + `npm run dev` (port 5000) curl returns 200 with "Spiral" in HTML shell.

## File conventions
- `app/` (Expo Router), `lib/storage.ts` (AsyncStorage wrapper), `lib/factors.ts` (preset factor definitions)
