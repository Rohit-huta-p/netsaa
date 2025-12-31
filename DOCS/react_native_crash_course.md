# React Native vs. React for Web: A Crash Course

Since you're experienced with React.js, you'll find React Native (RN) very familiar, but the "mental model" for layout and navigation is different.

## 1. The "Body" vs. "View" (The Fix Context)

**In Web (React.js):**
You have a `<body>` that is naturally scrollable. You stack `<Navbar>`, `<PageContent>`, and `<Footer>` vertically. If content overflows, the browser handles scrolling for the whole page.

**In React Native:**
There is no `<body>`. The root is just a `<View>` which is **not scrollable** by default and has `flex: 1` (fills screen) and `overflow: hidden`.
To scroll, you must explicitly use a `<ScrollView>` or `<FlatList>`.

**The Issue You Faced:**
You had a `<Footer />` inside `app/(app)/_layout.tsx` which uses a `<Stack>`.
- **Navigators (Stack, Tabs)** in RN are special. They expect their children to be *Screens* (routes).
- When you put a regular component (like `<Footer />`) directly inside a `<Stack>`, the library doesn't know how to handle it as a route. It often renders it absolutely positioned or incorrectly layered, which is why it was stuck at the top.

**The Solution:**
We rely on your `app/_layout.tsx` (Root Layout). You correctly set up a "Web-like" structure there:
```tsx
<View style={{ flex: 1 }}>
  <Navbar /> {/* Fixed at top */}
  <ScrollView>
     <Slot /> {/* The Page Content */}
     <Footer /> {/* Scrolls with content */}
  </ScrollView>
</View>
```
This works! By removing the rogue `<Footer />` from the inner Stack, we let the Root Layout handle it.

## 2. Key Concept: Navigation is "Native"

**Web:** URL changes -> Browser unmounts old page, mounts new page.
**RN:** Navigation is a **Stack of Cards**.
- When you `push` a screen, the new screen slides in *over* the old one. The old one stays mounted underneath.
- **Back** button pops the top card off.

**Why this matters:**
If you wrap your *entire* Navigator in a ScrollView (like in `app/_layout.tsx`), the *entire stack* scrolls. This is fine for a "website-like" feel, but in a "native-feeling" app, usually:
- The **Navigator** is the root.
- Each **Screen** has its *own* ScrollView.
- This allows transitions (slide left/right) to happen *smoothly* without the Navbar/Footer moving.

## 3. CSS vs. Styles

**Web:** CSS cascades. `div { width: 100% }`.
**RN:** No cascade. Flexbox is the default.
- `flexDirection` defaults to `column` (not `row`).
- All dimensions are unitless (logical pixels), not `px`, `em`, or `rem`.
- `100vw` / `100vh` don't exist in styles (except via NativeWind/Tailwind). We use `useWindowDimensions()`.

## 4. Divs vs. Views

- `<div>` -> `<View>`: A container. Non-scrollable.
- `<span>` / `<p>` -> `<Text>`: **Crucial difference**: Text *must* be inside a `<Text>` component. You cannot put text directly inside a `<View>`.
- `<button>` -> `<Pressable>` or `<TouchableOpacity>`: Views that respond to touch.

## 5. Fast Refresh vs. Reload

RN has "Fast Refresh" (like HMR). It preserves state (like form inputs) while updating code. If layout looks broken after a big change, sometimes you need a full reload ("R" in terminal or Shake Device -> Reload) to reset the layout engine.
