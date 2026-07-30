# FaithFlourish — Daily Guided Growth App

FaithFlourish is a modern, glassmorphic daily spiritual growth application built with standard HTML, CSS, JavaScript, Firebase Auth & Firestore, and a native Android WebView wrapper.

Repository: [https://github.com/digitalflossie/faithflourish-app](https://github.com/digitalflossie/faithflourish-app)  
App Name: **FaithFlourish**  
Package Name: `com.faithflourish.app`

---

## 🌟 Key Features

### 1. Stitch Glassmorphism UI & Navigation
- **Apple-Style Glassmorphism**: Soft grey-to-pink gradient mesh background, frosted glass cards (`backdrop-filter: blur`), subtle borders, and smooth micro-animations.
- **Top Bar**: Profile avatar button on the **top-left** for viewing account details and signing out.
- **3 Bottom Tabs**:
  - **Home**: Daily verse of the day, scripture word, daily action step tracker ("I took my step today ✓"), private journal reflection, and streak counter.
  - **Videos** (Center Prominent TikTok-style button): Curated spiritual video feed with low-bandwidth optimization (thumbnail preview + tap-to-play) and **forced in-app video playback** (no external YouTube app redirection).
  - **Community**: Faith wall for sharing prayer requests, testimonies, and amens.

### 2. Onboarding & Authentication
- **Returning Users**: Simple email sign-in.
- **New Users (3-Step Wizard)**:
  1. **Step 1: Identity** — Full Name (required), Email (required), Phone (optional).
  2. **Step 2: Growth Focus** — Multi-select grid (Fear & Anxiety, Health & Healing, Finances, Consistency & Discipline, Confessions, Purpose & Direction, Relationships, Scripture Mastery).
  3. **Step 3: Language & Faith Level** — Preferred language + Faith level (Recently Born Again / ~3 Years / 5 Years+).

### 3. Firebase Backend Integration (Spark Plan)
- **Firebase Project ID**: `faithflourish-2df73`
- **Firebase Auth**: User account management with Email/Password & persistent login state.
- **Cloud Firestore**:
  - `users/{uid}`: Profile details, faith level, language, growth focus list, streak count, and onboarding status.
  - `users/{uid}/reflections`: Daily personal journal entries.
  - `community`: Public faith wall posts & prayer requests.
- **Offline Resiliency**: Automatic LocalStorage fallback so the app continues working seamlessly offline.

### 4. Native Android WebView APK
- Bundles web assets locally inside `android/app/src/main/assets/www/`.
- Loads from `file:///android_asset/www/index.html`.
- Enables JavaScript, DOM Storage, LocalStorage, and hardware acceleration.
- Release APK output: **`FaithFlourish.apk`** located at the repository root.

---

## 📁 Directory Structure

```
FaithFlourish/
├── android/                        # Native Android WebView wrapper
│   ├── app/
│   │   ├── build.gradle
│   │   └── src/main/
│   │       ├── AndroidManifest.xml
│   │       ├── assets/www/         # Bundled web app (index.html, styles.css, app.js)
│   │       └── java/com/faithflourish/app/MainActivity.java
│   ├── build.gradle
│   ├── settings.gradle
│   └── gradle.properties
├── index.html                      # Web App HTML entry point
├── styles.css                      # Glassmorphism design system & styles
├── app.js                          # Core JS logic & Firebase integration
├── FaithFlourish.apk               # Built Android Release APK
├── README.md                       # Documentation
└── vercel.json                     # Web hosting configuration
```

---

## 🛠️ Building & Running

### Web Version
Simply open `index.html` in any web browser or serve via any static file server.

### Android Release APK Build
1. Navigate to the `android/` folder.
2. Ensure web files are copied to `android/app/src/main/assets/www/`.
3. Run:
   ```bash
   ./gradlew assembleRelease
   ```
4. Copy `app/build/outputs/apk/release/app-release-unsigned.apk` (or debug APK) to `FaithFlourish.apk` at the project root.

---

## 📄 License
© 2026 FaithFlourish. All Rights Reserved.
