# Changelog

## 1.5.12

- The bottom bar is one control with a single highlight: a soft neutral pill, evenly inset inside the bar, around the selected icon and label. It glides between tabs, swells a little under your thumb, and the accent colour travels with it. The old orange bubble and the icon-only collapse are gone, and the bar keeps the same height everywhere.
- The side menu fits the screen: the list scrolls inside it and Settings stays at the foot instead of being pushed below the edge.
- No more ghosted, double-drawn text while the menu is dragged, and no stray scrollbar lines across the bottom of the screen: the page is its own layer, the bar and highlight are flat colours with no blur, and the dimming is painted once when the menu opens.
- The tick on the bottom bar is gone; the bar no longer vibrates as your thumb slides across it.
- Version 1.5.12 (build 19). No saved-data changes; lessons, progress, notes, settings and your streak carry over.

## 1.5.11

- Home's quick actions are the card of six tiles again: 1.5.10 shipped them as plain links because a stylesheet edit dropped their styling.
- The press feedback and the screen fade are back for the same reason, and the update notice's two actions line up on one line again.
- Ghost buttons ("Practice now", "Add a custom card") now meet the 4.5:1 contrast line in the dark theme.
- The A-to-Z glossary letters, the Week/Month switch and the settings switches are easier to hit: every one is at least 44px in both directions.
- Version 1.5.11 (build 18). No saved-data changes; lessons, progress, notes, settings and your streak carry over.

## 1.5.10

- Your streak no longer breaks after a day you actually studied. A study screen records its day the moment it opens and saves your time every 20 seconds and whenever the app goes to the background, so closing the app from inside a lesson no longer loses the day. Minutes are counted on the day you spend them, even across midnight.
- Study now counts in more places: notes you write, a glossary entry you read, the cheat sheet, Blank Tree, Tree Builder, flashcards, tests and quizzes. Browsing a list still counts nothing.
- Home updates itself at midnight: the streak chip, the goal ring and the daily challenge no longer keep yesterday's numbers until you restart.
- Quick actions are one card of six equal tiles - Visualizer, Blank Tree, Quiz, Test, Flashcards, Glossary - and you can arrange them yourself: add, remove and reorder, up to six. Your choice is kept in your saved data and survives updates.
- A long name on Home stays on one line at any text size: the name is measured against the room it has and steps down instead of wrapping.
- The side menu now follows your finger as you drag it, the way the ChatGPT and Claude apps do: the page slides right as a rounded card, holds where you leave it, and settles open or closed when you let go.
- The bottom bar is a single control: slide a thumb along it and the highlight travels with you, growing a little while held, then opens the tab you release on. A light tick per tab on Android, if haptics are on.
- Everything responds to a press: buttons, tiles, tabs, rows and chips answer in 150ms, and screens fade in instead of snapping.
- Windows keeps the quiet version: hover and press feedback, no page motion.
- Version 1.5.10 (build 17). No saved-data changes; lessons, progress, notes, settings and your streak carry over.

## 1.5.9

- Screen readers and keyboards get the app properly: the closed side menu can no longer be tabbed into, its items are hidden from assistive tech while it is shut, focus moves to the new screen when you change section, and every tab keeps its spoken name while the bar is shrunk to icons.
- Locked lessons and achievements no longer fade the whole row: they use muted colours that still clear the 4.5:1 contrast line, in both themes.
- Pinch to zoom works again on Android and Windows.
- The welcome tour and the setup form are proper page landmarks, and the step counter is announced.
- The loading screen holds for a shorter moment before the app appears.
- Version 1.5.9 (build 16). No saved-data changes; lessons, progress, notes and settings carry over.

## 1.5.8

- Phones get a floating tab bar: Home, Learn, Practice, Progress and Profile one tap away, with the current section marked in the accent colour. It shrinks to icons while you scroll and gives the space back. The side menu is still there, from the top-left button or a swipe in from the left edge.
- New Test mode: pick topics, sit 20, 30 or 40 questions under a timer, flag questions, jump around, then see your score, a bar per topic and every missed question explained.
- New Custom quiz: choose topics, difficulty and how many questions.
- 27 more achievements, 54 in total; the original 27 are unchanged.
- A long name on Home no longer runs into the streak chip, and the name wears the theme accent.
- Clearer text: accent links, active chips and muted labels now clear the 4.5:1 contrast line in both themes, and every tap target is at least 44px.
- Windows: narrower sidebar with no dead space, and collapsing it keeps the button on the left edge.
- Version 1.5.8 (build 15). No saved-data changes; lessons, progress, notes and settings carry over.

