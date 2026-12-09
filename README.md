# Diggaj Niraula — Interactive Portfolio

Plain HTML, CSS and JavaScript. Open `index.html` directly or serve this folder using any static web host. No package installation, build process, API keys or browser plugins are required.

## The interactive experience
- A continuously rotating 3D particle sphere and orbital paths, projected with Canvas 2D.
- Drag an empty area of the hero on desktop to rotate the field. The “Pulse the field” button sends out an animated wave.
- A floating portrait, pointer-responsive image tilt, magnetic links and scroll-driven portrait zoom and name movement.
- A continuously moving typography strip.
- A pinned, horizontally scrolling project gallery on sufficiently large desktop viewports. Arrow controls also navigate the projects.
- A touch-scrollable project gallery on tablets and phones, with arrow buttons as an alternative to swiping.
- Scroll-triggered section reveals, active experience markers and an education-image parallax effect.
- A motion control that pauses the animation and remembers the preference locally. Operating-system reduced-motion preferences are respected.

All biography and project content is present in the HTML. Navigation, native project disclosures and contact links work without JavaScript. With animation disabled, projects remain available as ordinary content or a horizontally scrollable mobile gallery. Animation stops while the browser tab is hidden.

## Editing
- `index.html`: biography, projects, experience, education and contact information.
- `styles.css`: colors, responsive layout and animation styling.
- `script.js`: canvas scene, scroll scenes, pointer interaction and navigation.
- `assets/profile.jpg`: original portrait.
- `assets/gokart.jpg`: original project photograph.

Career details are retained from the previous portfolio. Verify dates and current education status when updating the site. LinkedIn was not independently accessible during the original redesign.

## Imagery
Additional photographs are illustrative, not photographs of Diggaj's project sites or institutions. Each is captioned accordingly. Replace these with your own project and campus photographs when available. Sources:
- Energy: https://images.unsplash.com/photo-1509391366360-2e959784a276
- Research: https://images.unsplash.com/photo-1456324504439-367cee3b3c32
- Education: https://images.unsplash.com/photo-1507842217343-583bb7270b66
- Technical workspace: https://images.unsplash.com/photo-1581092921461-eab62e97a780

## Design reference
Bruno Simon's https://bruno-simon.com/ informed the emphasis on continuous interaction and exploration. This portfolio uses an original particle-field and scroll-gallery implementation; it does not reproduce his driving world or use his code or assets.

The original CNAME and favicon are preserved.

### Project galleries

Each project in Selected work has its own gallery. To add photos, upload optimized
images to `assets/`, then add entries to that project's list in
`scripts/project-photos.js`. The first entry is the cover. For example, after
uploading a matching file, an entry could look like this:

```js
{ src: 'assets/waste-field-visit.webp', alt: 'Describe the activity visible in this photo' }
```

Each photo gets a thumbnail automatically. Add an optional `thumb` path to use
a smaller image file. Empty galleries show three labeled photo spaces until you
add the first photo.
