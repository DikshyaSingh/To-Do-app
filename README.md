# Learning Day Tracker

A simple Expo React Native app to track your learning goal days, with streaks and history.

## Features

- Set a total learning goal (days), stored locally
- Home shows goal, completed, remaining, progress %, streak
- Mark today as completed
- History list of completed dates
 
- Clean UI with React Native Paper

## Requirements

- Node.js LTS
- Android Studio and/or Xcode (for emulators)

## Install

```bash
npm install
npx expo install @react-native-async-storage/async-storage react-native-paper
```

## Run

```bash
npm run start
# or
npm run android
npm run ios
```

 

## Project Structure

- `app/(tabs)/index.tsx`: Home screen
- `app/(tabs)/history.tsx`: Completed days history
- `app/(tabs)/settings.tsx`: Goal management
- `context/TrackerContext.tsx`: State and local storage

## Notes

- All data is stored locally with AsyncStorage.
