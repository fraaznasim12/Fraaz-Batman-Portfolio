# Mohammad Fraaz Nasim — Built After Dark

A fully local Batman-inspired portfolio. No API keys, build step, paid services, or CDN requests are required.

## Run
Install Node.js (18 or newer), then run `npm start` in this directory. Open http://127.0.0.1:4173. Alternatively, run `python -m http.server 4173 --directory dist`.

## Included
- Original, real-time Three.js city, extruded bat emblem, rain, pointer parallax and lighting.
- Responsive layout, project detail dialogs (`AccessMap`, `Vision`, and `AGRITECH`), résumé download, contact and social links (GitHub, LinkedIn, LeetCode).
- Reduced-motion support, pause control, keyboard navigation and WebGL fallback.
- Local Three.js 0.170.0, local Barlow fonts, their licenses, and résumé PDF (`dist/assets/Mohammad_Fraaz_Nasim_Resume (1).pdf`).
- All content, styles, scripts and procedural graphics, with no asset hotlinking.

## Edit
Content: `dist/index.html`. Colors/layout: `dist/style.css`. Project details/interactions: `dist/app.js`. 3D scene: `dist/scene.js`. Replace `dist/assets/Mohammad_Fraaz_Nasim_Resume (1).pdf` to update the downloadable résumé.

## Deployment
Upload the complete `dist` directory to any static host. `npm run check` checks JavaScript syntax.

## Attribution
Three.js: MIT, https://github.com/mrdoob/three.js (license in assets).
Barlow and Barlow Condensed: SIL Open Font License, https://github.com/google/fonts (license in assets).
All visual artwork is procedurally constructed in source code. Batman/DC inspiration is unofficial; no affiliation with DC or Warner Bros. Portfolio facts and details are taken from the supplied résumé. External project/profile links require internet connectivity. Email uses the visitor's email application; this site does not operate a mail backend.

## Dark Knight update
The right-side character is a fully procedural 3D model in `dist/guardian.js`: segmented armor, cowl, illuminated eyes, gauntlet fins, utility belt and an animated cloth-mesh cape. Pointer interaction changes the pose, with animated rim lighting, atmospheric fog and a slow searchlight. All effects respect the motion control and reduced-motion preference. On mobile the character moves below the hero copy. No character image or remote assets are needed.
