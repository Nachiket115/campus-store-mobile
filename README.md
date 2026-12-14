# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles, room essentials and lab supplies. Built with Expo, React Native, TypeScript and Expo Router.

CampusStore is a browsing app only. There is no cart, checkout or login. Home loads its categories live from Supabase. The category screen still uses local product data while the move to Supabase is in progress.

<img src="docs/screenshots/a5-home-categories.jpg" alt="Home screen category grid" width="240"> <img src="docs/screenshots/a5-product-grid.jpg" alt="Study Gear products in a two-column list" width="240"> <img src="docs/screenshots/a5-empty-category.jpg" alt="Lab Supplies with no items in stock" width="240">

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
  seed.sql             campus categories and products, safe to re-run
  queries.sql          catalogue query exercises and a targeted update
  permissions.sql      read-only grants, SELECT policies and checks
postman/
  campusstore.postman_collection.json   Data API requests, variables left blank
utils/
  supabase.ts          Supabase client, or null when .env is missing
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
    categories.ts      campus categories (ids match the database)
    products.ts        Product type and campus catalog
  types/
    category.ts        shared Category type
```

## Database

The catalogue is moving to a Supabase project (PostgreSQL). The tables are created and seeded, but the app still reads the local arrays until the API is secured and connected.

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

`database/seed.sql` holds the same campus catalogue as the app's local arrays, plus two new Stationery items.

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

## Live categories

Home reads the `category` table with the Supabase JS client:

```ts
supabase.from('category').select('id,name,image').order('id')
```

The query runs once in a `useEffect` each time Home mounts. Database ids are numbers, but routes use strings, so each id goes through `String(id)` before it reaches a card or `router.push`. An `active` flag in the effect's cleanup stops a late response from updating a screen that has already closed.

Home shows one of four states:

| State | When | What Home shows |
|---|---|---|
| Loading | Request in flight | Spinner and "Loading categories..." |
| Error | Request failed, or `.env` missing | "Could not load categories" and the reason |
| Empty | Request worked but returned no rows | "No categories yet" |
| Loaded | Rows returned | The category grid |

There is no fallback to the local list. If Supabase is down, Home says so instead of quietly showing old data.

### Migration checkpoint

Only Home is live so far. The category screen still reads `src/data/products.ts`, so its products do not change when the database changes. To keep navigation working, the local category ids were changed from slugs to the database ids (`'5'` to `'10'`), so tapping a live card still opens the right local products. The next step moves the category screen to Supabase as well and removes `src/data`.

### Live checks

| Check | How | Result |
|---|---|---|
| Live load | Open the app | 6 categories from Supabase, in id order |
| Live edit | Rename Snacks to "Late-Night Snacks" in Table Editor, reopen the app | New name on the card, no code change; renamed back afterwards |
| Navigation | Tap Snacks (id 6) | Snacks screen with 3 products, back returns to Home |
| Empty | Category policy set to `USING (false)` | API returns `[]`, Home shows "No categories yet"; policy restored |
| Request error | `REVOKE SELECT ON public.category FROM anon` | API returns `42501`, Home shows "permission denied for table category"; grant restored |
| Missing config | `.env` renamed, restarted with `-c` | "Supabase is not configured..." and no crash; `.env` restored |

A change in the database appears the next time Home mounts, for example when the app is reopened. Home does not poll or subscribe for live updates.

<img src="docs/screenshots/a9-home-live.jpg" alt="Home loading categories from Supabase" width="200"> <img src="docs/screenshots/a9-live-edit.jpg" alt="Renamed category shown without a code change" width="200"> <img src="docs/screenshots/a9-empty.jpg" alt="Home empty state" width="200"> <img src="docs/screenshots/a9-request-error.jpg" alt="Home permission denied error" width="200"> <img src="docs/screenshots/a9-missing-config.jpg" alt="Home missing configuration message" width="200">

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
