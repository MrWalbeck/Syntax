<p align="center"><img src="public/logo-mark.svg" width="96" alt="Syntax logo"></p>

# Syntax

## 📚 About Syntax

Syntax is an offline app for learning English syntax on Android and Windows (x64).

- Explore sentence structure with interactive syntax trees.
- Work through step-by-step lessons and practice quizzes.
- Watch selected lessons with English or Urdu audio and English captions.

No account, ads, or analytics inside the app.

- **Learn:** 18 short lessons, eight optional videos, 119 worked trees, and a 209-term glossary.
- **Practice:** 311 questions in seven formats, exam mode, and spaced flashcard review.
- **Analyze:** Build your own bracket tree or ask for a rule-based first pass on an English sentence. Complex or ambiguous sentences can have other valid analyses.
- **Blank Tree:** Type your own heading and get seven empty circles to label yourself. Add or remove branches, and Syntax never fills in the answers for you.
- **Quick start:** Watch the offline walkthrough in Profile → Help and support → How to use Syntax. Use the in-app Fullscreen control for a larger view.
- **Keep your work:** Save notes, bookmarks, and progress. Export a backup you can restore later.

**Download the latest release (free):** [Windows (x64) Setup](https://github.com/MrWalbeck/Syntax/releases/download/v1.5.6/Syntax-1.5.6-Windows-x64-Setup.exe) · [Android APK](https://github.com/MrWalbeck/Syntax/releases/download/v1.5.6/Syntax-1.5.6-Android.apk)

## Screenshots

**On Windows** — the desktop app in dark mode.

| Home | Tree Visualizer |
| --- | --- |
| <img src="docs/screenshots/readme-windows-home-dark.png" width="420" alt="Syntax Home on Windows in dark mode with fictional study progress"> | <img src="docs/screenshots/readme-windows-tree-dark.png" width="420" alt="Tree Visualizer on Windows in dark mode with a parsed sentence tree"> |
| **Practice** | **Learn** |
| <img src="docs/screenshots/readme-windows-practice-dark.png" width="420" alt="Quick quiz question on Windows in dark mode"> | <img src="docs/screenshots/readme-windows-learn-dark.png" width="420" alt="Lesson list on Windows in dark mode"> |
| **Blank Tree** | **App updates** |
| <img src="docs/screenshots/readme-windows-blank-tree-dark.png" width="420" alt="Blank Tree on Windows: a heading and seven empty circles the student labels"> | <img src="docs/screenshots/readme-windows-updates-dark.png" width="420" alt="About screen on Windows with the App updates card and its Check for updates button"> |

**On Android** (dark mode)

| Home | Tree Visualizer |
| --- | --- |
| <img src="docs/screenshots/readme-android-home-dark.png" width="240" alt="Syntax Home in dark mode with a fictional learner's daily goal and streak"> | <img src="docs/screenshots/readme-android-tree-dark.png" width="240" alt="Tree Visualizer in dark mode showing a parsed sentence tree"> |
| **Practice** | **Learn** |
| <img src="docs/screenshots/readme-android-practice-dark.png" width="240" alt="Practice modes in dark mode, including quizzes and flashcards"> | <img src="docs/screenshots/readme-android-learn-dark.png" width="240" alt="Learn in dark mode showing the Foundations lessons and fictional progress"> |
| **Blank Tree** | **Main menu** |
| <img src="docs/screenshots/readme-android-blank-tree-dark.png" width="240" alt="Blank Tree on Android: a heading and seven empty circles the student labels"> | <img src="docs/screenshots/readme-android-menu-dark.png" width="240" alt="Main menu drawer on Android with search and the five main screens"> |

The Android images show the web interface bundled in the v1.5.6 APK, captured at phone size without system bars.

All screenshots use fictional study data.

## 📲 Install on Android (class)

1. Open **Releases** on this page and tap the latest release's `.apk` under **Assets** to download it. (The source ZIP is for reading the code, not for installing.)
2. Tap the downloaded file and choose **Install**. If Android asks, allow installs from your browser or Files app just this once. Android 7.0 or newer is required.
3. Open **Syntax** and start. The app works fully offline after install.

## Update an existing Android install

1. In the installed app, open **Profile → Backup and restore → Export backup file** and keep the `.json` somewhere outside Syntax.
2. Download the newer `.apk` from the same release channel and tap **Update**. In the app, **Profile → About Syntax → App updates → Check for updates** shows the newest release and opens its download. Updates require the same app ID and signing key. If you are moving from an older test or unrecognized build, see the migration guide before installing.
3. If Android refuses the update, **stop instead of uninstalling**; uninstalling erases local data. Restore help is in [the backup and update guide](docs/UPDATING.md).

GitHub and the APK download need an internet connection. The installed app stays offline: it contacts GitHub only when you tap **Check for updates** on the About screen, and it sends nothing about you.

## 💻 Install on Windows (x64)

1. Download [`Syntax-1.5.6-Windows-x64-Setup.exe`](https://github.com/MrWalbeck/Syntax/releases/download/v1.5.3/Syntax-1.5.3-Windows-x64-Setup.exe) from the [Syntax 1.5.6 release](https://github.com/MrWalbeck/Syntax/releases/tag/v1.5.6).
2. Open Setup and choose **Next**, **Install**, then **Finish**. Choose the current-user option if you only want to install Syntax for yourself.
3. Leave **Run Syntax** checked to open the app after setup. You can also open it from the Start menu or desktop shortcut. The app works offline once installed.

The installer is unsigned, so Windows may show an **Unknown Publisher** or **Microsoft Defender SmartScreen** warning. Only download it from this repository's Releases page. This build is for x64 PCs; it is not a native ARM64 or 32-bit build.

**Desktop controls:** At wider window sizes, the sidebar stays visible and the Workspace layout puts study cards side by side. Choose **Settings → Desktop layout → Focus** for a narrower reading column. Syntax remembers your layout on that PC. Press **Ctrl+1** through **Ctrl+5** to open Home, Learn, Practice, Progress or Profile, **Ctrl+K** to search, and **Ctrl+,** to open Settings.

To move study progress from Android, first export a `.json` file via **Profile → Backup and restore → Export backup file**. Move that file to your PC, then open **Profile → Backup and restore → Restore from file** in Windows Syntax. Restoring a backup replaces existing study data on that installation. Android widgets, haptics, and scheduled Android reminders are not part of the Windows app.

## Build and check the Android source

Use Node.js 22.12 or newer in the Node 22 line, JDK 21, and Android SDK Platform/Build Tools 34. Set `JAVA_HOME` and `ANDROID_HOME`, and accept the Android SDK licenses.

```sh
npm ci
npm run lint
npm run test -- --maxWorkers=1
npm run validate:content
npm run build
npx cap sync android
cd android
./gradlew :app:assembleDebug  # Windows: gradlew.bat :app:assembleDebug
```

The developer-only APK is under `android/app/build/outputs/apk/debug/` from the project root. **A locally built or CI debug APK is not an update for a distributed release.** It can be signed with a different key. Use `npm run dev` to open the desktop browser preview. Use the supplied `android/` directory in Android Studio to preserve the native widgets and behavior.

- [`src/content`](src/content): course, worked trees, practice and glossary
- [`src/lib`](src/lib): local parser and tree tools
- [`android`](android): Android shell, manifest, launchers, widgets and native bridge
- [Changelog](CHANGELOG.md) · [Release checklist](docs/RELEASING.md) · [Backup and update guide](docs/UPDATING.md) · [Android test checklist](docs/QA-ON-ANDROID.md)

## Build Windows Setup from source

On a Windows x64 build machine, use Node.js 22.12 or newer in the Node 22 line. From the repository root:

```sh
npm ci
npm run build -- --base ./
npm --prefix desktop/windows ci
npm --prefix desktop/windows run prepareAssets
npm --prefix desktop/windows run dist
```

The installer is written to `desktop/windows/out/`. The Windows workflow checks the actual installer wizard, app launch, offline media, backup transfer, data persistence, and uninstall. The Android release uses its own build and signing path.

## License

See [LICENSE](LICENSE) for the project's terms and [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt) for dependency notices. Visibility on GitHub does not make the project open source or change its license.
