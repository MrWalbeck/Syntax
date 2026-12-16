# SYNTAX: ALL-IN-ONE BUILD PROMPT

Copy everything below this line into Antigravity (or any AI coding tool).
Before you paste: unzip `syntax-final-package.zip` and put its `assets-provided/`
and `ui-reference/` folders in the project root. Open `ui-reference/index.html`
so the tool can see every screen.

---

## 0. ROLE AND RULES

You are a senior Android/React engineer and a senior UI/UX designer. Build a
COMPLETE, production-quality, fully offline Android app called **"Syntax"**
that teaches English syntax trees and sentence structure to university students.

Rules for how you work:
- Write real, working code for every file. No placeholders, no "TODO", no
  "add more here", no mock or fake screens. If something is large, write all of it.
- App size does not matter. Prefer more content, more polish and more features.
- Do not redesign the logo or change the brand colors. Use the provided files.
- Do not silently skip anything. If you cannot finish something, stop at a clean
  boundary and tell me exactly which step to continue from.
- Be honest in the final report about anything you could not test.

Take as much time as you need. Do not rush and do not skip anything.
Build everything in the "PROCESS" section in order, test each part before moving
on, and fix every error you find. Do not stop until the full app is complete,
builds into an APK, and matches every screen in `ui-reference/` in both themes.
This project is one complete task: do not split it into phases or ask me
whether to continue. Do the whole thing.

## 1. PRODUCT

- Name: Syntax. Tagline: "Learn. Analyze. Excel."
- Audience: BS/English students who need to understand phrase structure,
  syntax trees, clauses and sentence patterns, and revise for exams.
- 100% offline. No backend, no login, no ads, no analytics, no tracking.
- Language: ENGLISH ONLY. All text in the app (lessons, quizzes, buttons, About,
  Support, FAQ, notifications, widgets) is in English. Do not add Roman Urdu or
  Urdu text, and do not add a language-selection option.

## 2. TECH STACK

- React 18 + TypeScript (strict) + Vite, React Router (hash router),
  Zustand (state), Framer Motion (animation), Capacitor 6+ for Android.
- Icons: Lucide React only. One consistent set, 24px grid, 1.75 stroke.
  No emojis as icons. No mixed icon styles.
- Fonts bundled offline via @fontsource: "Inter" (UI) and "Newsreader" or
  "Source Serif 4" (headings). No Google Fonts links.
- POS tagging for the Tree Visualizer: bundle the offline npm package
  "compromise" plus my own rule-based phrase-structure builder.
- Capacitor plugins: splash-screen, status-bar, app, haptics, keyboard,
  filesystem, share, local-notifications, preferences.
- Must work in airplane mode. Request no INTERNET-dependent features.

## 3. BRAND AND DESIGN SYSTEM

Brand colors (define every color as a CSS variable, never hardcode in components):

| Token | Dark theme (default look) | Light theme |
|---|---|---|
| background | #1F1D1A | #FAF7F2 |
| surface | #2A2724 | #FFFFFF |
| surface-2 | #332F2B | #F3EEE6 |
| border | #3A3631 | #E8E1D6 |
| text | #FAF7F2 | #1F1D1A |
| text-muted | #A39D93 | #6B665E |
| accent (burnt orange) | #DB6A33 | #B9501D |
| success | #5FB38A | #2F8F62 |
| warning | #E0A93B | #B7791F |
| danger | #E5705A | #C0392B |

- Theme: Dark / Light / System. Default is Dark. Smooth switch, no flash.
- Feel: calm, premium, minimal, like Claude's app. Soft 1px borders instead of
  heavy shadows. Generous spacing (4px grid). Radius: cards 16-20px, buttons
  12px, chips and tags fully rounded.
- Typography: display, h1, h2, h3, body, caption. Serif headings, sans body,
  line height 1.6 for body.
- Reusable components: Button (primary/secondary/ghost), Card, Chip, Tabs,
  SegmentedControl, ProgressRing, ProgressBar, Toggle, BottomSheet, Modal,
  Toast, Skeleton, EmptyState, Badge, ListItem, SearchBar, Stepper, Avatar.
- Navigation: bottom tab bar, 5 tabs (Home, Learn, Practice, Progress,
  Profile). Active tab uses a filled icon plus label. 48px touch targets.
  Page transitions: fade/slide about 200ms.
- Android: edge-to-edge, status bar and navigation bar colors follow the theme,
  safe-area insets, display cutouts, keyboard resize without layout jumps.
  Hardware back button goes back one screen, closes sheets first, and on Home
  asks "Press back again to exit".
- Haptics on correct/wrong answers and key buttons (toggle in Settings).
- Accessibility: contrast 4.5:1 minimum, font size setting (S/M/L/XL),
  reduce-motion setting, aria labels, screen-reader friendly.
