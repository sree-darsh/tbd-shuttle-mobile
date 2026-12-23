# Step 1: Initial setup

Creates the base React Native app: a TypeScript project that runs on Android, iOS and web and shows one placeholder home screen.

## Stack

| Tool | Version | Why |
| --- | --- | --- |
| Expo SDK | 58 | Runs on a phone through Expo Go, with no Android Studio or Xcode needed |
| React Native | 0.88 | Version matched to Expo SDK 58 |
| React | 19.3 | Version matched to Expo SDK 58 |
| TypeScript | 6.0 | Strict mode is on |
| ESLint | 9 | Uses Expo's own rule set |

## What was done

1. Generated the project from Expo's `blank-typescript` template.
2. Added `react-native-safe-area-context`, which keeps content clear of notches and system bars.
3. Added `react-dom` and `react-native-web`, so the app can also be previewed in a browser.
4. Added ESLint with `eslint-config-expo`, plus the `lint` and `typecheck` scripts.
5. Replaced the template screen with `HomeScreen` and moved shared colours into a theme file.
6. Set the app's display name to "Pilgrim Shuttle" in `app.json`.

## Project structure

```text
index.ts            Entry point, registers the app
App.tsx             Root component: safe area provider and status bar
app.json            Expo config: name, icons, platform settings
eslint.config.js    Lint rules
AGENTS.md           Expo's guidance for AI coding tools
assets/             App icons and splash image
docs/               One document per step
src/
  screens/          Full-page views
  theme/            Shared colours
```

## Adding packages

Use `npx expo install <package>` instead of `npm install <package>`. It picks the version that works with the current Expo SDK.

## Checking the setup

```bash
npm run typecheck
npm run lint
npx expo-doctor
```

All three should finish without errors.

## Known issue

`npm audit` reports vulnerabilities in packages that Expo's tooling depends on. Do not run `npm audit fix --force`: it can install versions that are incompatible with this Expo SDK.
