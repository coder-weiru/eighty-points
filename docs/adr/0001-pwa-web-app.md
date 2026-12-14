# 0001. Ship as a web app (PWA), not native apps

- Status: Superseded by [0016](0016-expo-react-native-client.md)
- Date: 2026-12-13

## Context

80 Points is played by four friends who join a table by invitation sent through text message, email or phone contacts. The biggest point of friction is getting all four seated: every extra step (finding an app store listing, installing, signing in) loses players. The game is turn based and needs no device features beyond a screen, touch, sound and haptics.

## Decision

Build the client as a Progressive Web App. An invite link opens straight into the table in the phone's browser. Players who play often can add it to their home screen to get an app icon and full-screen play.

## Consequences

- Joining is one tap from the invite, with nothing to install.
- One codebase serves iPhone, Android and desktop.
- No app store review or fees for v1.
- Push notifications and haptics are more limited on iOS web than in a native app. The game does not depend on them.
- Native store builds stay possible later by wrapping the same client (see Milestones in the spec).
