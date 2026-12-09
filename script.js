import './scripts/gallery.js';
import { startScene } from './scripts/scene.js';

// Let the document paint before fetching the renderer.
function enhance() {
  import('three').then(startScene).catch(() => {
    document.querySelector('canvas').hidden = true;
  });
}
if ('requestIdleCallback' in window) requestIdleCallback(enhance, { timeout: 800 });
else setTimeout(enhance, 0);
