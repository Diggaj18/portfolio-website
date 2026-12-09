import { projectPhotos } from './project-photos.js';

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(label, glyph) {
  const node = element('button', 'gallery-button', glyph);
  node.type = 'button';
  node.setAttribute('aria-label', label);
  return node;
}

function media(photo, index, thumbnail) {
  if (!photo) {
    const label = String(index + 1).padStart(2, '0');
    return element('span', 'photo-slot', thumbnail ? label : 'Photo space ' + label);
  }
  const image = element('img', 'gallery-image');
  image.alt = thumbnail ? '' : photo.alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.src = thumbnail ? (photo.thumb || photo.src) : photo.src;
  image.addEventListener('error', () => {
    image.replaceWith(element('span', 'photo-slot', thumbnail ? String(index + 1) : 'Photo unavailable'));
  }, { once: true });
  return image;
}

function mount(gallery, photos) {
  const items = photos.length ? photos : [null, null, null];
  const viewport = element('div', 'gallery-viewport');
  const track = element('div', 'gallery-track');
  const thumbs = element('div', 'gallery-thumbs');
  const controls = element('div', 'gallery-controls');
  const previous = button('Previous image', '←');
  const next = button('Next image', '→');
  const status = element('span', 'gallery-status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');
  let active = 0;

  function show(index) {
    active = (index + items.length) % items.length;
    track.style.transform = 'translateX(-' + active * 100 + '%)';
    Array.from(thumbs.children).forEach((thumb, i) => {
      thumb.setAttribute('aria-pressed', String(i === active));
      track.children[i].setAttribute('aria-hidden', String(i !== active));
    });
    status.textContent = (photos.length ? 'Photo ' : 'Photo space ') + (active + 1) + ' of ' + items.length;
  }

  items.forEach((photo, i) => {
    const slide = element('div', 'gallery-slide');
    slide.append(media(photo, i, false));
    track.append(slide);
    const thumb = button('View ' + (photo?.alt || 'photo space ' + (i + 1)));
    thumb.classList.add('gallery-thumb');
    thumb.append(media(photo, i, true));
    thumb.addEventListener('click', () => show(i));
    thumbs.append(thumb);
  });
  viewport.append(track);
  controls.append(previous, status, next);
  gallery.append(viewport, thumbs, controls);
  previous.disabled = next.disabled = items.length === 1;
  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1));
    if (thumbs.contains(event.target)) thumbs.children[active].focus();
  });
  let start;
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = [event.clientX, event.clientY];
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointercancel', () => { start = null; });
  viewport.addEventListener('pointerup', event => {
    if (!start || !event.isPrimary) return;
    const dx = event.clientX - start[0];
    const dy = event.clientY - start[1];
    start = null;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) show(active + (dx < 0 ? 1 : -1));
  });
  show(0);
}

document.querySelectorAll('.project').forEach(project => {
  mount(project.querySelector('.gallery'), projectPhotos[project.id]);
});