- Animations: subtle and meaningful only (press scale, ring fill, tree nodes
  animating in top-down, soft glow on completion).
- Portrait only. 60fps scrolling. No layout shift.

## 3B. UI REFERENCE (MUST MATCH)

The folder `ui-reference/` holds the finished design of the app: 30 screens in
dark theme and the same 30 in light theme (open `ui-reference/index.html`, the
individual screens are in `ui-reference/screens/`). Build the real app to match
it closely: layout, spacing, copy, icons, colors, tab bar and component styles.
Screens, in order:
1. Entry: Loading, Welcome 1, Welcome 2, Welcome 3, Setup (name, level, goal, theme)
2. Main: Home, Learn, Lesson (Concept / Examples / Practice tabs)
3. Tools: Tree Visualizer, Tree Builder, Sentence Analysis
4. Practice: Practice hub, Quiz question, Results, Flashcards
5. Library: Glossary, Notes and bookmarks, Empty state, Search
6. You: Progress, Achievements, Profile, Settings, Backup and restore
7. Help: Help and support, Report a problem, Privacy policy, About
8. System: Home screen widgets, Error screen
Rules:
- The reference screens are static mocks. Implement all real behavior
  (navigation, state, saving, theme switching, quizzes, parsing, etc.).
- Both themes must exist for every screen; follow the light/dark pair exactly.
- If a screen needs more content than shown (more lessons, more terms, more
  questions), extend it in the same style. Do not change the visual language.
- Any text in the mocks that mentions a name (such as "Rameez" in greetings) is
  sample data: use the name the user entered during setup.

## 4. ASSETS PROVIDED (use exactly, do not recreate)

In `assets-provided/`:
- Logo set: `logo-icon.svg`, `logo-mark.svg`, `logo-mark-cream.svg`,
  `android-foreground.svg`, `android-background.svg`, `android-monochrome.svg`,
  `playstore-icon-512.png`, `logo-icon-1024.png`.
- The About screen shows the developer's initials "SR"; no developer photo ships in the public build.

Use them as follows:
- Android launcher icon: adaptive icon from android-foreground + android-background,
  round icon, and Android 13 monochrome themed icon. Generate all mipmap sizes.
- Splash and in-app loading screen: `logo-mark.svg`.
- About screen and Settings footer: `logo-mark.svg`; the About developer card uses initials "SR".

## 5. LAUNCH EXPERIENCE (must feel like a professional app)

1. Native Android 12+ splash screen: logo on the app background color, no white
   flash (configure Capacitor SplashScreen and the Android theme properly).
2. In-app animated loading screen. FIRST launch only: the full version (about
   2.5 seconds). Every later launch: a short version of at most 1 second (logo
   fade-in and the progress bar only), and it must end as soon as the data is
   ready. The full version: the logo tree draws itself branch by branch, "Syntax" fades in, tagline "Learn. Analyze. Excel.",
   thin progress bar, rotating status text ("Preparing lessons...",
   "Loading practice sets...", "Almost ready..."). It must really load the
   data (lessons, settings, progress) during this time.
   Footer text: "Developed by Syed Rameez Haider Rizvi".
3. First launch only: 3-screen onboarding (what the app does, how you learn,
   set a daily goal), then a quick setup screen: "What should we call you?" (name, saved to Profile
   and used in the Home greeting), level (Beginner / Intermediate / Advanced),
   daily goal (5/10/20 min), theme (System / Light / Dark).
4. Later launches skip onboarding and go to Home after the loading screen.
5. Global error boundary: friendly "Something went wrong" screen with Restart
   and "Contact Support" buttons. Never a blank screen.

## 6. SCREENS AND FEATURES

### 6.1 Home
Greeting by time of day, streak, XP and level, daily goal ring, "Continue
learning" card, "Daily challenge" card, "Today's tip" (rotating, 100+ tips),
quick actions (Visualizer, Quick quiz, Flashcards, Glossary), recent activity,
weekly mini chart.

### 6.2 Learn (course path)
At least 12 lessons in 4 units, each with 6-10 short sections and a lesson map
(locked / unlocked / completed):
- Unit 1 Foundations: parts of speech, phrases vs clauses, subject and
  predicate, sentence types.
- Unit 2 Phrase structure: NP, VP, AdjP, AdvP, PP, determiners, modifiers,
  complements vs adjuncts.
- Unit 3 Trees: reading a tree, drawing a tree step by step, S -> NP VP rules,
  structural ambiguity, movement basics (questions).
- Unit 4 Clauses and patterns: independent/dependent clauses, relative, noun
  and adverbial clauses, compound/complex sentences, patterns SV, SVO, SVC,
  SVOO, SVOC, SVA.

