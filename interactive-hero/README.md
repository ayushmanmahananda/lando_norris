# Interactive Hero — animated SVG blob reveal

Run `npm install` then `npm run dev`.

The uploaded images are included in `public/images/`:
- `portrait.png` — base portrait
- `helmet.png` — reveal image

The helmet reveal is now an animated SVG blob mask adapted from the open-source
`shaal/blob-image-reveal` implementation. It uses an organic SVG path, CSS path
morphing, slow rotation, Gaussian blur, pointer tracking and requestAnimationFrame
lerping. This is intentionally the standalone blob-mask approach before attempting
a full fluid simulation.

References:
- https://github.com/shaal/blob-image-reveal
- https://discourse.threejs.org/t/how-to-recreate-this-liquid-mask-masking-cursor-effect-from-landonorris-com/87857
