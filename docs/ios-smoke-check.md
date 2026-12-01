# Local iOS smoke check

Run this checklist before handing off a feature that changes the app UI or
navigation. Automated tests and the manual simulator check are separate gates.
The mobile app displays data supplied by a future backend; this checklist does
not require a backend or local persistence for the current placeholder screens.

## Prepare and launch

Use Node 22.11 or newer, full Xcode with an installed iOS simulator runtime,
and the Ruby/CocoaPods environment for this repository. Check Xcode selection
with `xcode-select -p`; it must point to Xcode's Developer directory.

From the repository root, install dependencies and run the quality checks:

```sh
npm ci
npm run check
bundle install
cd ios
bundle exec pod install
cd ..
```

Install pods on first setup and after native dependency changes. If Bundler
reports missing gems, confirm the selected Ruby and rerun `bundle install`.
If your development environment instead provides a compatible standalone
CocoaPods installation, run `pod install` inside `ios` in place of
`bundle exec pod install`.

Start Metro in one terminal:

```sh
npm start
```

In a second terminal, choose an available simulator and launch the app:

```sh
xcrun simctl list devices available
npm run ios -- --list-devices --no-packager
```

For a repeatable run, copy a simulator's UDID from the device list and use
`npm run ios -- --udid <SIMULATOR_UDID> --no-packager`. A device name also works:
`npm run ios -- --simulator "<AVAILABLE_DEVICE_NAME>" --no-packager`.
Replace angle-bracket placeholders before running these commands.

If simulator services cannot be reached, open Simulator from Xcode's developer
tools and retry in a local terminal that has simulator access. If JavaScript
cannot load, confirm Metro is running on port 8081. Record build/runtime failures
as blockers rather than marking the smoke check passed.

## Checklist

Use an iPhone simulator with a notch or Dynamic Island. Check normal text size
first, then large accessibility text.

If a development warning banner covers the tab bar, record its message and
dismiss it before testing the tabs. Confirm the selected tab and destination
content actually change after each tap. Do not disable warning reporting to
obtain a passing result; record any warning that still needs investigation.

- [ ] Launch: Welcome appears with **Small Habits. Big Changes.**, step 1 of 3,
  **Get Started**, and **Skip**. There is no header or tab bar, error screen,
  crash, or missing-font/icon placeholder.
- [ ] Steps: Get Started opens Plan Your Month (step 2, **Continue**); Continue
  opens Track Your Growth (step 3, **Create My First Plan**). Back returns one
  step at a time; Welcome has no Back button. Check the active dot at each step.
- [ ] Finish: Create My First Plan opens the Create First Plan placeholder.
  Its Back button returns to Today, without reopening onboarding. Repeat with
  the iOS back gesture. No plan-save success message should appear.
- [ ] Skip: on separate fresh launches, skip from each of the three steps.
  Every Skip opens the same first-plan placeholder. **Explore HabitFlow** opens
  Today with both detail-navigation buttons; Back cannot reopen onboarding.
- [ ] Session behavior: background/resume keeps the current onboarding step or
  completed destination. Terminating and relaunching starts Welcome again;
  backend completion persistence is intentionally deferred.
- [ ] Tabs: select Calendar, Statistics, Settings, and Today. Each displays its
  expected title/content, and the selected tab is visibly highlighted.
- [ ] Monthly Plan: select **Open Monthly Plan** on Today; confirm the header
  and month appear. **Go Back** returns to Today.
- [ ] Habit Details: select **Open Habit Details**; confirm the habit ID and
  header. **Edit Habit** opens Edit Habit with the same ID.
- [ ] Back navigation: the native Back button returns from Edit Habit to
  Habit Details, then to Today. Repeat using the iOS back gesture.
- [ ] Layout: content stays below the status area and clear of the home
  indicator; detail screens have no bottom tab bar; text/icons are legible.
- [ ] Large text: increase the simulator's accessibility text size. Revisit all
  onboarding steps, the first-plan placeholder, Today, and the detail screens;
  scroll as needed and confirm all buttons and Back controls remain reachable
  without overlapping content. Onboarding footer actions should stack vertically
  at larger text sizes so long labels remain readable.
- [ ] Relaunch: terminate and reopen the app; it starts without a runtime
  error. This checks startup only, not data retention.
- [ ] Restore: return the simulator's text size to its original setting.

The Create First Plan, Monthly Plan, Habit Details, Edit Habit, Calendar,
Statistics, and Settings screens are placeholders. Their titles, route
parameters, and navigation are the expected behavior; creating habits,
check-ins, and analytics is future work.
Reusable component interaction tests run in Jest; they are not exposed by these
placeholder screens and are not manual smoke steps yet.

For an exact text-size setting, use
`xcrun simctl ui <SIMULATOR_UDID> content_size` to record the original value,
then set `accessibility-extra-extra-extra-large`. Restore the recorded value
when finished. You can also change text size through the simulator's Settings.

## Record a run

Copy this template into the feature handoff or PR description:

