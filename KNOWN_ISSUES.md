# Known issues – v2.2.0

The points below are known in v2.2.0. Most testing ran on emulators against one server version, so rough edges are still possible. If you hit something that is not listed, please [open an issue](../../issues).

## Open issues

### App behaviour

- **Offline indicator is unreliable.** The offline bar and the connection state are not always accurate and can lag behind or differ from the real network state. Pull to refresh if the content looks stale. Comments written offline are still kept and sent later. (Improved in v2.0.0: lists show an offline state instead of an empty list.)
- **"Paste" button can be hidden by the keyboard.** On some screens and screen sizes the paste button next to an input field ends up under the on-screen keyboard. Close the keyboard to reach it, or paste with a long press into the field.
- **"Unknown Agent" in the issue chat.** In the issue chat view, the author of some messages is shown as "Unknown Agent" instead of the agent's name. The classic activity view shows the correct author.
- **@-sheet in the chat tab is empty without a search text.** In the composer of an agent chat, the @-sheet shows no entries until you type part of a name. Type a few letters to see the matching people, agents and issues. The @-sheet in the issue composer is not affected.
- **Markdown characters in some TalkBack announcements.** A few TalkBack announcements, for example of single chat messages or previews, still contain Markdown markup such as asterisks or brackets. The text on screen is not affected.
- **Placeholder in "Local / VPN" mode.** The server URL field in "Local / VPN" mode shows the placeholder `https://multica.example.lan`. It is only an example; enter your real server URL (any `https://` address works).

### Platform and distribution

- **ARM only.** The release APK contains native libraries for `arm64-v8a` and `armeabi-v7a` only. It does not run on x86 / x86_64 devices or on x86 emulators. For an x86_64 emulator, build a debug APK from source.
- **APK signature scheme v2 only.** The APK is signed with APK Signature Scheme v2, not v3. This is fully sufficient for Android 7.0+ (minSdk 24); it only means that key rotation via v3 is not available.
- **Sign-in by e-mail code only.** Release builds sign in with the e-mail code, as in the web app. There is no sign-in with a personal access token in release builds (that screen exists only in debug builds for automated tests).
- **API surface live-checked on v0.12.1 and v0.13.0; full-app testing ran on v0.6.1.** The v2.2.0 code is synced to upstream Multica v0.13.0. On 2026-11-30 the client's API surface was exercised read-only against `multica.query.dev.telnyx.io` — first on server v0.12.1, then again after the server was upgraded to v0.13.0: session auth, workspaces, issue listing (the server echoes `created_by_user_id`, so no fallback request is needed), inbox, chat sessions, issue timeline, issue task-runs, the wakeup endpoints, and the dashboard usage-by-squad endpoint (new in v0.13.0) all responded and parsed as the client expects. Sending a steering message to a running agent was not exercised (it mutates server state), the live check was API-level rather than a full-app UI run, and Multica Cloud is untested.
- **Tablet layout mostly tested on emulators.** The navigation rail and the two-column issue view were tested mainly on emulators; behaviour on specific real tablets may differ.
- **Table full view at 200 % font size.** Returning from the table full view after rotating the device was tested less at 200 % font size than at 100 %. If the chat does not land on the table again, scroll to it.
- **Limited real-device testing.** Most testing ran on Android emulators; behaviour on specific vendor ROMs (battery optimisation, notification handling) may differ. If notifications stop in the background, exclude the app from battery optimisation.

## Fixed in v2.1.0

- **Tables in the issue chat are cut off.** Tables are now drawn as a wrapping grid or as cards and have a full view; nothing is clipped at the screen edge.
- **Typed text lost after the @-sheet.** After "Done" in the @-sheet the cursor returns to the input.

## Fixed in v2.0.0

- **Inbox jump / scroll position.** Opening an issue from the inbox now lands on the triggering comment.

## Next

No dates yet. Planned:

- **Settings and management closer to the web app.**
- **Fixes for the issues above.**
- **More end-to-end tests** on emulators and real devices, so that regressions are caught before a release.

Changes per release are listed in [CHANGELOG.md](CHANGELOG.md).
