# Changelog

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
