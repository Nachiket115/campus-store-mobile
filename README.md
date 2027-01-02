# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles, room essentials and lab supplies. Built with Expo, React Native, TypeScript and Expo Router.

Products can be added to a cart that is shared by every screen and kept in memory. There is no checkout. An account form checks what is typed, but it is not connected to a server yet. Every category and product is loaded live from a Supabase database through its read-only Data API.

<img src="docs/screenshots/a9-home-live.jpg" alt="Home screen with categories from Supabase" width="240"> <img src="docs/screenshots/a10-live-update.jpg" alt="Snacks products loaded from Supabase" width="240"> <img src="docs/screenshots/a10-empty-category.jpg" alt="Lab Supplies with no items in stock" width="240">

## Run it

```bash
npm install
cp .env.example .env
npx expo start
```

Fill in `.env` with your own Supabase project URL and **publishable** key:

```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

`EXPO_PUBLIC_` values are built into the app bundle, so only put values here that are safe for the public. Never add the secret key or the database password. After changing `.env`, restart with `npx expo start -c` so the new values are picked up.

Scan the QR code with Expo Go, or press `i` for the iOS simulator or `a` for the Android emulator.

## Navigation flow

```
Root Stack (src/app/_layout.tsx)
├── (tabs)                      tab bar, header hidden
│   ├── Home      index.tsx     search + category grid
│   └── Explore   explore.tsx
├── category/[id]               opens above the tabs, back returns to Home
│   ├── loading                 spinner + "Loading products..."
│   ├── request failed          "Could not load this category" + reason
│   ├── unknown id              "Category not found"
│   ├── known id, no products   banner, title, "0 items" + "Nothing in stock yet"
│   └── known id, has products  banner, title, item count, 2-column product list
├── cart                        opened from the floating cart bar, back returns to the last screen
│   ├── empty                   "Your cart is empty" + Start Shopping, which returns to Home
│   └── has items               cart rows, Clear Cart, total footer
└── signup                      opened from the account button on Home
    ├── Sign Up                 full name, email, password, confirm password
    └── Sign In                 email, password
```

Tapping a category card on Home calls:

```ts
router.navigate({ pathname: '/category/[id]', params: { id: category.id } });
```

The category screen reads the id with `useLocalSearchParams` and asks Supabase for that category and its products.

## Project structure

```
database/
  schema.sql           category and products tables, constraints, RLS
  schema-tests.sql     controlled constraint and foreign key checks
  seed.sql             campus categories and products, safe to re-run
  cart-test-data.sql   extra products for the cart checks, safe to re-run
  queries.sql          catalogue query exercises and a targeted update
  permissions.sql      read-only grants, SELECT policies and checks
postman/
  campusstore.postman_collection.json   Data API requests, variables left blank
utils/
  supabase.ts          Supabase client, or null when .env is missing
src/
  app/
    _layout.tsx        root Stack inside CartProvider
    (tabs)/
      _layout.tsx      Home and Explore tabs
      index.tsx        Home screen
      explore.tsx      Explore screen
    category/
      [id].tsx         dynamic category screen
    cart.tsx           cart rows, total footer and empty view
    signup.tsx         account form with Sign Up and Sign In modes
  components/
    CategoryCard.tsx   reusable category card
    ProductCard.tsx    reusable product card
    QuantitySelector.tsx  ADD, or minus, count and plus
    CartItemRow.tsx    one product in the cart
    FloatingCartBar.tsx   item count, total and View Cart
  context/
    CartContext.tsx    cart state, CartProvider and useCart
  utils/
    formatPrice.ts     rupee amount with two decimals
    validateAuthForm.ts   account form rules for both modes
  constants/
    colors.ts          shared colour palette
  types/
    category.ts        Category type
    product.ts         Product type
