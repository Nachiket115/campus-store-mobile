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
  components/
    CategoryCard.tsx   reusable category card
  constants/
    colors.ts          shared colour palette
  data/
    categories.ts      Category type and campus categories
```

## Milestones

### Assignment 1: Home screen

- Header card with the app name, tagline and campus location, laid out with `flexDirection: 'row'`
- Search bar with a `TextInput` and placeholder (not wired up yet)
- `ScrollView` with a "Shop by Category" title and intro text
- `SafeAreaView` for the top inset, all styles in `StyleSheet.create`, and every piece of text inside `<Text>`

### Assignment 2: Interactive search and category grid

- Search is a controlled `TextInput` backed by `searchQuery` state (`value` + `onChangeText`)
- A clear button appears only while the input has text
- A "Searching for: ..." preview shows when the trimmed query is not empty (no filtering yet)
- `src/data/categories.ts` exports a `Category` type and five campus categories
- `CategoryCard` takes a `category` and an `onPress(category)` callback and renders an image and name inside an accessible `Pressable`
- Home renders the cards with `categories.map` and `key={category.id}` in a two-column `flexWrap` grid
- Tapping a card shows an alert with that category's name
