# 0016. Native phone app with Expo (React Native), free distribution first

- Status: Accepted
- Date: 2026-12-13
- Supersedes: [0001](0001-pwa-web-app.md), [0009](0009-client-framework-card-rendering.md)

## Context

The goal is a nice-looking phone app with a native feel: smooth gestures, haptics, sounds and vibration, and dependable "your turn" alerts. ADR 0001 chose a PWA only to make joining easy. ADR 0009 proposed React with DOM cards for the web.

The Apple Developer Program costs $99 a year. It is needed for TestFlight, the App Store, and push notifications on iPhone. The project should start without that cost.

Free ways to put a native app on friends' phones, as of December 2026:

- **Expo Go.** Friends install the free Expo Go app from the App Store or Google Play and open the game inside it. Since May 2026, Expo Go loads only EAS Update projects owned by you or by an Expo organization you belong to, so each friend needs a free Expo account and an invite to the organization ([changelog](https://expo.dev/changelog/expo-go-loading-changes-may-2026)). Expo Go does not support push notifications from SDK 53 on ([push FAQ](https://docs.expo.dev/push-notifications/faq/)).
- **Android APK.** A standalone build installed directly, free, with push through Firebase Cloud Messaging. A Google Play listing is a one-time $25 if ever wanted.
- **Free Apple ID with Xcode.** Installs only on phones connected to the developer's Mac and expires after 7 days. Not practical for friends.
- **Expo web export.** The same code runs in a browser as a fallback. A home-screen web app on iPhone can receive notifications, but haptics are weak.

## Decision

- Build the client with **Expo (React Native) in TypeScript**, as `apps/mobile` in the monorepo (ADR 0008). The rules engine and protocol packages are shared unchanged (ADR 0005, 0010).
- Cards are drawn with React Native views and SVG, animated with Reanimated and gesture-handler. Haptics use `expo-haptics`; sounds use Expo's audio module. Card art is our own design.
- **Distribution, phase 1 (free):** friends join an Expo organization and play through Expo Go on iPhone and Android, loading the game through EAS Update. Android friends who want turn notifications can install an APK instead.
- **Turn alerts in phase 1:** in-app sound, haptic and an on-screen banner while the app is open. No push on iPhone.
- **Distribution, phase 2 (optional, paid):** when iPhone push or an App Store listing is wanted, join the Apple Developer Program ($99 a year) and ship standalone builds through TestFlight or the App Store. The code does not change.
- Invite links open the app through a deep link when it is installed. Expo's web export serves as the fallback for a friend without the app.

## Consequences

- The game gets native gestures, haptics and sounds on both platforms from one codebase.
- The backend is unchanged: the Cloudflare Durable Objects rooms (ADR 0003) serve phones and the web fallback alike.
- Phase 1 depends on Expo Go's rules, which changed in May 2026 and could change again. The fallback is the APK on Android and the web export on iPhone.
- Expo Go supports only the native modules bundled in it, so phase 1 is limited to Expo SDK libraries. Anything else needs a development build, which on iPhone needs the paid program.
- Joining needs more steps than a pure web link: install Expo Go, create an Expo account, accept the organization invite.
- ADR 0015 (deployment) must cover EAS Update for the app alongside the Worker deploy.
