# Changelog

All notable changes of this unofficial Android app are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

The baseline is the upstream Multica mobile client (`apps/mobile`) at tag `v0.13.0` of <https://github.com/multica-ai/multica>, which supports iOS only.

## [2.2.0] – 2026-11-30

Supported server: Multica v0.13.0 (self-hosted).

Update from 2.1.x: install the APK over the existing app; it keeps your server, sign-in and settings (same signing key, versionCode 5).

### Added – synced with upstream v0.13.0

The app now follows upstream Multica `v0.13.0` (previously `v0.6.1`). Upstream features that come with this release include, among others:

- **Squad handoffs.** Squad members can hand work over to each other directly. Automatic handoffs (daily/run limits, failed run) show a reason, and handoff notices stay out of your inbox.
- **Issue relations.** Issues can be related to other issues, and an issue can wait for other issues to finish before it starts.
- **Agents report in chat.** Agents come back to the chat to report on their work; you can add to a reply while it is running.
- **Wakeup timing.** A wakeup's schedule can be changed from the issue where it belongs.
- **Runtime usage by squad.** Usage statistics can be broken down by squad.
- **Projects.** Projects can be organized into folders in the sidebar.
- **Inbox.** Notifications can be snoozed for later.

### Localization

- German and Traditional Chinese translations were filled and updated for the screens upstream added since v0.6.1.

### Internal

- Ported the upstream test suite; removed upstream tests that reference surfaces this repository does not carry (server, `packages/ui`).
- The default storage adapter enumerates keys through the Storage contract (`length`/`key(i)`) instead of `Object.keys`, so logout and workspace cleanup work with every storage implementation.

## [2.1.1] – 2026-11-22

Supported server: Multica v0.6.1 (self-hosted).

Update from 2.1.0: install the APK over the existing app; it keeps your server, sign-in and settings (same signing key, versionCode 4).

