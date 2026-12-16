# Syntax 1.1.0 quality checkpoint

This is a private quality checkpoint, not a signed or published production release. The build labelled Syntax QA has a separate app ID and can coexist with the original debug app.

## Checked locally

- TypeScript/Vite, ESLint, content validation and 103 automated tests. The 26 parser additions cover nested and zero-marker complements and relatives, fronted clauses, copular questions and wh subject/object contrasts. The six data tests cover legacy storage, upgrade reading, restart after restore, and failure paths. Rule-based parsing still gives one classroom-style estimate and does not settle every ambiguous reading.
- Eleven production-web workflows, all seven quiz interaction types and 25 exam submissions, without third-party websites or console errors reported by those checks.
- Exact APK web assets from Syntax 1.0.0 produced a JSON export with nonempty example progress. The next web bundle read the old data in place without mutating the old saved entry, and separately imported the old export into blank storage. Profile, quiz, notes, favorites, bookmarks, custom cards, settings and review state survived a restart.
- The QA Android package's signature, manifest, min SDK 24, isolated application ID, label, file provider, Practice link and three widget declarations were checked. The native package contains the exact production web payload and does not request INTERNET permission.
- Android installation, system Back, launcher widgets, reminder delivery, native backup file sharing and in-place production updates are not yet tested on a phone. No device was attached; the available emulator could not boot here. Follow [the phone checklist](../docs/QA-ON-ANDROID.md).

## Dependencies

The npm production dependency check reported no known advisories at this checkpoint. The remaining advisories in the npm development dependency check came from the Capacitor CLI dependency chain, which is used to build the app, not shipped as part of it. Use the supplied Android project and the locked build dependencies. Do not process untrusted project templates. A full native tooling upgrade needs a separate build and device test.

Snapshots and check logs in [baseline-1.0.0](baseline-1.0.0) refer to the original debug version. `flows.json`, `formats.json` and `upgrade.json` refer to the improved checkpoint.