```

## Database

The catalogue lives in a Supabase project (PostgreSQL). The app reads it through the Data API, as described in [Live catalogue](#live-catalogue).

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

### Seed data

`database/seed.sql` holds the campus catalogue that used to live in the app's local arrays, plus two new Stationery items.

- Categories use `ON CONFLICT (name) DO NOTHING`, so a re-run skips names that already exist.
- Products are inserted from a `VALUES` list joined to `category` by name, so each `category_id` is looked up rather than typed in.
- `WHERE NOT EXISTS` skips any product name already in the table, so a re-run never adds duplicates.

How it was loaded:

1. Ran the category `INSERT` on its own. The generated ids came out as 5–10, not 1–6, because the constraint tests had already used some values.
2. Added **Sticky Notes Pad** by hand in Table Editor (`category_id` 5 = Stationery). It got product id 6.
3. Ran the whole `seed.sql`. The categories and the Sticky Notes row were skipped and the other 14 products were inserted.

| Category | id | Products |
|---|---:|---:|
| Stationery | 5 | 4 |
| Snacks | 6 | 3 |
| Study Gear | 7 | 3 |
| Bottles & Mugs | 8 | 3 |
| Room Essentials | 9 | 2 |
| Lab Supplies | 10 | 0 |

That is 6 categories and 15 products. Snacks, Study Gear and Bottles & Mugs have an odd count, and Lab Supplies is empty on purpose.

All product and category images are HTTPS links that were checked to return an image. **Neon Highlighters** and **Sticky Notes Pad** use placehold.co PNGs, which are temporary placeholders until real photos are available.

### Query results

From `database/queries.sql`, run in the SQL Editor:

| Question | Result |
|---|---|
| All categories / all products | 6 categories (ids 5–10) and 15 products |
| Products in Snacks | Classic Salted Chips ₹20, Choco Chip Cookies ₹40, Masala Instant Noodles ₹14 |
| Name contains "note" (`ILIKE '%note%'`) | Sticky Notes Pad, Ruled Lecture Notebook |
| Price below ₹100, cheapest first | Noodles 14, Water 20, Chips 20, Cookies 40, Sticky Notes 45, Gel Pens 60, Notebook 85 |
| All products by price | 15 rows from ₹14 (Noodles) to ₹1299 (Laptop Backpack) |
| Products joined to category names | 15 rows, each with its category name |
| Products per category (`LEFT JOIN`, `GROUP BY`) | 4, 3, 3, 3, 2 and 0 for Lab Supplies |
| Targeted image update | `WHERE name = 'Neon Highlighters'` changed 1 row (id 16); Sticky Notes Pad kept its image |

The count uses `LEFT JOIN` so Lab Supplies still appears with 0. An inner `JOIN` would drop it.

<img src="docs/screenshots/a7-manual-insert.jpg" alt="Sticky Notes Pad inserted by hand in Table Editor" width="420"> <img src="docs/screenshots/a7-targeted-update.jpg" alt="UPDATE returning the one changed Neon Highlighters row" width="420">

## API security

The catalogue is publicly readable through the Supabase Data API, and nobody using the app can change it.

### Keys

| Value | Where it lives | Why |
|---|---|---|
| Project URL | client (`.env`) | Just the API address |
| Publishable key (`sb_publishable_...`) | client (`.env`) | Identifies the project; requests run as the `anon` role, so grants and RLS decide what they can do |
| Secret / service-role key | never in the app | Bypasses RLS and grants; anyone who unpacks the app bundle could rewrite the catalogue |
| Database password | never in the app | Direct Postgres access as the owner |

`.env` is gitignored, and `.env.example` lists the two variable names with empty values.

### Three separate layers

1. **Table exposure.** The Data API only serves schemas and tables it is allowed to see. The `public` schema is exposed, and automatic exposure of new tables is off.
2. **Grants (which operations).** `anon` and `authenticated` have `SELECT` on `category` and `products`, and no `INSERT`, `UPDATE` or `DELETE`.
3. **RLS policies (which rows).** RLS is on for both tables. "Anyone can read categories" uses `USING (true)`. "Anyone can read available products" uses `USING (is_available = true)`. There are no write policies.

`database/permissions.sql` revokes everything from the client roles, grants back `SELECT` only, creates the two policies, and ends with checks against `pg_tables`, `pg_policies` and `has_table_privilege`.

The Supabase dashboard's "Exposed tables" toggle grants *all* privileges to the client roles. With SELECT-only grants it shows "0 of 2 tables exposed", even though reads work. It is left that way on purpose.

During testing, ticking that toggle silently restored full write grants. A guest `PATCH` then returned `200 []` and a `POST` failed with an RLS error rather than a permission error. RLS still blocked every write, but the grants were too wide, so `REVOKE` and `GRANT SELECT` were run again. That incident is why each layer is checked on its own.

A query in the SQL Editor does not prove public access, because the editor runs as a privileged role. Client access was tested separately with the publishable key.

### Postman checks

`postman/campusstore.postman_collection.json` uses `{{SUPABASE_URL}}` and `{{SUPABASE_PUBLISHABLE_KEY}}` from a local Postman environment. The values are not in the file. Every request sends only the `apikey` header.

| Request | Result |
|---|---|
| `GET /category?select=id,name,image&order=id.asc` | 200, 6 categories |
| `GET /products?select=...` | 200, 15 products |
| `GET /products?category_id=eq.6` | 200, the 3 Snacks |
| `GET /products?price=lt.100&order=price.asc` | 200, 7 products from ₹14 to ₹85 |
| `PATCH /products?id=eq.16` with `{"price":120}` | **401**, `42501 permission denied for table products` |
| `GET /products?id=eq.16` afterwards | 200, price still 120.00 |
| `POST` and `DELETE` on `/products` (curl) | **401**, same permission error |
| `GET /products?category_id=eq.5` with Neon Highlighters set to `is_available = false` | 200, 3 products instead of 4; back to 4 after restoring it |

The `PATCH` is a no-op on purpose: it sets the price the product already has, so even a mistake could not change data.

<img src="docs/screenshots/a8-read-only-grants.jpg" alt="Privilege check showing SELECT only for anon and authenticated" width="420"> <img src="docs/screenshots/a8-postman-snacks.jpg" alt="Postman GET of Snacks products returning 200" width="420"> <img src="docs/screenshots/a8-guest-patch-denied.jpg" alt="Postman guest PATCH denied with 401 permission denied" width="420">

## Live catalogue

```
Supabase (PostgreSQL)
  category 1 ──< products        products.category_id → category.id
        │
  Data API (PostgREST), anon role: SELECT only, RLS on
        │  publishable key from .env