Each lesson has tabs Concept, Examples, Practice (3-5 questions), Summary, plus
"Mark complete", bookmark, notes, previous/next, reading progress bar and a
text-size control.
All lesson trees are HAND-WRITTEN data (JSON), never auto-generated, and follow
ONE consistent documented convention (S, NP, VP, PP, AdjP, AdvP, Det, N, V, Aux,
P, Pron, Adj, Adv, Conj, simplified CP for relative clauses).

### 6.3 Tree Visualizer
Type a sentence, tap Parse, get an SVG tree. Pan, pinch-zoom, double-tap to fit,
tap a node to see its meaning, collapse/expand subtrees, switch between tree
view and labeled bracket notation `[S [NP ...] [VP ...]]`. Export as PNG and as
bracket text, share via the Android share sheet. History of parsed sentences,
favorites, "Try an example" list. Show a clear note that results for complex
sentences may be approximate. Handle empty input, very long input, punctuation
and unknown words gracefully.

### 6.4 Tree Builder (interactive)
For a given sentence, the user taps words, groups them into phrases and picks
labels from a palette to build the tree. "Check" compares with the correct tree,
highlights exactly which node is wrong, and gives a hint and explanation.
Levels from easy to hard.

### 6.5 Sentence Analysis
For a typed sentence show subject, predicate, verb, object/complement, sentence
type (declarative / interrogative / imperative / exclamatory), clause count,
pattern (SVO etc.) and the tree.

### 6.6 Practice
Modes: Quick Quiz (10 q), Topic Quiz, Timed Challenge, Exam Mode (mixed, no
hints, final report), Mistakes Review, Daily Challenge. Question types:
multiple choice (identify phrase type), true/false, label the missing node in a
tree, choose the correct tree for a sentence, fill in the label, match term to
definition, order words to form a phrase. At least 300 original questions, each
with difficulty, one correct answer and a clear explanation. Shuffle options,
avoid recently seen questions. Instant feedback, XP, results screen with score,
accuracy, time, weak topics and "Practice weak topics".

### 6.7 Flashcards
Spaced repetition (simple SM-2): Again / Hard / Good / Easy. Decks: Terms,
Labels, Rules, Examples, My bookmarks. User can add custom cards.

### 6.8 Glossary and cheat sheet
150+ terms with definition, example and related terms, A-Z index, live search.
A one-page cheat sheet of all labels and rules that can be shared as an image.

### 6.9 Notes and bookmarks
Notes per lesson and free notes, with search, edit and delete.

### 6.10 Progress
Overall %, lessons done, questions answered, accuracy, study time, current and
best streak, XP and level, topic-wise bars, weekly and monthly charts, calendar
heatmap. At least 25 achievements/badges, each with an icon and unlock rule.

### 6.11 Search
Global search across lessons, glossary, notes and tips.

### 6.12 Profile and Settings
Name and avatar (built-in icons), theme, font size, daily goal, reminder time (local notification, handle the permission properly),
haptics, sound effects, reduce motion. Backup (export all data to a JSON file
and share it), Restore (import with validation and confirmation), Reset
progress (with confirmation), Clear notes. Footer line:
"Syntax v1.0.0 · Syed Rameez Haider Rizvi".

### 6.13 Support and Help
- FAQ: at least 15 questions, expandable, searchable.
- "Report a problem" and "Suggest a feature" link to public GitHub Issues.
  The app does not send report text or device details; the learner can add details on GitHub.
- "Contact Support", "Rate this app", "Share this app", "How to use the app"
  tutorial, "What's new".
- Privacy Policy and Terms screens: simple offline text stating that the app
  stores data only on the device and collects nothing.

### 6.14 About (important, make it beautiful)
Layout, top to bottom:
1. Hero: `logo-mark.svg` on a soft accent glow, app name "Syntax", tagline,
   version and build number.
2. "About the app" card with this text (keep it in `src/content/about.ts` so it
   is easy to edit):
   > Syntax is a free, offline app that helps students learn English syntax
   > trees, phrase structure and sentence analysis through short lessons,
   > interactive trees and practice quizzes. No account, no ads and no
   > internet needed. Your progress stays safely on your phone.
3. Key highlights row (icons): Offline, Private, Free, Dark and Light.
4. "Developer" card: circular initials badge "SR" (112dp, 3dp accent ring,
   subtle glow). The public build ships no photo. Under it:
   - Name: **Syed Rameez Haider Rizvi**
   - Role: Developer & Designer
   - Text: "I built Syntax to make syntax and sentence structure easier for
     students to learn and revise."
   - Buttons: "Send feedback" (GitHub Issues), "Share app".
5. "What's inside" stats (lessons, questions, glossary terms, flashcards,
   counted from the real content data, not hardcoded).
6. Links: Rate the app, Privacy Policy, Terms, Open-source licenses (list every
   library used with its license), What's new.
7. Footer, two centered lines: "© 2026 Syntax. All rights reserved." and
   "Designed & developed by Syed Rameez Haider Rizvi".

