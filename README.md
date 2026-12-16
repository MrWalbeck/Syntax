<p align="center"><img src="public/logo-mark.svg" width="96" alt="Syntax logo"></p>

# Syntax

## 📚 About Syntax

Syntax is an offline Android app for learning English syntax.

- Explore sentence structure with interactive syntax trees.
- Work through step-by-step lessons and practice quizzes.
- Watch selected lessons with English or Urdu audio and English captions.

No account, ads, or analytics inside the app.

- **Learn:** 18 short lessons, eight optional videos, 119 worked trees, and a 209-term glossary.
- **Practice:** 311 questions in seven formats, exam mode, and spaced flashcard review.
- **Analyze:** Build your own bracket tree or ask for a rule-based first pass on an English sentence. Complex or ambiguous sentences can have other valid analyses.
- **Quick start:** Watch the offline walkthrough in Profile → Help and support → How to use Syntax. Use the in-app Fullscreen control for a larger view.
- **Keep your work:** Save notes, bookmarks, and progress. Export a backup you can restore later.

## Screenshots

<p>
  <img src="docs/screenshots/readme-home-light.png" width="225" alt="Syntax Home screen with fictional study progress">
  <img src="docs/screenshots/readme-tree-light.png" width="225" alt="Tree Visualizer in Light mode">
  <img src="docs/screenshots/readme-practice-dark.png" width="225" alt="Practice modes in Dark mode">
</p>

Browser previews with fictional study data. Android system bars and launcher widgets are not shown.

## 📲 Install on Android (class)

1. Open **Releases** on this page and tap the latest release's `.apk` under **Assets** to download it. (The source ZIP is for reading the code, not for installing.)
2. Tap the downloaded file and choose **Install**. If Android asks, allow installs from your browser or Files app just this once. Android 7.0 or newer is required.
3. Open **Syntax** and start. The app works fully offline after install.

## Update an existing install

1. In the installed app, open **Profile → Backup and restore → Export backup file** and keep the `.json` somewhere outside Syntax.
2. Download the newer `.apk` from the same release channel and tap **Update**. Updates require the same app ID and signing key. If you are moving from an older test or unrecognized build, see the migration guide before installing.
3. If Android refuses the update, **stop instead of uninstalling**; uninstalling erases local data. Restore help is in [the backup and update guide](docs/UPDATING.md).

GitHub and the APK download need an internet connection. The installed app stays offline and does not check for updates in the background.

## Build and check the source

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

## License

See [LICENSE](LICENSE) for the project's terms and [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt) for dependency notices. Visibility on GitHub does not make the project open source or change its license.