```text
Date/time (Africa/Cairo):
Source commit (git rev-parse --short HEAD), plus any uncommitted changes:
Xcode version (xcodebuild -version):
Simulator model / UDID / iOS version:
Original and tested accessibility text sizes:
npm run check: PASS / FAIL
Onboarding steps, indicators, Back, Skip, and completion: PASS / FAIL / BLOCKED
First-plan placeholder exit and session/relaunch behavior: PASS / FAIL / BLOCKED
Launch and tabs: PASS / FAIL / BLOCKED
Monthly Plan and return: PASS / FAIL / BLOCKED
Habit Details, Edit Habit, back button and gesture: PASS / FAIL / BLOCKED
Safe areas, typography, scrolling, and large text: PASS / FAIL / BLOCKED
Relaunch and restored text size: PASS / FAIL / BLOCKED
Overall manual result: PASS / FAIL / BLOCKED
Failure details, reproduction steps, and screenshots:
```

Only mark the overall manual result PASS after completing every checklist item.
For a blocked run, name what could not be verified and the environment issue;
passing unit tests or a native build alone does not verify the UI checklist.

## HAB-13 verification — 2026-11-29

Source: base commit `5cfc3d4` plus the uncommitted HAB-13 changes. Device:
iPhone 18 Pro, iOS 27.2, UDID `60E15065-6B73-45EE-B8FF-B69403A6FCA3`.
Toolchain: Xcode 27.2 (`27B52`). Simulator checks completed at 13:37–13:38
Africa/Cairo time.

| Check | Result |
| --- | --- |
| `npm run check` | PASS: strict lint and typecheck; 105 Jest tests; both helpers at 100% coverage. |
| Date timezone runs | PASS: 66 tests each in UTC, Africa/Cairo, and America/Los_Angeles. |
| iOS Debug simulator build | PASS, arm64. |
| Launch and four tabs | PASS: selected-tab state and destination content verified after taps. |
| Monthly Plan, Habit Details, Edit Habit | PASS: route parameters, buttons, native Back buttons, and swipe-back gestures. |
| Large text and scrolling | PASS at `accessibility-extra-extra-extra-large`; buttons remained reachable by scrolling. |
| Visual inspection | PASS: screenshots reviewed for safe areas, typography, icons, and placeholder layouts. |
| Relaunch | PASS at both text sizes. |
| Text-size restoration | PASS: restored the original `large` setting. |

The checklist was exercised with a temporary native XCTest harness and screenshot
inspection because macOS GUI scripting was unavailable. That harness is outside
the repository; no permanent UI-test target or CI workflow was added. The local
result bundles are `/private/tmp/habitflow-hab13-smoke-normal-verified.xcresult`
and `/private/tmp/habitflow-hab13-smoke-large-verified.xcresult`; these are
temporary verification artifacts, not files needed to run the app.

Observation: a development warning banner reading **Open debugger to view
warnings.** covered the tab bar after launch. It was recorded and dismissed using
its close control before tab checks, without disabling warning reporting. The
banner's underlying warning was not diagnosed as part of HAB-13. Tests explicitly
asserted the selected tab and destination content so an intercepted tap could
not count as successful navigation.

The pod installation also synchronized `ios/Podfile.lock` with the already
declared Reanimated 4.7.1 and Worklets 0.13.1 dependencies. No native dependency
versions were upgraded.

## HAB-14 verification — 2026-11-29

Source: base commit `6625837` plus the uncommitted HAB-14 changes. Device and
toolchain: iPhone 18 Pro, iOS 27.2, Xcode 27.2 (`27B52`), using the UDID above.
Simulator checks completed at 15:23–15:30 Africa/Cairo time.

| Check | Result |
| --- | --- |
| `npm run check` | PASS: strict lint, typecheck, 115 Jest tests, and 100% date/progress helper coverage. |
| Date timezone runs | PASS: 66 tests each in UTC, Africa/Cairo, and America/Los_Angeles. |
| iOS Debug simulator build | PASS, arm64. |
| Three onboarding steps | PASS: content, accessible step values, forward actions, and Back transitions. |
| Skip | PASS from every step, each opening the first-plan placeholder. |
| Completion and placeholder exits | PASS: final action, Explore HabitFlow, native Back, and swipe-back lead to the expected screen without reopening onboarding. |
| Background/resume | PASS: retains the current onboarding step or completed Today destination. |
| Fresh relaunch | PASS: starts Welcome again, matching the agreed session-only behavior. |
| Maximum accessibility text | PASS: descriptions reachable by scrolling; navigation actions remain reachable and stack vertically. |
| Visual review | PASS: all three illustrations, normal layouts, large-text wrapping, safe areas, and footer labels inspected. |
| Android hardware Back | PASS in unit tests; not exercised on a native Android device. |
| Text-size restoration | PASS: restored the original `large` setting. |

Native interaction checks used a temporary XCTest harness outside the repository,
with screenshots inspected separately. Result bundles are
`/private/tmp/habitflow-hab14-smoke-normal.xcresult` and
`/private/tmp/habitflow-hab14-smoke-large-final.xcresult`. The previously noted
development warning banner was dismissed through its close control before
interaction checks; warning reporting remains enabled.

HAB-14's original persistence criterion remains deferred by agreement. This UI
stores no completion flag and creates no plan. Backend completion persistence
and returning-user routing belong to the later API integration/HAB-16; actual
monthly-plan creation belongs to HAB-18.