utils/supabase.ts  createClient, or null when .env is missing
        │
  ├── Home              select category, order by id
  └── category/[id]     category by id + its products, in parallel
```

There is no local catalogue any more: `src/data` was removed, and nothing falls back to bundled data. If Supabase cannot be reached, the screen says so.

### Home

```ts
supabase.from('category').select('id,name,image').order('id')
```

The query runs once in a `useEffect` each time Home mounts. Database ids are numbers, but routes use strings, so each id goes through `String(id)` before it reaches a card or `router.navigate`. An `active` flag in the effect's cleanup stops a late response from updating a screen that has already closed.

| State | When | What Home shows |
|---|---|---|
| Loading | Request in flight | Spinner and "Loading categories..." |
| Error | Request failed, or `.env` missing | "Could not load categories" and the reason |
| Empty | Request worked but returned no rows | "No categories yet" |
| Loaded | Rows returned | The category grid |

### Category screen

```ts
const [categoryResult, productResult] = await Promise.all([
  supabase.from('category').select('id,name,image').eq('id', id).maybeSingle(),
  supabase
    .from('products')
    .select('id,name,image,category_id,quantity,price')
    .eq('category_id', id)
    .order('id'),
]);
```

- `eq` filters on the server, so only that category's products come back. In Week 2 this was a local `find` and `filter`.
- `maybeSingle` returns one row or `null`. `null` means the category does not exist, which is different from a failed request.
- `Promise.all` sends both requests at once, because neither needs the other's result.
- The effect depends on `[id]`. When the id changes it clears the old category and products first, so old data never shows under a new title. The `active` flag ignores a response that arrives after the screen has moved on.
- `id` and `category_id` become strings and `price` becomes a number before they reach `ProductCard`.

| State | When | What the screen shows |
|---|---|---|
| Loading | Requests in flight | Spinner and "Loading products..." |
| Error | Either request failed, or `.env` missing | "Could not load this category" and the reason |
| Not found | Request worked, `maybeSingle` returned `null` | "Category not found" |
| Empty | Category exists, no products | Banner, "0 items", "Nothing in stock yet" |
| Loaded | Category and products | Banner, item count, 2-column grid |

**Odd counts.** A `FlatList` with `numColumns={2}` leaves the last card alone on its row. The screen adds one layout-only cell to the list it renders (`{ key: 'empty-column', product: null }`), drawn as an empty view the same width as a card. It is never added to the products themselves, so the header count stays correct and the database is never touched.

**ADD** showed a "Cart coming soon" alert at this stage. It adds to the shared cart from Assignment 11.

### Live checks

All checked on the iOS simulator (iPhone 17) with the publishable key. Every database change below was undone afterwards.

| Check | How | Result |
|---|---|---|
| Home live load | Open the app | 6 categories from Supabase, in id order |
| Home live edit | Rename Snacks to "Late-Night Snacks", reopen the app | New name on the card, no code change |
| Home empty | Category policy set to `USING (false)` | API returns `[]`, "No categories yet" |
| Home request error | `REVOKE SELECT ON public.category FROM anon` | "permission denied for table category" |
| Missing config | `.env` renamed, restarted with `-c` | "Supabase is not configured..." and no crash |
| Category products | Open each category | Only its own products; Snacks and Study Gear show 3 with equal-width cards |
| Product update | Choco Chip Cookies price set to 45, reopen Snacks | ₹45 shown, no code change |
| Product insert | Roasted Peanuts added to Snacks, reopen Snacks | "4 items" and the new card, no code change |
| Empty category | Open Lab Supplies (id 10) | "0 items" and "Nothing in stock yet" |
| Unknown id | Open `/category/999` | "Category not found", no crash |
| Category request error | `REVOKE SELECT ON public.products FROM anon` | "Could not load this category: permission denied for table products" |
| Switching and Back | Study Gear, then Snacks, then Back | Each screen shows its own products; Back returns to the previous screen |
| ADD | Tap ADD on the calculator | Alert names that product |

<img src="docs/screenshots/a10-live-update.jpg" alt="Snacks after a price update and a new product" width="200"> <img src="docs/screenshots/a10-empty-category.jpg" alt="Empty Lab Supplies category" width="200"> <img src="docs/screenshots/a10-not-found.jpg" alt="Category not found for id 999" width="200"> <img src="docs/screenshots/a10-request-error.jpg" alt="Category request error" width="200">

<img src="docs/screenshots/a9-live-edit.jpg" alt="Renamed category shown without a code change" width="200"> <img src="docs/screenshots/a9-empty.jpg" alt="Home empty state" width="200"> <img src="docs/screenshots/a9-request-error.jpg" alt="Home permission denied error" width="200"> <img src="docs/screenshots/a9-missing-config.jpg" alt="Home missing configuration message" width="200">

### Known limitations

- **Refresh on mount.** Data is fetched when a screen opens. A change in the database shows up the next time the screen is opened; there is no polling or realtime subscription.
- **Images come from other hosts.** Product and category images are URLs on Unsplash and placehold.co. If a host is slow or down, the grey image box stays empty, but names, prices and counts still show. Placeholder images are temporary until real product photos exist.
- **Non-numeric ids.** `/category/abc` is not a valid `bigint`, so Postgres rejects the filter and the screen shows the error state, not "Category not found". Every id the app itself creates is numeric.
- **Hidden products.** Products with `is_available = false` are filtered out by RLS, so they never reach the app.
- **The cart is in memory.** It resets when the app restarts. See [Cart](#cart).
- **Cart prices are fixed when a product is added.** If the price changes in the database afterwards, the product card shows the new price and the cart keeps the old one until the product is removed and added again.
- **iOS only so far.** Everything was checked on iOS simulators. Android and physical phones have not been tested.

## Cart

`CartProvider` in `src/context/CartContext.tsx` wraps the root `Stack`, so Home, category screens, the floating bar and the cart screen all read one cart.

**State.** One array, `cartItems: CartItem[]`, with one row per product id. Every count is at least 1.

| Action | What it does |
|---|---|
| `addToCart(product)` | Adds a row with a count of 1, or raises the count if the id is already there |
| `decrementQuantity(productId)` | Lowers the count by 1 and drops the row when it reaches 0. An unknown id changes nothing |
| `removeFromCart(productId)` | Drops the whole row, whatever its count. An unknown id changes nothing |
| `clearCart()` | Empties the cart. The cart screen asks for confirmation first |

**Derived values.** These are worked out from `cartItems` on every render and never stored, so they cannot disagree with it.

| Value | How |
|---|---|
| `getProductCount(productId)` | The row's count, or 0 |
| `totalItems` | Sum of every count |
| `totalAmount` | Sum of price × count |

**Pack size and count are different things.** `product.quantity` is text from the database that describes one pack, such as "Pack of 2". `count` is how many packs the shopper picked. Three of a "Pack of 2" eraser is `count: 3`, charged as 3 × the pack price.

**Why the cart resets.** The cart lives in `useState`, which only exists while the app is running. Nothing is written to the phone or to Supabase, so a cold restart begins with an empty cart. The app only reads from the database, and cart actions never change catalogue records.

## TypeScript models

```ts
type Category = {
  id: string;
  name: string;
  image: string;
};

