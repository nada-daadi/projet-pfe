# Oxygène FM 2.0 — Mobile Application (Frontend)

A feature-rich **React Native** mobile application built with **Expo**, powering the Oxygène FM radio experience. The app provides live radio streaming, news aggregation with AI-powered tools, user authentication, comment moderation, audio recording, push notifications, and more — all with full **dark/light mode** and **multilingual** support.

---

## Table of Contents

1. [Technology Stack](#technology-stack)
2. [Directory Structure](#directory-structure)
3. [Environment Variables](#environment-variables)
4. [App Entry Point & Provider Layers](#app-entry-point--provider-layers)
5. [Navigation Architecture](#navigation-architecture)
6. [State Management (Redux)](#state-management-redux)
   - [Auth Reducer](#auth-reducer)
   - [Language Reducer](#language-reducer)
   - [Persistence (redux-persist)](#persistence-redux-persist)
7. [Networking Layer (Axios)](#networking-layer-axios)
8. [Services Layer](#services-layer)
9. [Custom Hooks](#custom-hooks)
10. [Screens Reference](#screens-reference)
11. [Components Reference](#components-reference)
    - [AI Components](#ai-components)
    - [Comments Components](#comments-components)
    - [Sharing Components](#sharing-components)
    - [Profile Components](#profile-components)
    - [Skeleton & Loading](#skeleton--loading)
12. [Theming & Dark Mode](#theming--dark-mode)
13. [Internationalization (i18n)](#internationalization-i18n)
14. [Push Notifications (OneSignal)](#push-notifications-onesignal)
15. [Key Feature Flows](#key-feature-flows)
    - [Authentication Flow](#authentication-flow)
    - [Article AI Tools Flow](#article-ai-tools-flow)
    - [Comments Flow (Optimistic UI)](#comments-flow-optimistic-ui)
    - [Article Rating Flow](#article-rating-flow)
    - [Audio Recording & Upload Flow](#audio-recording--upload-flow)
    - [Article Sharing Flow](#article-sharing-flow)
16. [Local Setup & Running](#local-setup--running)

---

## Technology Stack

| Category | Library / Tool | Version |
| :--- | :--- | :--- |
| **Framework** | React Native | 0.81.5 |
| **Expo SDK** | Expo | ~54.0 |
| **Language** | TypeScript | ~5.9 |
| **Navigation** | React Navigation (Stack + Bottom Tabs + Drawer) | v7 |
| **State Management** | Redux + Redux-Thunk + redux-persist | v5/v6 |
| **Server State** | TanStack React Query | v5 |
| **HTTP Client** | Axios | v1.7 |
| **Audio** | expo-av | ~16.0 |
| **Animations** | react-native-reanimated + Lottie | ~4.1 |
| **Gestures** | react-native-gesture-handler | ~2.28 |
| **Notifications** | OneSignal (react-native-onesignal) | v5 |
| **Google Auth** | @react-native-google-signin/google-signin | v16 |
| **i18n** | i18n-js + expo-localization | v3.8 |
| **Location** | expo-location | ~19.0 |
| **Image Picker** | expo-image-picker | ~17.0 |
| **Bottom Sheets** | @gorhom/bottom-sheet | v5 |
| **Icons** | @expo/vector-icons + lucide-react-native | — |
| **Web Scraping** | cheerio | 1.0.0-rc.12 |

---

## Directory Structure

```
e:\LatestOxygene
├── App.tsx                    # App root: provider layers, OneSignal setup
├── app.json                   # Expo config (app name, bundle ID, plugins)
├── app/                       # Expo Router (legacy folder, not main routing)
├── assets/                    # Images, icons, animations, fonts
│   ├── icons/
│   ├── images/
│   │   └── Prayer_Times/      # Dynamic prayer time background images
│   └── animations/            # Lottie JSON files
│
├── components/                # Reusable UI components
│   ├── ai/                    # AI feature modals (Summary, Translate, TTS)
│   ├── comments/              # Comment section components & hooks
│   ├── sharing/               # Share button, hooks, and auth-guard modal
│   ├── profile/               # Profile header, edit modal, change password
│   ├── recording/             # Auth-guard modal for audio recording
│   └── [90+ other components] # Cards, players, widgets, skeletons, etc.
│
├── config/
│   └── onesignal.ts           # OneSignal App ID constant
│
├── constants/                 # App-wide constants, types, theme tokens, mock data
│   ├── translations/          # i18n translation files (ar, fr, en, ...)
│   ├── types.ts               # TypeScript interface definitions
│   └── mocks.ts               # Mock data for development
│
├── hooks/                     # Custom React hooks
│   ├── useData.tsx            # Global DataProvider context (theme, language)
│   ├── useTheme.tsx           # Access theme colors and sizes
│   ├── useTranslation.tsx     # Access i18n translation function
│   ├── useGoogleAuth.ts       # Google Sign-In flow hook
│   ├── useArticleRating.ts    # TanStack Query hooks for article ratings
│   ├── useSystemSettings.ts   # Device-level theme & language detection
│   └── useGreeting.ts         # Dynamic time-of-day greeting
│
├── navigation/
│   ├── App.tsx                # Navigation root (TranslationProvider wrapper)
│   ├── Screens1.tsx           # Main Stack + Bottom Tab navigator definitions
│   ├── BottomTabNavigator.js  # Legacy bottom tab (superseded by FloatingPillTabBar)
│   ├── Menu.tsx               # Drawer menu component
│   └── navigationRef.ts       # Imperative navigation reference (for deep links)
│
├── redux/
│   ├── store.js               # Redux store configuration + redux-persist
│   ├── reducers/
│   │   ├── index.js           # Root reducer combining all slices
│   │   ├── authReducer.js     # Auth state: token, user, logout flag
│   │   └── languageReducer.js # App state: language, news cache, dimensions
│   ├── actions/
│   │   ├── auth/              # Login, logout, Google login action creators
│   │   └── Language/          # Language, news, emission action creators
│   ├── services/
│   │   ├── api.ts             # Axios instance with token interceptors
│   │   ├── auth.service.js    # Auth API calls (register, login, Google, etc.)
│   │   ├── auth.types.ts      # Auth TypeScript types
│   │   └── share.service.js   # Share API calls + client-side URL normalizer
│   └── types/
│       └── types.js           # Redux action type string constants
│
├── screens/                   # Full-screen views (41 screens total)
│
├── services/                  # Pure API service modules
│   ├── aiService.ts           # AI endpoints: summarize, translate, read aloud
│   ├── ratingService.ts       # Rating CRUD API calls
│   ├── languageService.ts     # System language detection
│   └── themeService.ts        # System theme detection
│
├── patches/                   # patch-package patches for library bug fixes
├── .env                       # Environment variables (not committed)
├── babel.config.js            # Babel config with Reanimated plugin
├── tsconfig.json              # TypeScript compiler options
└── package.json               # NPM dependencies and scripts
```

---

## Environment Variables

The app reads configuration from a `.env` file at the project root. All variables must be prefixed with `EXPO_PUBLIC_` to be accessible in the React Native bundle.

```ini
# Backend API base URL (local dev via ngrok, or production Render URL)
EXPO_PUBLIC_API_URL=https://your-backend-url.ngrok-free.app

# WeatherAPI.com key for weather widget
EXPO_PUBLIC_WEATHER_API_KEY=your_weather_api_key

# WeatherAPI base URL
EXPO_PUBLIC_WEATHER_API_URL=https://api.weatherapi.com/v1/current.json

# Google OAuth2 Client IDs (must match backend)
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-google-web-client-id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your-google-android-client-id.apps.googleusercontent.com
```

> **Note**: `EXPO_PUBLIC_API_URL` is consumed by `redux/services/api.ts` as the Axios `baseURL`. All subsequent API calls use relative paths (e.g. `/api/auth/login`).

---

## App Entry Point & Provider Layers

[App.tsx](file:///e:/LatestOxygene/App.tsx) is the root component. It wraps the entire application in a strict layer of provider contexts:

```
GestureHandlerRootView          ← Required by react-native-gesture-handler
  └─ KeyboardProvider           ← react-native-keyboard-controller
       └─ Provider (Redux)      ← Injects Redux store into component tree
            └─ PersistGate      ← Delays render until hydrated from AsyncStorage
                 └─ DataProvider ← Global context: theme, language, mock data
                      └─ QueryClientProvider ← TanStack React Query client
                           └─ AppNavigation  ← Root navigator
```

**OneSignal** is initialized at module level (outside the component tree) to set up push notification listeners before the app fully mounts. On notification click, the app resolves a navigation target from `additionalData.postLink` and navigates using the imperative `navigationRef`.

**TanStack React Query** is configured with:
- `retry: 2` — retries failed requests twice before surfacing errors
- `staleTime: 5 * 60 * 1000` — cached server data considered fresh for 5 minutes

---

## Navigation Architecture

The app uses **React Navigation** with a layered navigator structure defined in [navigation/Screens1.tsx](file:///e:/LatestOxygene/navigation/Screens1.tsx):

```
RootNavigator (Stack)
├── Onboarding          ← Shown only on first launch (AsyncStorage flag)
└── Main (MainNavigator)
    ├── Bottom Tab Navigator (FloatingPillTabBar)
    │   ├── Home        → Articles screen (radio home feed)
    │   ├── News        → News screen (scraped articles)
    │   ├── Live        → Live radio player
    │   └── Emissions   → IPTV_Emission (video shows)
    │
    └── Stack Screens (push on top of tabs)
        ├── Details           → NewsDetails (article viewer with AI tools)
        ├── Announcer         → Radio presenter profile
        ├── Signup            → RegisterOxygene (multi-step form)
        ├── Login             → Login screen
        ├── ForgotPassword    → Password reset screen
        ├── FootballClassments→ League standings
        ├── Competitions      → Sports competitions list
        ├── CompetitionDetails→ Competition detail view
        ├── TeamDetails       → Football team profile
        ├── EmissionDetails   → Radio show detail
        ├── IPTVEmissionDetails→ TV show detail
        ├── News              → NewsCategories (filtered news)
        ├── Privacy           → PrivacyPolicy
        ├── Reels             → FacebookReels
        ├── IPTV_Details      → IPTV_Emission_Details
        ├── AudioRecorder     → In-app voice recording screen
        ├── NewMapsPerson     → Team/person location map
        ├── PrayerTimes       → Islamic prayer schedule
        ├── WeatherDetails    → Extended weather view
        ├── ProfileScreen     → User profile hub
        ├── AccountSettingsScreen → Account management
        ├── MyRecords         → User's uploaded recordings
        ├── AdminModerateComments → Comment moderation panel (admin only)
        └── AdminManageUsers  → User management panel (admin only)
```

**Initial route detection**: On startup, the app reads the `ONBOARDING_COMPLETED_KEY` from AsyncStorage. If the key is absent or false, the navigator lands on `Onboarding`; otherwise it skips straight to `Main`.

**Floating Tab Bar**: A custom `FloatingPillTabBar` replaces the default tab bar, giving a floating pill-shaped style with the `MiniPlayer` embedded above it.

---

## State Management (Redux)

Redux manages the two primary global slices of persistent application state. The store is configured in [redux/store.js](file:///e:/LatestOxygene/redux/store.js) using **redux-persist** backed by **AsyncStorage**.

### Auth Reducer

File: [redux/reducers/authReducer.js](file:///e:/LatestOxygene/redux/reducers/authReducer.js)

Manages all authentication-related state. Persisted to AsyncStorage automatically.

| Field | Type | Description |
| :--- | :--- | :--- |
| `token` | `string \| null` | JWT Bearer token returned by the backend on login |
| `tokenType` | `string \| null` | Always `"bearer"` |
| `user` | `object` | Full user profile (id, name, email, role, avatar, ban status, etc.) |
| `logout` | `boolean` | Flag set to true on logout |
| `pushToken` | `string \| null` | Device push token for OneSignal targeting |
| `postLink` | `string \| null` | Deep link URL from a notification tap |

**Key Action Types:**
- `LOGIN` — Sets token and user after successful login or registration
- `LOGOUT` — Clears token and user, sets logout flag
- `EDITUSER` — Updates the user object after a profile patch or ban event
- `PUSH_TOKEN` — Stores the device notification token
- `SPINS`, `ROULETTE`, `QUESTIONS` — Game score update actions

### Language Reducer

File: [redux/reducers/languageReducer.js](file:///e:/LatestOxygene/redux/reducers/languageReducer.js)

Manages app-wide settings and cached content. Also persisted.

| Field | Type | Description |
| :--- | :--- | :--- |
| `language` | `string \| false` | Active language code (`en`, `fr`, `ar`, etc.) |
| `live` | `boolean` | Whether the live radio is currently streaming |
| `liveLoading` | `boolean` | Live stream buffering indicator |
| `prayer` | `string` | Current prayer time info string |
| `news` | `array` | Cached news articles from background fetch |
| `newsNotification` | `number` | Unread news notification badge count |
| `emission` | `array` | Cached radio show (emission) list |
| `newsStore` | `object` | News by category (keyed by category type) |
| `categories` | `object` | Emission list by category |
| `dimension` | `object` | Device window width/height and rotation state |
| `selectedCategory` | `string` | Currently active news category |

### Persistence (redux-persist)

```js
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,   // Persists to device AsyncStorage
};
```

The `PersistGate` in `App.tsx` holds rendering until the persisted state is fully rehydrated. The Axios interceptor reads the token directly from persisted AsyncStorage using `parsePersistedAuthToken()`, allowing requests to be authenticated immediately on cold launch even before Redux fully rehydrates.

---

## Networking Layer (Axios)

File: [redux/services/api.ts](file:///e:/LatestOxygene/redux/services/api.ts)

A centrally configured **Axios** instance provides all HTTP communication with the backend.

**Configuration:**
- `baseURL`: Resolved from `EXPO_PUBLIC_API_URL` at module initialization
- `timeout`: 15,000 ms (15 seconds) default; AI endpoints use 60,000 ms
- `Content-Type: application/json` for all requests

**Request Interceptor** — runs before every request:
1. Reads the stored auth token via `getStoredAuthToken()`
2. If a token is found, injects `Authorization: Bearer <token>` into request headers
3. The token is cached in memory after the first read; subsequent requests skip AsyncStorage

**Response Interceptor** — runs after every response:
- On HTTP `401 Unauthorized`: clears the persisted auth state from AsyncStorage, nullifies the in-memory token, and calls the registered `unauthorizedHandler` (which triggers a logout in the app's auth context)

**Token utilities exported from `api.ts`:**
| Function | Purpose |
| :--- | :--- |
| `setAuthToken(token)` | Set the in-memory token after a successful login |
| `getStoredAuthToken()` | Read token from memory or AsyncStorage |
| `clearPersistedAuthState()` | Wipe auth state from AsyncStorage on logout |
| `setUnauthorizedHandler(fn)` | Register a callback for 401 responses |

---

## Services Layer

### `services/aiService.ts`
Wraps the three backend AI endpoints. Uses a **60-second timeout** since Gemini and TTS generation can be slow on first call (cache miss).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `aiService.summarize(payload)` | `POST /api/ai/summarize` | Arabic bullet-point summary via Gemini |
| `aiService.translate(payload)` | `POST /api/ai/translate` | Full article translation (`ar`/`fr`/`en`) |
| `aiService.readArticle(payload)` | `POST /api/ai/read` | Edge-TTS MP3 audio generation via Cloudinary |

### `services/ratingService.ts`
Manages article star rating CRUD operations.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `ratingService.getArticleRating(url)` | `GET /api/ratings/?article_url=` | Fetch average, total, and user's own rating |
| `ratingService.submitRating(url, stars)` | `POST /api/ratings/` | Create or update a rating (1–5 stars) |
| `ratingService.deleteRating(url)` | `DELETE /api/ratings/?article_url=` | Remove the user's rating |

### `services/languageService.ts`
Reads the device system locale via `expo-localization` and maps it to one of the supported app languages (`en`, `fr`, `ar`). Falls back to `en` if the device language is unsupported.

### `redux/services/share.service.js`
Handles share tracking API communication. Also mirrors the backend URL normalizer on the client side, stripping `utm_*`, `fbclid`, `gclid`, and other tracking parameters before sending.

| Function | Endpoint | Description |
| :--- | :--- | :--- |
| `trackShare(url, title, platform)` | `POST /api/shares/track` | Log a share event (fire-and-forget, never blocks UX) |
| `getShareStats(url)` | `GET /api/shares/stats` | Fetch total and per-platform share counts |
| `generateShareLink(url)` | `POST /api/shares/link` | Get a canonical, tracking-clean shareable link |

### `redux/services/auth.service.js`
Full suite of authentication API calls with user-facing toast notifications (success in green ✓, error in red ✗).

| Function | Endpoint | Description |
| :--- | :--- | :--- |
| `register(user)` | `POST /api/auth/register` | Create a new account |
| `login(user)` | `POST /api/auth/login` | Email/password login, sets auth token |
| `googleLogin({ id_token })` | `POST /api/auth/google` | Exchange Google ID token for backend JWT |
| `me()` | `GET /api/auth/me` | Fetch the current authenticated user profile |
| `logout()` | `POST /api/auth/logout` | Server logout + Google sign-out + clear persisted state |
| `changePassword(payload)` | `POST /api/auth/change-password` | Change password (blocked for Google accounts) |
| `editUser(user)` | `PATCH /api/users/me` | Update display name and bio |
| `deleteUser()` | `DELETE /api/users/me` | Permanently delete account |

---

## Custom Hooks

### `useData()` — Global DataProvider
The `DataProvider` in [hooks/useData.tsx](file:///e:/LatestOxygene/hooks/useData.tsx) wraps the entire app and exposes a React Context containing:
- **Theme state**: `isDark`, `themeMode`, `handleThemeMode(mode)` — persisted to AsyncStorage
- **Language state**: `languageMode`, `handleLanguageMode(mode)` — persisted to AsyncStorage
- **Theme object**: `theme` — the full `ITheme` tokens object (`light` or `dark`)
- **Mock content**: Users, categories, articles, announcers for UI scaffolding

### `useTheme()`
Returns the current theme's `colors` and `sizes` tokens from `DataContext`. Used throughout components to apply dynamic styles based on dark/light mode.

### `useTranslation()`
Returns the `t(key)` function from `TranslationContext` for i18n string lookup. Backed by `i18n-js` with translations loaded from `constants/translations/`. Supports `en`, `fr`, `ar`, `al`, `sp`, `pt`, `it`, `rs`.

### `useGoogleAuth({ setError })`
Encapsulates the full Google Sign-In flow:
1. Force-signs out of any cached Google session so the account chooser always appears
2. Calls `GoogleSignin.signIn()` to get an `idToken`
3. Dispatches `loginActions.googleLogin(idToken)` which calls the backend `/api/auth/google`
4. On success, performs a `CommonActions.reset` to land on `Main` tab (replacing history stack)
5. Handles `SIGN_IN_CANCELLED`, `IN_PROGRESS`, and `PLAY_SERVICES_NOT_AVAILABLE` status codes gracefully

### `useArticleRating(articleUrl)` — TanStack Query
Fetches the article rating summary. Query key: `['articleRating', articleUrl]`. Auto-refetches on window focus.

### `useRateArticle(articleUrl)` — TanStack Query Mutation
Submits a star rating with **optimistic updates**:
1. Immediately updates the cached rating data in the QueryClient with a projected new average
2. On error, rolls back to the `previousRating` snapshot using `onError` context
3. On settle, invalidates the query to force a fresh server read

### `useDeleteRating(articleUrl)` — TanStack Query Mutation
Deletes the user's rating with the same **optimistic removal** pattern.

### `useSystemSettings(themeMode, languageMode)`
Listens to `Appearance` changes from React Native to detect system dark/light mode transitions. Returns the resolved `actualTheme` and `actualLanguage` after applying system preferences.

---

## Screens Reference

| Screen File | Route Name | Description |
| :--- | :--- | :--- |
| `Onboarding.tsx` | `Onboarding` | First-launch intro slides with language/theme selection |
| `Articles.tsx` | `Home` (Tab) | Radio home: live player, announcer cards, news widgets |
| `News.tsx` | `News` (Tab) | Scraped news feed with search and category filters |
| `Live.tsx` | `Live` (Tab) | Fullscreen live radio streaming player |
| `IPTV_Emission.tsx` | `Emissions` (Tab) | Grid of video TV show episodes |
| `Login.tsx` | `Login` | Login form with Google Sign-In button |
| `RegisterOxygene.tsx` | `Signup` | Multi-step registration (name, email, password, profile info) |
| `ForgotPassword.tsx` | `ForgotPassword` | Password reset request |
| `ProfileScreen.tsx` | `ProfileScreen` | User hub: profile header, favorites, sharing history, records |
| `AccountSettingsScreen.tsx` | `AccountSettingsScreen` | Change password, delete account, edit profile |
| `AudioRecorder.tsx` | `AudioRecorder` | In-app microphone recorder and file upload to Cloudinary |
| `MyRecords.tsx` | `MyRecords` | List of the user's uploaded/recorded audio files |
| `PrayerTimes.tsx` | `PrayerTimes` | Islamic prayer schedule with countdown timer and Dhikr tab |
| `WeatherDetails.tsx` | `WeatherDetails` | Extended weather forecast using WeatherAPI |
| `Competitions.tsx` | `Competitions` | Sports competition browser |
| `CompetitionsDetails.tsx` | `CompetitionDetails` | Matches and standings per competition |
| `TeamDetails.tsx` | `TeamDetails` | Football team profile and squad |
| `NewsCategories.tsx` | `News` (stack) | News filtered by category |
| `AdminModerateComments.tsx` | `AdminModerateComments` | Admin: review, approve, or reject flagged comments |
| `AdminManageUsers.tsx` | `AdminManageUsers` | Admin: two-tab view (All Users / Banned Users) with unban action |
| `PrivacyPolicy.tsx` | `Privacy` | Full legal privacy policy text |
| `SettingsScreen.tsx` | `Settings` | App preferences: theme, language, notifications |

---

## Components Reference

### AI Components
Located in `components/ai/`

| Component | Purpose |
| :--- | :--- |
| `SummaryModal.tsx` | Modal displaying the Gemini-generated Arabic bullet-point summary of an article. Shows a loading spinner while waiting, then renders the summary text. Includes a "cached" badge when served from MongoDB cache. |
| `TranslateBottomSheet.tsx` | Bottom sheet panel allowing the user to select a target language (`ar`, `fr`, `en`). Displays the translated text once loaded. Shows a language selector row with loading per-language state. |
| `AudioPlayerModal.tsx` | Modal with an embedded audio player for the Edge-TTS generated MP3. Shows a waveform animation while loading and playback controls (play/pause, progress bar, duration). |
| `AuthGuardAIModal.tsx` | Shown to unauthenticated users who try to use AI features. Prompts them to log in or register. |

### Comments Components
Located in `components/comments/`

| Component | Purpose |
| :--- | :--- |
| `CommentsSection.tsx` | Top-level comment section embedded in `NewsDetails`. Renders the comment list, input bar, and manages the `useComments` hook state. |
| `CommentsModal.tsx` | Full-screen modal version of the comments section for articles that show comments in a sheet. |
| `CommentItem.tsx` | Individual comment card. Shows username, timestamp, content, and (for the author) Edit/Delete action buttons. Supports an inline edit mode with a text input. |
| `CommentInput.tsx` | Styled text input + send button for composing new comments. Handles keyboard dismissal and character limit display. |
| `AuthGuardCommentModal.tsx` | Shown when a guest tries to post a comment. Redirects to the login screen. |
| `useComments.ts` | The core hook managing all comment state and logic (see [Custom Hooks](#custom-hooks) for full detail). Implements **optimistic UI** for submit, delete, and edit operations with automatic rollback on failure. |

#### `useComments` Detailed Behavior

```
Submit Flow:
  1. Check token exists and is not expired (jwtDecode check)
  2. Trim content; enforce 1–1000 character limit
  3. Insert an "optimistic" comment locally (tempId = optimistic_<timestamp>)
  4. POST /api/comments/ → on success: replace temp with real comment
  5. On failure: remove optimistic entry (rollback); if 403+ban message → dispatch EDITUSER to mark user as banned

Delete Flow:
  1. Remove comment from local state immediately (optimistic)
  2. DELETE /api/comments/comment/{id} → on failure: restore from snapshot (rollback)

Edit Flow:
  1. Update content in local state immediately (optimistic)
  2. PUT /api/comments/comment/{id} → on success: replace with server response; on failure: restore snapshot

Pagination (infinite scroll):
  - PAGE_SIZE = 20 per page
  - loadMore() fetches next page, appends to existing list
  - refresh() resets to page 1
  - isFetchingRef prevents concurrent fetches

JWT Expiry:
  - Before submit/delete/edit: decodes JWT using jwt-decode
  - If exp < now: dispatches LOGOUT and emits 'show_session_expired' DeviceEvent
```

### Sharing Components
Located in `components/sharing/`

| Component | Purpose |
| :--- | :--- |
| `ShareButton.tsx` | Icon button that triggers the share flow. Renders a loading indicator while the native share sheet is preparing. |
| `useShareArticle.ts` | Hook encapsulating the complete share flow (auth check, JWT expiry check, native Share sheet, background tracking). See below. |
| `AuthGuardModal.tsx` | Shown to unauthenticated users who try to share. Prompts login. |

#### `useShareArticle` Detailed Behavior

```
Share Flow:
  1. Check token → if absent: show AuthGuardModal
  2. Decode JWT → if expired: dispatch LOGOUT + emit 'show_session_expired'
  3. Normalize the article URL (strip utm_*, fbclid, etc.)
  4. Build share message (Android: title + description + url; iOS: title + description, url separate)
  5. Open native Share.share() sheet
  6. On Share.sharedAction: resolve platform from iOS activityType string
  7. Call trackShare() in background (fire-and-forget, never blocks or shows errors to user)

Platform Resolution (iOS activityType → our enum):
  - com.apple.UIKit.activity.PostToFacebook → "facebook"
  - WhatsApp → "whatsapp"
  - Telegram → "telegram"
  - Mail/email → "email"
  - Instagram → "instagram_story"
  - CopyToPasteboard → "copy_link"
  - Everything else → "other"
```

### Profile Components
Located in `components/profile/`

| Component | Purpose |
| :--- | :--- |
| `ProfileHeader.tsx` | Main profile card showing avatar, name, bio, role badge, and action buttons. Handles avatar upload directly (calls `POST /api/users/me/avatar`). |
| `ProfileHeaderCard.tsx` | Compact version for embedding in list views. |
| `ProfileGuestHeader.tsx` | Shown when the user is not authenticated. Displays a login/register call-to-action. |
| `UpdateProfileModal.tsx` | Bottom sheet for editing `name` and `bio`. Calls `PATCH /api/users/me`. |
| `ChangePasswordModal.tsx` | Bottom sheet for changing password. Validates current password ≠ new password client-side, then calls `POST /api/auth/change-password`. |
| `ProfileInfoRow.tsx` | Single labeled info row (e.g. "Email: user@example.com"). |
| `ProfileSection.tsx` | Section divider with a title label. |
| `ProfileSkeleton.tsx` | Animated skeleton placeholder shown while the profile is loading. |

### Skeleton & Loading

| Component | Purpose |
| :--- | :--- |
| `SkeletonCard.tsx` | Rectangular card-shaped shimmer animation |
| `SkeletonList.tsx` | Stacked list of skeleton cards |
| `SkeletonRect.tsx` | Single shimmer rectangle (configurable size) |
| `SkeletonText.tsx` | Single shimmer text line |
| `SkeletonCircle.tsx` | Circular shimmer for avatar placeholders |

---

## Theming & Dark Mode

The app uses a **custom design token system** (not Tailwind), managed through:
- `constants/light.ts` and `constants/dark.ts` — two full theme objects with `colors`, `sizes`, `fonts`, and `weights`
- `useData()` — holds the active `theme` object
- `useTheme()` — shorthand hook to access `theme.colors` and `theme.sizes`

**Theme Modes** (`ThemeMode` type):
- `'system'` — Follow device dark/light mode (default)
- `'dark'` — Force dark mode
- `'light'` — Force light mode

The `userInterfaceStyle: "automatic"` in `app.json` enables native OS-level dark/light support. Theme preference is persisted via `AsyncStorage` key `themeMode`.

---

## Internationalization (i18n)

Translation is handled by `i18n-js` configured in [hooks/useTranslation.tsx](file:///e:/LatestOxygene/hooks/useTranslation.tsx).

**Supported Locales:** `en`, `fr`, `ar`, `al` (Albanian), `sp` (Spanish), `pt` (Portuguese), `it` (Italian), `rs` (Serbian)

**Translation Files:** `constants/translations/[locale].ts`

**Resolution Priority:**
1. User-selected language stored in `AsyncStorage` key `locale`
2. Device system language (from `expo-localization`)
3. Fallback to `en`

Language changes are dispatched as a Redux action (`LANGUAGE`) to `languageReducer`, which the `TranslationProvider` watches to switch locales in real-time.

**Usage in components:**
```tsx
const { t } = useTranslation();
<Text>{t('home.title')}</Text>  // → "Accueil" in French
```

---

## Push Notifications (OneSignal)

OneSignal is initialized in [App.tsx](file:///e:/LatestOxygene/App.tsx) with a single App ID from `config/onesignal.ts`.

**Setup flow:**
1. `OneSignal.initialize(ONESIGNAL_APP_ID)` — configure the SDK
2. `OneSignal.Notifications.requestPermission(true)` — prompt for notification permission
3. `OneSignal.User.addTag('subscribed_news', 'true')` — tag device for news broadcast targeting

**Deep Link Handling on Notification Click:**
```
Notification Received → extract additionalData.postLink (article URL)
                                      ↓
                     Is navigationRef ready?
                    ┌──── Yes ────┐  ┌──── No (cold launch) ────┐
                    ↓             ↓  ↓                          ↓
         navigateTo('Details',  Poll every 100ms (max 5s) until ready
           { postLink: url })   then navigateTo('Details', { postLink: url })
```

---

## Key Feature Flows

### Authentication Flow

```
User taps "Login"
  └─ Enters email + password
       └─ auth.service.login() → POST /api/auth/login
            ├─ Success → dispatch LOGIN action (token + user) → navigate to 'Main'
            └─ Failure → show error Toast (red) with API error detail

User taps "Google Sign-In"
  └─ useGoogleAuth.handleGooglePress()
       └─ GoogleSignin.signIn() → get idToken
            └─ dispatch loginActions.googleLogin(idToken)
                 └─ auth.service.googleLogin() → POST /api/auth/google
                      ├─ Success → dispatch LOGIN → navigation.reset to 'Main'
                      └─ Failure → show error message in parent state
```

### Article AI Tools Flow

All three AI tools in the article detail screen (`NewsDetails`) require authentication. A non-authenticated user sees the `AuthGuardAIModal` instead.

```
User taps "Summarize"
  └─ isAuthenticated check → show AuthGuardAIModal if guest
       └─ setSummaryVisible(true) + setSummaryLoading(true)
            └─ aiService.summarize({ articleUrl, title, description })
                 ├─ Cache HIT (backend) → instant response (cached: true)
                 └─ Cache MISS → Gemini generates → 1–10s → returns 3–5 bullet points
                      └─ setSummaryText(result.summary) → SummaryModal displays text

User taps "Translate" → picks language
  └─ aiService.translate({ articleUrl, title, description, targetLanguage })
       ├─ Cache HIT → instant response
       └─ Cache MISS → Gemini translates → TranslateBottomSheet displays result

User taps "Read Aloud"
  └─ aiService.readArticle({ articleUrl, title, description, language: 'ar' })
       ├─ Cache HIT → returns Cloudinary MP3 URL instantly
       └─ Cache MISS → Edge-TTS generates MP3, uploads to Cloudinary
            └─ AudioPlayerModal plays the audio via expo-av
```

### Comments Flow (Optimistic UI)

```
User types comment → taps Send
  └─ useComments.submitComment(content)
       ├─ Token check + JWT expiry check
       ├─ Insert optimistic comment (id = "optimistic_<ts>") at top of list
       └─ POST /api/comments/
            ├─ 201 Success → replace optimistic with real comment from server
            ├─ 429 Too Many Requests → show error (spam limit hit)
            ├─ 400 Bad Request → show warning message (AI flagged content)
            └─ 403 Forbidden → dispatch EDITUSER(is_banned: true) + show ban message

Loading more (infinite scroll):
  └─ useComments.loadMore() → GET /api/comments/article?page=N&page_size=20
       └─ Append new page to existing list
```

### Article Rating Flow

```
User taps a star (1–5) in ArticleRating component
  └─ useRateArticle(articleUrl).mutate(rating)
       ├─ onMutate: compute optimistic new average, update QueryClient cache
       ├─ POST /api/ratings/ { article_url, rating }
       │    ├─ Success → onSettled: invalidateQueries → fresh server data
       │    └─ Error → onError: restore previousRating snapshot (rollback)
       └─ UI updates instantly, then confirms from server
```

### Audio Recording & Upload Flow

In [screens/AudioRecorder.tsx](file:///e:/LatestOxygene/screens/AudioRecorder.tsx):

```
User taps Record button
  └─ Auth guard: if no token → show AuthGuardRecordingModal
       └─ Audio.requestPermissionsAsync() → request microphone permission
            └─ Audio.setAudioModeAsync(...) → configure for recording
                 └─ Audio.Recording.createAsync(RECORDING_OPTIONS_PRESET_HIGH_QUALITY)
                      └─ Recording runs with live duration timer
                           └─ User taps Stop
                                └─ recording.stopAndUnloadAsync()
                                     └─ recordingURI = recording.getURI()

User taps Upload
  └─ Read file from FileSystem
       └─ Build FormData with { uri, type, name }
            └─ POST /api/records/recording (multipart/form-data)
                 └─ Backend: validates MIME type + size ≤ 25MB
                      └─ Uploads to Cloudinary
                           └─ Persists metadata to MongoDB
                                └─ Returns RecordPublic → shown in MyRecords

User picks file from Documents
  └─ expo-document-picker → DocumentPicker.getDocumentAsync()
       └─ POST /api/records/upload (same flow as above)
```

### Article Sharing Flow

```
User taps Share button (ShareButton component)
  └─ useShareArticle.handleShare({ articleUrl, articleTitle, articleDescription })
       ├─ No token → show AuthGuardModal
       ├─ Token expired → dispatch LOGOUT + emit show_session_expired
       └─ Authenticated & valid token:
            └─ Normalize URL (strip tracking params)
                 └─ React Native Share.share() → native OS share sheet
                      └─ User picks platform (WhatsApp, copy link, etc.)
                           └─ Share.sharedAction → resolve platform string
                                └─ trackShare(url, title, platform) — FIRE AND FORGET
                                     └─ POST /api/shares/track (silent, never blocks UX)
```

---

## Local Setup & Running

### Prerequisites
- **Node.js** v18 or later
- **Expo CLI**: `npm install -g expo-cli`
- **Android Studio** or physical device with Expo Go / custom dev client
- A running backend server (see `e:/oxygene-fm-backend`)

### 1. Install Dependencies

```bash
npm install
```

> `postinstall` automatically runs `patch-package` to apply any library patches from the `patches/` directory.

### 2. Configure Environment

Create a `.env` file at the project root:

```ini
EXPO_PUBLIC_API_URL=http://<your-local-ip>:8000
EXPO_PUBLIC_WEATHER_API_KEY=your_weather_key
EXPO_PUBLIC_WEATHER_API_URL=https://api.weatherapi.com/v1/current.json
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-google-web-client-id.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your-google-android-client-id.apps.googleusercontent.com
```

> For Android emulator, use `http://10.0.2.2:8000` as the API URL. For a physical device on the same WiFi, use your machine's local IP (e.g. `http://192.168.1.100:8000`). For external access, use an ngrok tunnel.

### 3. Run the Development Server

```bash
# Start Expo dev server
npx expo start --dev-client --clear

# Or run directly on Android
npx expo run:android
```

### 4. Build with EAS

The project uses **Expo Application Services (EAS)** for building production APKs and AABs. The build configuration is in `eas.json`.

```bash
# Build Android APK for development
eas build --platform android --profile development

# Build Android AAB for production
eas build --platform android --profile production
```

### Notes
- The app is configured for **Android** with package `com.bejaouiaymen.Oxygene` and version code `54`.
- iOS configuration is present but `supportsTablet: true` is the only iOS-specific setting.
- The `@react-native-google-signin/google-signin` plugin requires the `google-services.json` file (for Android) and a matching Google OAuth Client ID.
- Push notifications via OneSignal require the `onesignal-expo-plugin` (already configured in `app.json`) and a production build (not Expo Go).