### Fixed
- File attachments (for example PDFs) now open on self-hosted servers: the app opens them through a signed URL instead of the plain storage address (GitHub issue #2, PR #3 by @choutos).

### Changed
- The "My Issues" tab is now called "Issues" (PR #4 by @choutos).

### Documentation
- Contributors section in the README and on the project page.

## [2.1.0] – 2026-10-25

Supported server: Multica v0.6.1 (self-hosted).

Update from 2.0.0: install the APK over the existing app; it keeps your server, sign-in and settings (same signing key, versionCode 3).

### Added – Tables in the chat
- Markdown tables in the issue chat and in comments are no longer cut off: they are drawn as a wrapping grid while the columns stay readable, otherwise as stacked cards, without horizontal scrolling.
- Full view for every table: opens from the bubble, follows rotation, scrolls in both directions where needed, and returns to the same place in the chat.
- TalkBack reads a table row by row ("row n of m", header and value) and offers "Open table in full view" and the links of a row as actions.

### Added – Replies and agent preview
- A visible "Reply" button under every thread sets the reply target; the target stays while the keyboard closes and opens and can be cancelled from its chip.
- Suggestion "Reply to <agent>" when the last message in the issue comes from an agent.
- Preview chips "Starts: X" above the input show which agents the draft would start; deselecting an agent keeps it from starting for this comment.

### Added – @-mentions
- The @-sheet keeps several picks as chips with a "Done (n)" button, so earlier picks never need scrolling back to; the list holds its position while you pick.
- "Frequent" section on top of the @-sheet and the suggestion bar, based on the mentions you sent in this workspace. Settings › View › Sort @ suggestions switches between frequency and name and clears the history.
- The @-suggestion bar stays above the keyboard in new issue, issue edit and the comment composer.

### Added – Hide people and agents
- Settings › View › Hide people & agents: hidden people and agents leave lists, pickers, filters, the chat agent choice and the agent list. Search still finds them under "Hidden". A value that is already set stays visible. Stored on the device per workspace and cleared on sign-out.

### Added – Title filter
- Settings › View › Hide issues: a regular expression hides matching issue titles in My Issues, project issues and on the board, with a hint row ("n hidden by title filter · Show"). Search, sub-issues and opened issues are not filtered. An invalid pattern is reported and turns the filter off.
- Optional: mute push notifications for issues the title filter hides. The inbox entry is still created.

### Added – Agent view
- "Chat" and "New issue" on the agent detail: the chat opens above the agent (back returns to it), and the new issue has the agent preset as assignee.

### Fixed
- The text cursor returns to the input after closing the @-sheet, so typed text is not lost; the list no longer jumps while picking.
- The remove buttons on composer chips and attachments have a 48 dp touch target.
- The issue chat lands on a far target comment without growing the list towards it first.

## [2.0.0] – 2026-10-23

Supported server: Multica v0.6.1 (self-hosted). Features the server does not offer (for example Autopilots) stay hidden.

Update from 1.0.0: install the APK over the existing app; it keeps your server, sign-in and settings (same signing key, versionCode 2).

### Added – Tablet layout
- Navigation rail on the left from 600 dp window width (tablets, foldables, large phones in landscape); the tabs that do not fit move into a "More" menu.
- Issue view in two columns on wide windows: issue details on the left, chat or activity on the right, with column widths that follow the space the screen really gets.
- Limited reading width (720 dp) for lists and forms, centred on wide windows; phones are unchanged.

### Added – Issue lists
- My Issues with the tabs Assigned, Created and All; "All" replaces the former workspace Issues page (old filters move over once).
- Server-side sort for the issue lists, including "Manual" order on the board.
- Assignee and creator filters; "Reset filters".
- Saved views: apply, save, rename, share, delete and pin, also from the view bar.
- Multi-select by long press in the list and on the board, with batch status, priority, assignee and delete (with confirmation).

### Added – Wakeups, autopilots and runtimes
- Wakeups on the issue: section and header chip, create (time, reply, run end, conditions), edit the instruction, reschedule, turn off, trigger, delete, and the runs of a wakeup.
- System wakeup "sub-issues done" on the issue.
- Workspace wakeup overview with filters and bulk "Turn off".
- "AI Team" group under More: autopilot list, detail, "Run now", runs and run sheet.
- Runtime list grouped by machine with a problem banner; runtime detail with queue and activity.
- "Why is my agent stuck?" notice on the agent and issue detail.

### Added – Notifications
- "Assigned to me" notification category with the issue key in the headline; an assignment notification shows only its own event.

### Changed – Speed
- Issue chat opens at once: first render only of the visible rows, older rows are added in blocks, landing on the target comment without a visible jump.
- Encrypted on-device timeline cache (AES-256, key in the Android Keystore): a reopened issue shows its last known timeline at once and syncs only when needed. It is cleared on logout and when access to an issue is lost.
- Fewer re-renders and refetches: changed chat bubbles only, bundled presence refetches, no timeline reload on every agent-run event, a reconnect reloads only the focused screen.
- Faster cold start through a baseline profile in the APK.
- Markdown tables in the chat scroll horizontally (replaced in 2.1.0 by grid, cards and full view).

### Fixed
- Opening an issue from the inbox lands on the triggering comment instead of jumping.
- A sent chat message appears exactly once.
- The chat no longer flickers while the cached timeline is replaced by the server's.
- Live updates when switching tabs, for closed issues and chats and for assignments.
- Offline: lists show an offline state instead of an empty list; saved views cannot be saved offline.
- Action menus work after a configuration change (rotation, font size); the active view stays selected.
- Long press selects the row; TalkBack scrolling no longer gets stuck at the end of the chat.
- Notification service: network requests no longer hang after a network change.
- Larger touch targets and layouts checked at 200 % font size in the new screens.

## [1.0.0] – 2026-10-18

> **Early release.** v1.0.0 was built fast and may have rough edges. It is not extensively end-to-end tested. It is functional and usable, but not state of the art. Known issues are listed in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

First public release as a standalone repository. Earlier builds were private test builds; this release contains everything from them.

Supported server: Multica v0.6.1 (self-hosted). From this release on, the app has its own version numbers; the supported server version is stated per release.

### Added – Android platform
- Android build of the Expo / React Native client: app configuration, adaptive icon, Expo config plugins, build and release-signing scripts (`scripts/android-build.sh`, `scripts/build-release.sh`).
- Material bottom sheet as a drop-in replacement for `ActionSheetIOS`.
- Icons on Android: SF Symbols are mapped to the matching Ionicons glyph (tab bar, More menu, workspace switcher).
- Android date picker for due and start dates.
- Landscape support, breakpoints, a two-pane issue detail on tablets (detail on the left, chat or activity on the right).
- Route restore after Android recreates the activity (font size or display size change), including the back stack.
- Modal screens shown as bottom cards below the status bar; keyboard-aware login, chat and composer screens.
- Dialog accent colour follows the app theme.

### Added – Connection and sign-in
- Server URL configured at runtime on a setup screen, with a connection test (`/health`); no server address is built into the APK.
- Cloudflare Access mode: service-token headers on REST, uploads, the WebSocket upgrade and images of the configured origin, and a clear message when Access blocks a request instead of a silent logout.
- Direct / VPN mode that trusts user-installed CA certificates (private CAs without rebuilding the app).
- Paste buttons for URL and secrets (a copied header block fills both fields), optional clipboard clearing, `FLAG_SECURE` on secret screens, paste support for the e-mail login code.
- Debug builds only: sign-in with a personal access token for automated tests. Release builds do not contain this screen; the release build script checks for it.

### Added – Inbox and notifications
- Unread and archive views, row and bulk actions, filter sheet for status, priority and sender, "Done" action.
- Entries open the issue chat or the issue detail depending on the notification type and land on the triggering comment.
- On-device notifications without a push provider: an opt-in foreground service keeps one WebSocket for all enabled workspaces and shows local notifications with channels, a summary notification and mark-as-read. State survives process restarts and is deleted on logout.

### Added – Issues and projects
- Kanban board for All Issues, My Issues and project issues: status columns, status change with undo, TalkBack actions, drag and drop between columns in landscape and on tablets.
- List filters for project, label and due date, remembered per list and workspace; the filter button shows the number of active filters.
- Issue fields: start date, stage, parent (set and clear), mark as duplicate, custom properties (text, number, select, multi-select, date, checkbox, URL, member).
- Conflict protection when editing title or description: a "changed meanwhile" notice instead of silently overwriting other people's edits.
- Sub-issues grouped by stage with progress; parent chip.
- Issue chat: a chat-style view of the issue timeline, reachable from the issue header, the inbox and notifications.
- Subscribe and unsubscribe, subscriber list.
- Agent runs: read-only transcript with secret redaction, live updates, re-run with confirmation.
- Edit your own comments from the long-press menu.
- Offline bar, refresh toast, comments written offline are kept and sent automatically when the connection returns.

### Added – Agents, chat and workspaces
- Agents and squads, read-only, under More: status, runtime, recent runs, squad members and active issues.
- Accept or decline workspace invitations in the workspace switcher.
- Chat sessions: rename, pin, archive, restore, delete, archive view; sessions in the same order as the web app.
- Chat queue: write while an agent is answering, send now (steer) or clear the queue.

### Added – Languages and accessibility
- German translation.
- Screen-reader labels for icons, tabs, sheets and the back button; 48 dp touch targets for toolbar buttons, chips and filters.
- Layouts checked at 200 % font size.

### Changed
- "Copy link" and "Open in web" use the configured server URL instead of a build-time web URL.
- Status catalogue ordered as in the web app.
- Logging goes through one logger that redacts tokens, secrets, JWTs and similar values; verbose logs only in debug builds.
- Upgraded `react-native-keyboard-controller` to 1.21.5.

### Fixed
- Inbox no longer shows up empty when an entry contains numbers or `null` in its details; invalid entries are skipped one by one.
- Issue lists load all pages instead of stopping at 100 issues.
- Comment attachments survive composer remounts; chat and comment drafts are dropped on logout and workspace switch.
- Parent picker also finds done and cancelled issues.
- Android start crash and a crash on teardown in `react-native-screens` (backported upstream fixes as a pnpm patch).
- Start crash caused by a mismatched `fbjni` version (pinned to the React Native version).
- Expo dev launcher no longer appears in Android debug builds (dev client excluded from Android autolinking).

### Security
- No camera, microphone, storage, media or overlay permissions; Expo Clipboard's exported file provider removed.
- Session end clears all account data, cached filters, drafts and notification state.

[2.0.0]: ../../releases/tag/v2.0.0
[1.0.0]: ../../releases/tag/v1.0.0