type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // matches a Category id
  quantity: string;    // pack size, e.g. "Pack of 5" or "750 ml"
  price: number;       // numeric(10,2) in Postgres, shown as ₹ with two decimals in the UI
};

type CartItem = {
  product: Product;
  count: number;       // how many the shopper picked, not the pack size
};
```

Component props:

```ts
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps = { product: Product };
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
| Open Snacks | Only the 3 snacks from Supabase are listed, two per row, with "3 items" and an equal-width third card |
| Long product name (scientific calculator) | Name is cut to 2 lines |
| Tap ADD on a product | ADD turns into minus, count and plus, starting at 1 |
| Tap minus at a count of 1 | The product leaves the cart and ADD comes back |
| Add any product | A bar with the item count, total and View Cart appears on Home and category screens |
| Open the cart and change a count | The row, line total and footer total update together |
| Clear Cart | Asks first. Cancel changes nothing, confirming shows the empty view |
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

### Assignment 7: Seeded catalogue and SQL queries

- 6 campus categories and 15 products loaded into Supabase, with at least 2 products in every stocked category and three odd-count categories
- Category ids are resolved by name in `database/seed.sql`, never assumed to start at 1
- One product added by hand in Table Editor and the rest by batch SQL, with no duplicates thanks to `ON CONFLICT` and `WHERE NOT EXISTS`
- `database/queries.sql` covers listing, filtering by category, `ILIKE` search, price filter and sort, `JOIN`, a `LEFT JOIN` count per category and a targeted `UPDATE ... RETURNING`
- The app still runs on the local arrays from A5