## 7. DEVELOPER CREDIT, PLACEMENT

Developer: **Syed Rameez Haider Rizvi**. Support: **GitHub Issues** (github.com/MrWalbeck/Syntax/issues).
Use the name in: loading screen footer, About screen, Settings footer, support
email signature, Privacy and Terms screens, backup file metadata
(appName, version, exportedAt), README.md, CHANGELOG.md, LICENSE
(copyright 2026), package.json `author`, and `store/listing.md` (title, short
and full description, developer name, contact email, privacy summary for the
Play Store).

## 8. DATA, STORAGE AND AUTO-SAVE

- Save after EVERY user action (debounced 200 ms) and also when the app goes to
  the background or closes (Capacitor App `pause`/`appStateChange`).
- Use Capacitor Preferences (fallback localStorage), with try/catch and safe
  defaults. Versioned schema plus migrations so updates never wipe data.
- Validate data on load. If corrupted, recover to defaults and tell the user.
  Never crash.
- Keep a rolling automatic local backup (last 3 snapshots) and offer "Restore
  from automatic backup" in Settings. Show a small "Saved" indicator with the
  last saved time.
- Content (lessons, questions, glossary, tips) lives in typed files under
  `src/content`, separate from UI code.
- Write `npm run validate:content` that checks: every question has exactly one
  correct answer, every tree is well formed, every lesson id is unique. Run it
  and fix every problem.

## 9. ANDROID HOME-SCREEN WIDGETS (native Kotlin)

Build real Android App Widgets (AppWidgetProvider) inside the Capacitor
`android/` project:
1. "Streak and Daily Goal" (2x2): streak days and goal ring, tap opens the app.
2. "Daily Tip" (4x2): today's tip and a "Practice now" button that deep-links to
   Practice.
3. "Progress" (4x2): overall %, XP/level, questions answered.

Requirements: a small custom Capacitor plugin "WidgetBridge" with
`updateWidgets(data)` that writes SharedPreferences and refreshes widgets
whenever progress changes. Widgets use the brand colors and follow system
light/dark, have rounded corners, correct sizing, a preview image and
description for the widget picker, and show safe defaults when there is no data.
Register receivers in AndroidManifest, add `res/xml` widget info, and add deep
links. Provide steps to add each widget on the phone.
Do the widgets as the LAST step, after the rest of the app builds successfully.
If widgets cannot be built reliably, say so clearly and leave the app working.

## 10. CONTENT REQUIREMENTS

- 12+ lessons, 300+ original questions, 150+ glossary terms, 100+ tips, 100+
  example sentences with hand-written trees, 25+ achievements, 15+ FAQ items.
- All content must be accurate, consistent with ONE tree convention, and
  written in clear student-friendly English.

## 11. QUALITY RULES

- TypeScript strict, ESLint clean, no console errors or warnings.
- Lazy-load heavy screens (code splitting), memoize the tree renderer.
- Vitest unit tests for: parser utilities, scoring and XP, streak logic, spaced
  repetition, backup/restore, data migration.
- Test the parser on at least 50 sample sentences and fix obvious errors.
- Handle edge cases: no data, first run, huge notes, rapid taps, low-end phones
  (Android 7+, 2 GB RAM).
- Check layouts at 360x640, 393x852 and 412x915 logical sizes, in both themes.
- Review every screen for consistent spacing, alignment, icon style and
  contrast before finishing.

## 12. ANDROID BUILD AND DELIVERY

- App id `com.rameez.syntax`, name "Syntax", versionName 1.0.0, versionCode 1,
  minSdk 24, target the newest SDK supported by the installed Capacitor.
- Portrait only. No unnecessary permissions (notifications only for reminders).
- Provide exact commands: `npm install`, `npm run build`, `npx cap add android`,
  `npx cap sync`, then a DEBUG APK from Android Studio and from the command line
  (`./gradlew assembleDebug`) with the APK output path.
- Provide steps to create a keystore and build a signed RELEASE APK/AAB.
- Create `.github/workflows/build-apk.yml` (Node 22, JDK 21, Android SDK) that
  builds the debug APK on every push and uploads it as an artifact.
- Include `.gitignore`, a beginner-friendly `README.md` with troubleshooting for
  the 10 most common build errors, a `CHANGELOG.md` and a `LICENSE`.

## 13. PROCESS (follow this order and show progress)

1. Short plan: folder structure, data models, design tokens.
2. Design system and launch experience first.
3. Content (lessons, questions, glossary) before the screens that use it.
4. Screens one by one, then navigation and storage.
5. About screen and developer credit everywhere listed above.
6. Run lint, type-check, tests and content validation. Fix every error.
7. Run the production build and `npx cap sync`. Fix every error.
8. Widgets (last).
9. Final report: what was built, what to test on a phone, known limitations,
   and anything not tested.