## 1.5.7

- Home greeting: a long name no longer runs into the streak chip. The name steps its font size down until it fits, short names keep the full size, and the name now wears the theme accent colour.
- The main menu also opens with a sideways swipe in from the left edge, not only from the top-left button. A vertical drag or a horizontal scroller still scrolls as before.
- Achievements: 27 new ones, 54 in total. The original 27 are unchanged; the new set covers unit completion, longer streaks, study days, question volume, answer runs, a strong study day, five-question speed, levels 10 and 20, five and ten hours, 30 trees, your own blank tree, 25 and 50 analysed sentences, 100 reviewed cards, ten notes, ten bookmarks and 30 daily challenges.
- Version 1.5.7 (build 14). No saved-data changes; lessons, progress, notes and settings carry over.

## 1.5.6

- Calmer, flatter controls across the app: buttons no longer jump or shrink when pressed, and a disabled button now reads as plainly disabled instead of a faded colour.
- One consistent button and segmented-control style on Android and Windows, with a light hover tint on desktop.
- Cleaner Windows sidebar: the filler footer line and the edition subtitle are gone, and the brand sits on its own.
- Tidier screens: the update note no longer wears a full accent border, and long segment labels such as Week and Month stay on one line instead of breaking in half.
- Version and build number now match the app: 1.5.6 (build 10). The previous package shipped with the 1.5.3 label inside it.
- No feature, content or saved-data changes. Lessons, progress, notes and settings carry over on an in-place update.

## 1.5.5

- Blank Tree: type a heading and get an empty starter tree to label yourself, from Home quick actions or Practice, Sentence tools, Tree Builder.
- In-app update check on Android.
- Windows x64 Setup, with a wide workspace, focus layout and keyboard navigation.
- No saved-data changes.

## 1.5.3 (candidate)

- Restored the developer photo on the About screen. No feature or data changes.

## 1.5.2 (candidate)

- Fixed the clipped Syntax logo on the Android opening screen: the artwork now fits inside Android's circular splash mask, so all five dots show in full. No feature or data changes.

## 1.5.1 (candidate)

- Prepared for public distribution on GitHub: support and feedback open GitHub Issues instead of an email address, and the developer photo is replaced by initials. No feature or data changes.

## 1.5.0 (candidate)

- Added a playback speed control (0.75× to 1.5×) to the lesson and walkthrough videos. The choice is remembered on this device.
- After an in-place update, Home shows a one-time note confirming that lessons, progress, notes and settings carried over.
- Includes the 1.4.0 fixes: the first Android Back action closes fullscreen video in the same lesson, and all clips are re-rendered at 960×1200 with leveled English and Urdu audio.

## 1.4.0 (candidate)

- The first Android Back action while a video is fullscreen closes the player and keeps the lesson open. The next Back action follows normal navigation.
- Re-rendered the app walkthrough and lesson videos at 960×1200 with sharper text and tree labels.
- Added short focus cues to all eight course videos and four narrated worked examples. English and Urdu audio were leveled and checked; all captions and transcripts remain English.

## 1.3.0 (candidate)

- Added eight optional offline lesson clips, with English or Urdu narration, English transcripts, and animated course trees. Lesson reading and practice stay available without watching.
- Removed the extra heading and description from the tutorial. The video sits directly below How to use Syntax, with the transcript available.
- The Android test build and its About screen display Syntax. Its separate package and private data stay isolated.

## 1.2.0 (candidate)

- Added a 35-second in-app English quick-start video built from actual Syntax screens. It is bundled for offline viewing with captions on screen and a separate transcript.
- Syntax QA keeps its separate app ID; the learner data schema is unchanged.

## 1.1.0 (candidate)

- Better offline estimates for relative clauses, embedded questions, omitted clause markers and multiword wh questions.
- Backup restore now confirms success after saving. If local data cannot be read, ordinary app changes leave that stored data untouched.
- Added tests for restoring 1.0.0 data and checking the signer and version of release APKs.
- Added a clearly labeled, separate-package QA build for testing without replacing the existing Syntax installation.
- Updated routing and build/test dependencies; the installed app still works offline.
- The original debug APK needs a verified backup migration when moving to a different signing key. See the [update guide](docs/UPDATING.md).

## 1.0.0

- First Syntax Android build from the final design package.
- Four study units, authored example trees, practice modes, flashcard reviews and glossary.
- Offline analysis, a tree builder, local progress, notes, reminders and backup/restore.
- Dark, light and system themes, text size and reduced motion controls.
- Three Android home-screen widgets.

Developed by Syed Rameez Haider Rizvi.
