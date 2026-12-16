# Update without losing your work

## Routine updates

Export a backup from **Profile → Backup and restore → Export backup file**. In the Android share sheet, choose a trusted place outside the app where you can find the file again. Confirm that a nonempty `.json` is present. Choose **Restore from file**, select that copy, check the preview counts, then **Cancel**. An automatic snapshot inside Syntax or a file left in the app's cache is not an independent backup. The JSON can include your name, notes and study history, so keep it private.

Download the signed APK from the intended GitHub release. Tap **Update** rather than uninstalling. A normal in-place update uses the same Android application ID, the same signing certificate and a higher build number. It leaves Android's app data in place. It cannot fix an incompatible app data change, so test that the signed version reads the previous release's saved data before releasing it. The app does not access GitHub in the background. Android installation still has its normal confirmation and security checks.

## Moving from an earlier debug build

The original Syntax 1.0.0 APK was a debug build. The private test series uses a different application ID (`com.rameez.syntax.qa`) and can remain installed alongside the class release; back up from the old test app and restore into the new class app. Check the version in Profile → About to tell them apart. A separately signed release is not an in-place update for it. The same issue can affect debug APKs built on different machines. If the installer says the update is incompatible, do **not** uninstall, clear data or start over just to make the installer work.

1. Leave the original installed. Save and verify a backup using the steps above.
2. Where possible, test that file on a second device with the actual replacement release installed. **Restore backup** replaces current Syntax data; use a clean test installation. Confirm the notes, marked lessons, progress, quiz history, bookmarks, favorites, custom cards and settings you expect. Keep the independently saved file.
3. Only when that backup and replacement have both been checked, choose whether to uninstall the debug build, install the release, complete setup if shown, and import the verified file from **Profile → Backup and restore → Restore from file**.
4. After restore, reopen Syntax and recheck your data. If you set reminders, confirm Android notification permission and the next reminder; add your home-screen widgets again if you had to reinstall. Android permissions, launcher placements and device alarm state are outside the JSON export.

If you cannot make or verify an export in the old installation, stop. Do not assume a new APK will find the old data automatically. An older, unrelated APK that did not export the Syntax schema needs its own supported migration.

Reference: [Android app update checks](https://developer.android.com/google/play/app-updates).