### Assignment 8: Read-only Data API

- `public.category` and `public.products` are readable through the Data API with the publishable key, and nothing else is exposed
- `anon` and `authenticated` have `SELECT` only; RLS stays on, with one SELECT policy per table and products limited to `is_available = true`
- `database/permissions.sql` holds the grants and policies plus checks of RLS, policies and privileges
- Postman collection covers all categories, all products, a category filter, a price filter with sort, a denied guest `PATCH` and a check that the row is unchanged
- Hiding a product with `is_available = false` removes it from public reads until it is restored
- No mobile SDK yet; the app still runs on the local arrays from A5

### Assignment 9: Live categories on Home

- `@supabase/supabase-js` installed with `npx expo install`, and the client set up in `utils/supabase.ts` from `EXPO_PUBLIC_` variables
- `.env` is gitignored, and `.env.example` lists the variable names with no values
- Home fetches `id`, `name` and `image` from `category`, ordered by id, with loading, error and empty states, and no local fallback
- Numeric database ids are turned into strings before navigation
- The `Category` type moved to `src/types/category.ts`
- Local category ids now match the database, so the category screen keeps working on local products until the next assignment
- Checked on the iOS simulator: live load, a live rename, navigation, empty, permission error and missing config

### Assignment 10: Live product catalogue

