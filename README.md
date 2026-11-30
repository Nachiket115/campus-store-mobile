# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and room essentials. Built with Expo, React Native, TypeScript and Expo Router.

CampusStore is a browsing app only. There is no cart, checkout or login.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `i` for the iOS simulator or `a` for the Android emulator.

## Project structure

```
src/
  app/
    _layout.tsx        root Stack
    (tabs)/
      _layout.tsx      Home and Explore tabs
      index.tsx        Home screen
      explore.tsx      Explore screen
  constants/
    colors.ts          shared colour palette
```

## Milestones

### Assignment 1: Home screen

- Header card with the app name, tagline and campus location, laid out with `flexDirection: 'row'`
- Search bar with a `TextInput` and placeholder (not wired up yet)
- `ScrollView` with a "Shop by Category" title and intro text
- `SafeAreaView` for the top inset, all styles in `StyleSheet.create`, and every piece of text inside `<Text>`
