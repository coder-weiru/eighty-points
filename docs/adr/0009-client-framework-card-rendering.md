# 0009. React client with DOM/CSS cards

- Status: Superseded by [0016](0016-expo-react-native-client.md)
- Date: 2026-12-13

## Context

The client shows a hand of up to 33 cards (25 plus the bottom for the host), four play areas, declarations and scores on a phone screen. It needs tap selection, light animation (dealing, playing, collecting a trick) and accessibility. No physics or heavy graphics.

## Options

1. **React with cards as DOM elements**, styled with CSS and animated with CSS transitions or a small animation library.
2. A canvas or WebGL game library (for example Phaser or PixiJS).
3. Another UI framework (Svelte, Vue) with DOM cards.

## Recommendation

Option 1, built with Vite as a PWA. DOM cards get text scaling, screen-reader labels and crisp rendering for free, and card-game animation needs are modest. React is the most widely known option, which helps if friends contribute.

## Consequences

- The UI is ordinary web code, easy to test and style.
- Very rich effects would be harder than in a canvas library; not needed for v1.
- Card art should be our own SVG design, not copied from an existing game.