- `Product` moved to `src/types/product.ts`, with `category_id` replacing `categoryId` everywhere
- The category screen loads the category with `eq` and `maybeSingle`, and its products with `eq('category_id', id)`, together in `Promise.all`
- The effect re-runs when the route id changes, clears old data first and ignores stale responses
- Loading, request error, category not found and empty category are separate screens
- Ids are normalised to strings and prices to numbers; `ProductCard` is unchanged apart from its type import
- Odd-count grids get a layout-only empty cell, never a fake product, and the header count uses the real products
- `src/data` removed; every category and product now comes from Supabase
- Checked on the iOS simulator: every category, a live price update, a new product, the empty category, an unknown id, a permission error, switching, Back and ADD

### Assignment 11: Shared cart foundation

- `CartItem` in `src/types/cart.ts` holds a `product` and a `count`. `product.quantity` is the pack size ("200 pages"); `count` is how many packs were picked
- `CartProvider` wraps the root `Stack` once, so the cart belongs to the app and survives moving between screens
- `useCart` gives screens the cart and its actions, and throws a clear error if it is used outside the provider
- `addToCart` uses a functional `setCartItems` update: `find` checks for the product id, then `map` copies the matching row with a higher count, or a new row is appended. The old array and rows are never changed
- `getProductCount` returns the count for a product id, or 0
- `ProductCard` reads the cart directly, so the `onAdd` prop and the alert are gone. A temporary "In cart" line shows the count
- `database/cart-test-data.sql` adds five products at fixed prices, including two notebooks with the same name

| Check | Result on the iOS simulator (iPhone 17) |
|---|---|
| Empty start | Every product shows "In cart: 0", no context error |
| Add the same ₹50 notebook twice | Its count is 2 |
| Add another notebook with the same name and a different id | Counted separately: 2 and 1 |
| Open another category and come back | Counts are unchanged |

<img src="docs/screenshots/a11-same-name-products.jpg" alt="Two notebooks with the same name showing separate cart counts" width="240">

### Assignment 12: Quantity selector

- `ProductCard` shows ADD when `getProductCount(id)` is 0, and minus, count and plus otherwise. The count comes straight from the cart, with no local state in the card. This replaces the temporary "In cart" line
- `decrementQuantity(productId)` lowers the count with `map`, then `filter` drops any row that reached 0. An unknown id matches nothing, so the cart stays as it was
- Both actions use functional updates, so several presses in a row each start from the latest cart
- The controls have their own full-width row under the price, so they fit on narrow cards. Each step button is 44 points wide, in a 44-point-high row
- Button labels include the pack size, for example "Add one more Cart Test Notebook, 200 pages", so two products with the same name can be told apart by a screen reader

**Lost tap, fixed.** In the first version ADD and plus were two separate buttons. Tapping quickly after ADD gave a count of 5 instead of 6, because one tap landed while ADD was being swapped for plus. Now a single button stays mounted and changes its text from ADD to +, and the same test gives 6.

| Check | Result on the iOS simulator (iPhone 17) |
|---|---|
| ADD, plus, minus, minus | 1, 2, 1, then ADD again and the row is gone |
| ADD, then plus five times quickly | Count is 6 |
| Five adds inside one press (temporary test button) | Count goes up by 5 |
| Decrease an unknown id (temporary test button) | Every row is unchanged |
| Open another category and come back | The same counts are shown |

<img src="docs/screenshots/a12-quantity-selector.jpg" alt="Product cards showing ADD and the quantity selector" width="240">

### Assignment 13: Floating cart summary

- `totalItems` adds up every count and `totalAmount` adds up price × count, both with `reduce` in `CartProvider`. Neither is stored in state, so they can never disagree with the cart rows
- `FloatingCartBar` shows the item count, the total with two decimals and View Cart. It returns `null` when the cart is empty
- The bar is used on Home and on category screens. It is a sibling of the list, not a row in it, so it stays in place while the list scrolls
- `SafeAreaView` keeps the bar above the home indicator on category screens and above the tab bar on Home. The category list gets extra bottom padding while the bar is showing, so the last product can always be reached
- View Cart calls `router.push('/cart')`. The cart screen is a placeholder until the next assignment

Two units of one product are 2 items but 1 row in the cart:

| Product | Price | Count | Line total |
|---|---|---|---|
| Cart Test Notebook | ₹50 | 2 | ₹100 |
| Cart Test Pen | ₹30 | 1 | ₹30 |
| **Total** | | **3 items** | **₹130.00** |

