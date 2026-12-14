# Pocket Planet

Build a tiny village on a planet that fits in your hand.

## Play

Open [index.html](index.html) directly in a browser with WebGL 2. The game includes its fonts, models and sound, so it runs offline. Follow the goals at the top left. Sound adds to the experience, and you can also play muted.

- Drag to turn the globe. Scroll or pinch to zoom.
- Select a miniature, then tap open grass. Collect floating suns to build faster.
- Use the menu to pause, toggle sound or start over.

| Key | Action |
| --- | --- |
| 1–5 | Select a miniature |
| Arrows | Rotate |
| + / − | Zoom |
| Z | Undo the last placement |
| R | Centre the globe |
| P | Toggle photo mode |
| M | Toggle sound |
| V | Adjust music, sound effects and ambience |
| Esc | Open or close the menu |

Click, tap or press a key to start the soundtrack. You can also open **Sound settings** from the menu. Headphones bring out the directional sounds.

The game saves automatically in this browser. Use the same file path and browser profile to continue. Private browsing or blocked local storage can prevent saves from persisting.

## Development

The checked-in HTML is the playable build. Edit the files in `src/`, then rebuild using Node.js 22 or later.

```sh
npm ci
npm run build
npm test
```

The test runs a complete playthrough in a fresh Chrome profile. Set `BROWSER=msedge` to run against Microsoft Edge instead. The test and story source contain spoilers.

The artwork combines Three.js geometry, canvas drawing and original SVG illustrations. The soundtrack and effects use Web Audio synthesis. The build embeds Three.js, Fraunces, Nunito, Fredoka, Barlow Condensed, IBM Plex Mono and Caveat. Licenses are included in the HTML.
