# Sign the class APK on the owner's computer

The prepared `Syntax-1.5.1-UNSIGNED-do-not-install.apk` is already aligned. It is a signing input, not a phone installer. The release package is `com.rameez.syntax`, version 1.5.1, code 7. Do not use a debug key.

1. Install Android SDK Build Tools and a JDK if they're not already installed. If you do not have an existing owner-controlled Syntax release key, generate a new private key once. Pick a strong unique password kept in your password manager. Keep an encrypted backup of the `.jks` separately and confirm it opens before sharing the app. In a shell (or in PowerShell with `keytool` and `apksigner` on PATH):
   ```sh
   keytool -genkeypair -v -keystore syntax-release.jks -storetype JKS -alias syntax-release -keyalg RSA -keysize 2048 -validity 10000
   ```
   When prompted, do not enter personal details you wouldn't want included in a public signing certificate. A certificate label such as `Syntax Release` is enough. Password prompts are local; do not paste the passwords into command arguments.
2. Sign the aligned APK and verify it:
   ```sh
   apksigner sign --ks syntax-release.jks --ks-key-alias syntax-release --out Syntax-1.5.1-Android.apk Syntax-1.5.1-UNSIGNED-do-not-install.apk
   apksigner verify --verbose --print-certs Syntax-1.5.1-Android.apk
   ```
   If using Android Studio on a fresh checkout, build the web assets and run Capacitor sync first (see the README). Then use **Build → Generate Signed Bundle / APK → APK**, choose `release`, and select the same private keystore.
3. Return only the signed APK and its public certificate SHA-256 fingerprint for candidate verification. Do not share or upload the `.jks`, passwords, upload keys, or private backups. Keep the same key for future class updates; losing it prevents regular in-place updates.
4. Test a new install on an Android phone, airplane-mode launch, the first Back gesture from fullscreen, and a restore of an independently saved backup if you have an earlier build. The class APK is not an in-place update for the earlier debug APKs. Keep the old app installed where possible and follow [the backup migration guide](UPDATING.md).

Docs: [Android signing](https://developer.android.com/studio/publish/app-signing), [apksigner](https://developer.android.com/tools/apksigner), [zipalign](https://developer.android.com/tools/zipalign).