| Check | Result on the iOS simulator (iPhone 17) |
|---|---|
| Two ₹50 notebooks and one ₹30 pen | 3 items, ₹130.00 |
| Decrease the notebook once | 2 items, ₹80.00 |
| Open the category again and add the notebook | 3 items, ₹130.00 |
| Remove every unit | The bar disappears |
| View Cart, then Back | My Cart opens, and the basket is unchanged |
| Scroll to the end of Home and Stationery | The last card is fully visible above the bar |
| Same layout on an iPhone SE (375 points wide) | The last card on Home and Snacks is fully visible above the bar |

<img src="docs/screenshots/a13-category-cart-bar.jpg" alt="Stationery with the cart bar showing 3 items and 130 rupees" width="240"> <img src="docs/screenshots/a13-home-cart-bar.jpg" alt="Home with the cart bar above the tab bar" width="240">

### Assignment 14: Interactive cart screen

- `/cart` is a `FlatList` of cart rows keyed by product id. Each row shows the image, name, pack size, unit price, count and line total (price × count)
- `removeFromCart(productId)` drops a whole row with `filter`, and `clearCart()` sets the cart to an empty array. Both live in `CartProvider`; `CartItemRow` only receives the item and an `onRemove` callback
- The ADD, minus and plus controls moved out of `ProductCard` into `QuantitySelector`, so product cards and cart rows use the same buttons and the same context actions
- Clear Cart asks for confirmation with `Alert.alert` and says how many items will go
- The footer uses the same `totalItems` and `totalAmount` as the floating bar
- When `cartItems` is empty the whole list and footer are replaced by the empty view, so no old total is left behind. Start Shopping calls `router.dismissTo('/')`, which goes back to the existing Home screen instead of opening another one

| Product | Price | Count | Line total |
|---|---|---|---|
| Cart Test Folder | ₹80 | 2 | ₹160.00 |
| Cart Test Eraser | ₹25 | 3 | ₹75.00 |
| **Total** | | **5 items, 2 rows** | **₹235.00** |

| Check | Result on the iOS simulator (iPhone 17) |
|---|---|
| ₹80 × 2 and ₹25 × 3 | 5 items, 2 rows, ₹235.00 |
| Go back to Study Gear | Cards show 2 and 3, and the bar shows 5 items, ₹235.00 |
| Remove the ₹80 row | The eraser row stays, ₹75.00 |
| Clear Cart, then Cancel | Nothing changes |
| Clear Cart, then confirm | Empty view with no total, and the bar is hidden on Home |
| Open Study Gear again | Both products show ADD |

Extra regression checks on an iPhone SE (375 points wide):

| Check | Result |
|---|---|
| Take the last product out with minus instead of Remove | The empty view appears |
| Six quick taps starting on ADD, after moving the buttons to `QuantitySelector` | Count is 6 |
| Long product name and a ₹7794.00 line total | Name is cut to 2 lines and nothing overlaps |

<img src="docs/screenshots/a14-cart.jpg" alt="My Cart with two products and a total of 235 rupees" width="240"> <img src="docs/screenshots/a14-empty-cart.jpg" alt="Empty cart with a Start Shopping button" width="240">

### Assignment 15: Hardened shopping flow

