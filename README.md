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
    category/
      [id].tsx         dynamic category screen
  components/
    CategoryCard.tsx   reusable category card
    ProductCard.tsx    reusable product card
  constants/
    colors.ts          shared colour palette
  data/
    categories.ts      Category type and campus categories
    products.ts        Product type and campus catalog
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

### Assignment 3: Category navigation

- Root `src/app/_layout.tsx` is a `Stack`; `(tabs)/_layout.tsx` keeps the Home and Explore tabs
- One dynamic screen, `src/app/category/[id].tsx`, handles every category
- Tapping a card calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` instead of showing an alert
- The screen reads the ID with `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find`
- The header title is `category?.name ?? 'Category'`, and the screen shows the category name with a "Products coming next" placeholder
- An unknown ID such as `/category/999` shows "Category not found" instead of crashing
- Category screens open in the root Stack above the tabs, and the back button returns to Home

### Assignment 4: Products and reusable product cards

- `src/data/products.ts` exports a `Product` type (`id`, `categoryId`, `name`, `price`, `quantity`, `image`) and 13 campus products
- Every category has 2 or 3 products, and each `categoryId` matches a real `Category` id
- `price` is stored as a number; the `₹` sign is added only when it is displayed
- `ProductCard` takes a `product` and an `onAdd(product)` callback and shows the image, name (at most 2 lines), pack size, price and an ADD button
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the cards with `ScrollView` + `map` and `key={product.id}`
- ADD shows a "Cart coming soon" alert naming that product; there is no cart state
- An unknown category still shows "Category not found"
