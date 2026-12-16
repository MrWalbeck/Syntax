# Release checklist

## Version and build

Keep application ID `com.rameez.syntax`, storage schema and keys stable. For each candidate, increase Android `versionCode`, update `versionName`, npm metadata and `src/content/about.ts`, and add dated notes to `CHANGELOG.md`. Tag the checked commit `v<versionName>`; compile the matching tag's exact source. Commit a migration test and an explicit backup plan whenever the data format or saved content IDs change. Do not reuse a version code on the same release channel.

GitHub Actions is for checks, not signing or distribution. Use `npm ci`, lint, tests, content validation, production build, `npx cap sync android`, and Android `:app:assembleRelease`. For the release APK, use Android Studio's **Generate Signed App Bundle or APK → APK**, or align the unsigned APK and sign it with Android SDK `apksigner`. The owner must use the same owner-controlled, backed-up release key every time. The build server does not need it. Never commit signing material, passwords, tokens, local properties or personal backups. A fresh CI or developer debug key is not an update key.

## Verify before distributing

1. Verify the candidate Android application ID, version code, app assets, permissions, and signer certificate using `scripts/verify-apk.py`. Pin the public SHA-256 of the owner-controlled release certificate after the baseline's approval. Compare against the previous distributed release APK for all later routine updates. A mismatch is a failed gate, not a warning.
   ```sh
   python3 scripts/verify-apk.py Syntax-NEW.apk dist --signer "$EXPECTED_CERT_SHA256" --previous Syntax-PREVIOUS.apk
   ```

   For the first production build, omit `--previous` and separately test backup migration from the debug build. The script verifies the ordinary same-certificate path; do not assume a key-rotation exception.

2. On a non-production Android device, install the exact previous release. Record a sample profile, XP, completed lesson, recent quiz, note, bookmark, favorite tree, reviewed custom card and theme. Export a backup and verify it is visible outside Syntax. Install the new APK over the previous one using Files, or `adb install -r`, without clearing data. Verify the same fields after reopening. Separately check restore of an actual old export on a clean test install. If coming from the original debug APK with a different signature, that is a migration, not this test.
3. Confirm airplane-mode launch and a lesson, quiz and free-text analysis. Check device Back (dialog, nested page and Home); enable a reminder and confirm its notification; add all three launcher widgets and tap **Practice now** from the Daily Tip widget while Syntax is closed. Recheck after restarting. These are device tests, not manifest or browser checks.
4. Review the actual Git tree, images, app identity, license and APK contents for publication. Create a release draft for the checked tag with changelog, Android requirement, migration warning if applicable, the signed APK and its SHA-256 checksum. Verify the published permissions and download/check the asset after publication. Never give a CI artifact URL as the permanent release link.

References: [Android app signing](https://developer.android.com/studio/publish/app-signing) · [Android versioning](https://developer.android.com/studio/publish/versioning) · [ADB](https://developer.android.com/tools/adb) · [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
