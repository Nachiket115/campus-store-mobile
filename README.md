# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles, room essentials and lab supplies. Built with Expo, React Native, TypeScript and Expo Router.

CampusStore is a browsing app only. There is no cart, checkout or login, and all data comes from local arrays.

<img src="docs/screenshots/a5-home-categories.jpg" alt="Home screen category grid" width="240"> <img src="docs/screenshots/a5-product-grid.jpg" alt="Study Gear products in a two-column list" width="240"> <img src="docs/screenshots/a5-empty-category.jpg" alt="Lab Supplies with no items in stock" width="240">

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `i` for the iOS simulator or `a` for the Android emulator.

## Navigation flow

```
Root Stack (src/app/_layout.tsx)
├── (tabs)                      tab bar, header hidden
│   ├── Home      index.tsx     search + category grid
│   └── Explore   explore.tsx
└── category/[id]               opens above the tabs, back returns to Home
    ├── known id, has products  banner, title, item count, 2-column product list
    ├── known id, no products   same header + "Nothing in stock yet"
    └── unknown id              "Category not found"
```

Tapping a category card on Home calls:

```ts
router.push({ pathname: '/category/[id]', params: { id: category.id } });
```

The category screen reads the id with `useLocalSearchParams`, finds the category with `categories.find`, and gets its products with `products.filter`.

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

## TypeScript models

```ts
type Category = {
  id: string;
  name: string;
  image: string;
};

type Product = {
  id: string;
  categoryId: string; // matches a Category id
  name: string;
  price: number;      // stored as a number, shown as ₹ in the UI
  quantity: string;   // pack size, e.g. "Pack of 5" or "750 ml"
  image: string;
};
```

Component props:

```ts
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps = { product: Product; onAdd: (product: Product) => void };
```

## Test scenarios

All checked on the iOS simulator (iPhone 17).

| Scenario | Expected result |
|---|---|
| Open the app | Home shows the header, search bar and six category cards in two columns |
| Type "Gel pens" in search | Clear button appears and "Searching for: Gel pens" is shown |
| Type only spaces | Clear button appears, no preview (the query is trimmed) |
| Tap the clear button | Input and preview are cleared |
| Tap each category card | The matching category screen opens with its name as the title |
| Open Snacks | Only the 3 snacks are listed, two per row, with "3 items" |
| Long product name (scientific calculator) | Name is cut to 2 lines |
| Tap ADD on a product | Alert says that product can be added once the cart is ready |
| Open Lab Supplies | Header shows "0 items" and the "Nothing in stock yet" message |
| Open `/category/999` | "Category not found" screen, no crash |
| Tap back on a category screen | Returns to Home with the tab bar visible |
| Switch to Explore and back | Both tabs work |

To open the unknown category on the simulator while Expo is running:

```bash
xcrun simctl openurl booted "exp://127.0.0.1:8081/--/category/999"
```

## Milestones

### Assignment 1: Home screen

- Header card with the app name, tagline and campus location, laid out with `flexDirection: 'row'`
- Search bar with a `TextInput` and placeholder (not wired up yet)
- `ScrollView` with a "Shop by Category" title and intro text
- `SafeAreaView` for the top inset, all styles in `StyleSheet.create`, and every piece of text inside `<Text>`

<img src="docs/screenshots/a1-home.jpg" alt="Home screen with header, search bar and category section" width="240">

### Assignment 2: Interactive search and category grid

- Search is a controlled `TextInput` backed by `searchQuery` state (`value` + `onChangeText`)
- A clear button appears only while the input has text
- A "Searching for: ..." preview shows when the trimmed query is not empty (no filtering yet)
- `src/data/categories.ts` exports a `Category` type and five campus categories
- `CategoryCard` takes a `category` and an `onPress(category)` callback and renders an image and name inside an accessible `Pressable`
- Home renders the cards with `categories.map` and `key={category.id}` in a two-column `flexWrap` grid
- Tapping a card shows an alert with that category's name

<img src="docs/screenshots/a2-search-preview.jpg" alt="Search preview showing Searching for: Gel pens" width="240"> <img src="docs/screenshots/a2-category-grid.jpg" alt="Two-column category grid" width="240"> <img src="docs/screenshots/a2-category-alert.jpg" alt="Alert after tapping the Snacks category" width="240">

### Assignment 3: Category navigation

- Root `src/app/_layout.tsx` is a `Stack`; `(tabs)/_layout.tsx` keeps the Home and Explore tabs
- One dynamic screen, `src/app/category/[id].tsx`, handles every category
- Tapping a card calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` instead of showing an alert
- The screen reads the ID with `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find`
- The header title is `category?.name ?? 'Category'`, and the screen shows the category name with a "Products coming next" placeholder
- An unknown ID such as `/category/999` shows "Category not found" instead of crashing
- Category screens open in the root Stack above the tabs, and the back button returns to Home

<img src="docs/screenshots/a3-category-detail.jpg" alt="Stationery category screen with placeholder" width="240"> <img src="docs/screenshots/a3-category-not-found.jpg" alt="Category not found screen" width="240">

### Assignment 4: Products and reusable product cards

- `src/data/products.ts` exports a `Product` type (`id`, `categoryId`, `name`, `price`, `quantity`, `image`) and 13 campus products
- Each of the five product categories has 2 or 3 products, and every `categoryId` matches a real `Category` id
- `price` is stored as a number; the `₹` sign is added only when it is displayed
- `ProductCard` takes a `product` and an `onAdd(product)` callback and shows the image, name (at most 2 lines), pack size, price and an ADD button
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the cards with `ScrollView` + `map` and `key={product.id}`
- ADD shows a "Cart coming soon" alert naming that product; there is no cart state
- An unknown category still shows "Category not found"

<img src="docs/screenshots/a4-category-products.jpg" alt="Room Essentials products" width="240"> <img src="docs/screenshots/a4-add-alert.jpg" alt="Cart coming soon alert for the scientific calculator" width="240">

### Assignment 5: FlatList catalog and final polish

- The product list is a `FlatList` with `data`, `renderItem={({ item }) => ...}`, `keyExtractor={(item) => item.id}` and `numColumns={2}`
- `columnWrapperStyle` spaces the two cards in each row, and `ListHeaderComponent` shows the banner, category name and item count
- A sixth category, Lab Supplies, has no products; `ListEmptyComponent` shows "Nothing in stock yet" for it
- An unknown category ID shows a separate, centred "Category not found" view with no list or header
- ADD still only shows the product alert, and search, categories, navigation and tabs from A1–A4 still work
- The selected tab uses the app's ink colour, and the chips product uses an unbranded photo

<img src="docs/screenshots/a5-product-grid.jpg" alt="Two-column FlatList of Study Gear products" width="240"> <img src="docs/screenshots/a5-empty-category.jpg" alt="Lab Supplies empty state" width="240"> <img src="docs/screenshots/a5-not-found.jpg" alt="Category not found screen with question mark badge" width="240">
