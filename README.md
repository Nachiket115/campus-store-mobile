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
database/
  schema.sql           category and products tables, constraints, RLS
  schema-tests.sql     controlled constraint and foreign key checks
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

## Database

The catalogue is moving to a Supabase project (PostgreSQL). The tables exist, but the app still reads the local arrays until the API is secured and connected.

```
category 1 ──────< products
   id  ◄───────────  category_id
```

**category**

| Column | Type | Rules |
|---|---|---|
| id | bigint | identity, primary key |
| name | text | NOT NULL, UNIQUE |
| image | text | NOT NULL |
| created_at | timestamptz | NOT NULL, default `now()` |

**products**

| Column | Type | Rules |
|---|---|---|
| id | bigint | identity, primary key |
| name | text | NOT NULL |
| category_id | bigint | NOT NULL, foreign key to `category.id`, ON UPDATE CASCADE, ON DELETE RESTRICT |
| quantity | text | NOT NULL, pack size such as "Pack of 5" |
| price | numeric(10,2) | NOT NULL, `CHECK (price >= 0)` |
| image | text | NOT NULL |
| stock | integer | NOT NULL, default 0, `CHECK (stock >= 0)` |
| is_available | boolean | NOT NULL, default true |
| created_at | timestamptz | NOT NULL, default `now()` |

### One-to-many relationship

One category has many products, and every product belongs to exactly one category. The link is stored on the "many" side: `products.category_id` holds the `id` of its category.

- The foreign key means a product can only point at a category that exists, so there are no orphaned products.
- `ON DELETE RESTRICT` blocks deleting a category while products still reference it.
- `ON UPDATE CASCADE` keeps products pointing at the right row if a category id ever changes.
- `quantity` is text because it describes the pack ("750 ml"); `stock` is the inventory count. Price is a number, and the ₹ sign is only added in the UI.

### Setup

1. Create a Supabase project with the Data API on, automatic table exposure off and RLS on.
2. In the SQL Editor, run `database/schema.sql` once. Running it again fails with `42P07 relation "category" already exists`, so it cannot create duplicate tables.
3. RLS is enabled on both tables and there are no policies yet, so client roles can read nothing. Read-only access is added later.

### Constraint tests

`database/schema-tests.sql` was run one statement at a time in the SQL Editor:

| Test | Result |
|---|---|
| Insert a category without an id | Created with generated `id = 1` |
| Insert a valid product | Created with `id = 2`, `stock = 0`, `is_available = true` |
| Product with price `-5` | Rejected, `23514` check constraint `products_price_check` |
| Product with `category_id = 999999` | Rejected, `23503` foreign key `products_category_id_fkey` |
| Product with a `NULL` name | Rejected, `23502` not-null constraint |
| Second category named "Schema Test" | Rejected, `23505` unique constraint `category_name_key` |
| Delete a category that still has a product | Rejected, `23503` key is still referenced from `products` |
| Clean-up deletes | Both tables back to 0 rows |

Failed inserts still use up identity values (ids 3–5 were skipped), so the seed data never assumes sequential ids.

<img src="docs/screenshots/a6-rls-enabled.jpg" alt="SQL Editor showing RLS enabled on category and products" width="420"> <img src="docs/screenshots/a6-negative-price-rejected.jpg" alt="Negative price rejected by the check constraint" width="420">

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

### Assignment 6: Supabase database schema

- Own Supabase project with the Data API on, automatic table exposure off and RLS on
- `public.category` and `public.products` created from `database/schema.sql`, with identity primary keys, NOT NULL and UNIQUE rules, a non-negative price check and default stock and availability
- `products.category_id` is a required foreign key to `category.id` that blocks deleting a category that still has products
- RLS is enabled on both tables with no write policies
- Controlled tests in `database/schema-tests.sql` show generated ids, and that a negative price, a missing category, a missing name and a duplicate category name are all rejected
- The app still runs on the local arrays from A5
