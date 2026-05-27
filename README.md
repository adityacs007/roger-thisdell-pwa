# Roger Thisdell — Existential Liberation & Phenomenology PWA

A Progressive Web App for Roger Thisdell's meditation coaching, meditative workouts (Patreon), and written essays on phenomenology and consciousness.

## Deployed Site
The live website is hosted at: **[adityacs007.github.io/roger-thisdell-pwa/](https://adityacs007.github.io/roger-thisdell-pwa/)**

## Key Features
*   **Literary/Philosophical Aesthetic:** Sleek, high-contrast typography and color schemes matching an intellectual and contemplative tone.
*   **Fully Offline PWA:** Standalone installation support on Android/iOS/Desktop, caching all assets via a custom service worker.
*   **Meditation Timer (Offline):** Synthesizes Tibetan singing bowl bell chimes programmatically using Web Audio API oscillators, accompanied by a visual breathing pacer (equal breathing or 4-7-8 relaxing patterns).
*   **Dynamic Article Feed & Reading Mode:** Instant search and filter across essays, with reading mode customization (adjust font sizes, sepia/cream/dark theme filters).
*   **Coaching & Booking CTA:** Prominent tutoring slots, sliding-scale pricing info, and direct links to TidyCal.

## File Structure
*   `index.html`: Core single-page app structure and markup.
*   `styles.css`: Custom dark/light styling system, grid systems, and animations.
*   `app.js`: SPA routing, dark mode toggle, meditation timer, search/filter, and modal hooks.
*   `articles.js`: client-side JSON database storing essays and poetry.
*   `sw.js`: Service worker caching static assets.
*   `manifest.json`: Web manifest for native app configuration.
