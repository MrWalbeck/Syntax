# Syntax 1.4.0: Android test checklist

This private test APK calls itself **Syntax** in the launcher and in About. It uses a separate Android package from the original Syntax 1.0.0 APK. If both are installed, distinguish them by version in **Profile → About**. The new one is **1.4.0 · Build 5** and has the fullscreen video fix. Do not uninstall either app to run this test.

- **If an earlier test build is installed:** In that app, export a JSON from **Profile → Backup and restore → Export backup file**. Save it somewhere outside the app. Open the new APK and tap **Update** if Android offers it. If an expected update is rejected, stop rather than uninstalling. Check your progress after reopening.
- **If the test build is not installed:** Install the APK as a separate app. It starts blank. If you saved a JSON backup from the original app or the earlier test build, import it through **Profile → Backup and restore → Restore from file**. Review the counts, restore, then reopen the app and check notes, completed lessons, quiz results, and flashcards. A new installation cannot retrieve removed app data without a backup.

## Phone checks

1. With airplane mode on, open **Profile → Help and support → How to use Syntax**. Play and pause the video directly below the screen title. Open its transcript.
2. Open **Learn → Phrases and Clauses → Watch lesson video**. If the lesson is locked, complete Parts of Speech first. Play the clip using English audio, then switch to Urdu and press play again. Confirm the video position stays put when switching, and the on-screen wording and transcript stay English. Tap **Fullscreen** and use your Android Back gesture once. The video should return to the same lesson and the same position. A second Back should follow normal navigation. Reopen the lesson and check that **Practice** works without watching anything. Other clips appear in selected lessons in each unit.
3. Press Android Back on a detail page and at Home. Try a reminder with notifications allowed. If you test the Daily Tip widget with both app versions installed, tap **Practice now**, then check About shows 1.4.0. The two installations show the same app name in the widget picker.

If something fails, report the phone model, Android version and which step stopped. Do not send your backup or personal notes. This checks the test APK, not a production release signed for in-place updates of the original app.

To build the same test variant from source after the Vite build and Capacitor sync:

```sh
cd android
./gradlew :app:assembleDebug -PsyntaxQa=true
```

From the project root, verify the resulting APK:

```sh
python3 scripts/verify-apk.py android/app/build/outputs/apk/debug/app-debug.apk dist --qa
```