- Two navigation calls changed from `router.push` to `router.navigate` to fix the double-tap bug below
- Product cards use `formatPrice`, so a price reads ₹50.00 on the card, the bar and the cart
- The count in `QuantitySelector` now names its product for screen readers, for example "Cart Test Pen, 1 unit, 1 in cart"
- State, actions and derived totals are documented under [Cart](#cart)

**Bug: a double tap opened a screen twice.** Tapping View Cart twice quickly opened My Cart on top of My Cart, so Back led to a second cart. `push` always adds a screen, and the second tap landed before the first screen covered the button. `navigate` reuses the screen when that route is already on top. Real double taps failed only some of the time, so the fix was checked with a temporary test that repeated each press after 80 ms:

| Press repeated after 80 ms | `push` | `navigate` |
|---|---|---|
| View Cart | 2 cart screens | 1 |
| Category card | 2 category screens | 1 |

**Regression matrix** (iOS simulator, iPhone 17 unless noted)

| Area | Case | Result |
|---|---|---|
| Full flow | Add a pen and a notebook from Stationery | Bar shows 2 items, ₹80.00 on Stationery and Home |
| Full flow | Add a folder from Study Gear | Bar and cart show 3 items, ₹160.00 |
| Full flow | Raise the notebook to 2 in the cart | 4 items, ₹210.00 |
| Full flow | Remove the pen, go back to Study Gear and Home | Card, cart and both bars agree on 3 items, ₹180.00 |
| Cart | Empty cart | No bar on any screen |
| Cart | Clear, Start Shopping, add again | Starts again at 1 item |
| Cart | 7 products | List scrolls, and the last row is clear of the footer |
| Cart | Six quick taps from ADD (iPhone SE) | Count is 6 |
| Navigation | Press repeated after 80 ms | One screen opens |
| Catalogue | Odd lists (7, 5 and 3 items) | Last card keeps its width |
| Catalogue | Even list (2 items) | Both cards line up |
| Catalogue | Empty category | "Nothing in stock yet" |
| Catalogue | Unknown category id | "Category not found" |
| Network | Server cannot be reached | "Could not load this category" with the reason, and no mock products |
| Restart | Close and reopen the app with 1 item in the cart | Cart is empty |
| Database | Search the code for insert, update, upsert and delete calls | None |
| Accessibility | Labels on every button and count | Each names its action and product |
| Types | `npx tsc --noEmit` | No errors |

<img src="docs/screenshots/a15-cart-two-categories.jpg" alt="My Cart with products from two categories, 4 items and 210 rupees" width="240">

### Assignment 16: Account form

- `/signup` is one screen with two modes. The account button in the Home header opens it, in the place of the old "CS" badge
- Every field is a controlled `TextInput`. Password fields use `secureTextEntry`, and the email field uses the email keyboard with auto-capitalization and auto-correct off
- The rules live in `validateAuthForm(mode, fields)`, which returns one message per invalid field. An empty result means the form is valid
- Changing mode clears both passwords, every error and the message. The name and email are kept
- `KeyboardAvoidingView` and a `ScrollView` keep the button reachable while the keyboard is open. The header height is passed as the offset
- Error text sits under its field, is set as the field's accessibility hint, and is announced to screen readers on submit
- A valid form only shows a local message. Nothing is sent and nobody is signed in

| Field | Sign Up | Sign In |
|---|---|---|
| Full name | Required, trimmed | Not shown |
| Email | Required, trimmed, needs `name@domain.tld` | Same |
| Password | Required, at least 8 characters, never trimmed | Required, never trimmed |
| Confirm password | Required, must match exactly | Not shown |

Sign In has no length rule, because the server decides whether an existing password is right.

**Bug: a filled form was reported as empty.** Typing quickly and pressing Return straight away showed "Enter your email." under a filled email field. The submit handler was still using the field values from the last render. The latest values are now also kept in a ref, which the handler reads, and the same steps pass.

| Check | Result on the iOS simulator |
|---|---|
| Submit a blank Sign Up form | Four errors, one under each field |
| `asha@campus`, 7-character password, different confirmation (iPhone SE) | Email, length and match errors |
| Change to Sign In, then back (iPhone SE) | Passwords and errors are cleared, the email stays |
| Sign In with a 7-character password (iPhone SE) | Accepted, with no confirmation asked for |
| Email with a space at the end | Accepted, the space is ignored |
| Valid Sign Up (iPhone 17) | "The form is valid. Accounts are not connected yet, so you are not signed in." |
| Keyboard open with three errors showing (iPhone SE) | Create Account is fully visible above the keyboard |
| Header Back, and Back to shop | Both return to Home |
| 21 validation cases run with a script | All pass |
| `npx tsc --noEmit` | No errors |

iOS may offer a strong password on Sign Up. Close that panel to type your own.

<img src="docs/screenshots/a16-signup-errors.jpg" alt="Blank sign up form with an error under each field" width="240"> <img src="docs/screenshots/a16-signup-valid.jpg" alt="Valid sign up form with a message that nobody is signed in" width="240"> <img src="docs/screenshots/a16-keyboard-small-screen.jpg" alt="Create Account button above the keyboard on a small iPhone" width="240">
