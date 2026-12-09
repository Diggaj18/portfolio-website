const MOTION = { damping: 8, settle: 0.0003 };
const TAU = Math.PI * 2;

function sculpture(T, compact) {
  const count = compact ? 38 : 66;
  const geometry = new T.TorusGeometry(1, 0.018, compact ? 5 : 8, compact ? 80 : 144);
  const material = new T.MeshStandardMaterial({ roughness: 0.37, metalness: 0.42 });
  const rings = new T.InstancedMesh(geometry, material, count);
  const pose = new T.Object3D();
  const color = new T.Color();
  for (let i = 0; i < count; i++) {
    const angle = TAU * i / count;
    const bend = 0.24 * Math.sin(2 * angle);
    const radius = 1.08 + 0.13 * Math.cos(3 * angle);
    pose.position.set(radius * Math.cos(angle), radius * Math.sin(angle), bend);
    pose.rotation.set(Math.PI / 2, 0.48 * Math.sin(2 * angle), angle, 'ZXY');
    pose.scale.set(0.59 + 0.11 * Math.sin(angle), 0.76, 1);
    pose.updateMatrix();
    rings.setMatrixAt(i, pose.matrix);
    rings.setColorAt(i, color.setHex(i < count * 0.10 ? 0x155a87 : 0x7391a0));
  }
  return rings;
}

export function startScene(T) {
  const canvas = document.querySelector('canvas');
  const compact = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 40);
  let rings = sculpture(T, compact.matches);
  scene.add(rings, new T.HemisphereLight(0xfffdf1, 0x53554e, 1.9));
  const key = new T.DirectionalLight(0xffffff, 3.3);
  key.position.set(-3, 5, 4);
  scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, 2.3);
  rim.position.set(4, 0, -2);
  scene.add(rim);

  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  const pointer = new T.Vector2();
  const current = new T.Vector3();
  const target = new T.Vector3();
  let frame = 0, last = 0, scrollRange = 1;
  function stop() {
    cancelAnimationFrame(frame);
    frame = last = 0;
  }
  function invalidate() {
    if (!document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(time) {
    frame = 0;
    if (document.hidden) return;
    target.set(pointer.x, pointer.y, Math.min(1, Math.max(0, scrollY / scrollRange)));
    if (reduced.matches) current.set(0, 0, 0);
    else {
      const dt = last ? Math.min((time - last) / 1000, 0.1) : 1 / 60;
      current.lerp(target, 1 - Math.exp(-MOTION.damping * dt));
    }
    const { x, y, z } = current;
    camera.position.set(0.75 * z + x * 0.15, 0.42 * z - y * 0.12, 5.9 - z * 0.55);
    camera.lookAt(0, 0, 0);
    rings.rotation.set(0.60 + z * 0.44, -0.45 + z * 0.65, -0.48);
    renderer.render(scene, camera);
    last = time;
    if (!reduced.matches && current.distanceTo(target) > MOTION.settle) invalidate();
    else last = 0;
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const mobile = compact.matches;
    camera.setViewOffset(w, h, w * (mobile ? 0.22 : 0.30), h * (mobile ? -0.38 : -0.32), w, h);
    camera.updateProjectionMatrix();
    rings.scale.setScalar(Math.min(mobile ? 0.8 : 1.04, camera.aspect * (mobile ? 0.97 : 0.55)));
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    renderer.setSize(w, h, false);
    scrollRange = Math.max(1, document.documentElement.scrollHeight - h);
    invalidate();
  }
  function release(mesh) {
    mesh.geometry.dispose();
    mesh.material.dispose();
    mesh.dispose();
  }
  compact.addEventListener('change', () => {
    scene.remove(rings);
    release(rings);
    rings = sculpture(T, compact.matches);
    scene.add(rings);
    resize();
  }, options);
  window.addEventListener('pointermove', event => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    pointer.set(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1);
    invalidate();
  }, options);
  document.addEventListener('pointerleave', () => { pointer.set(0, 0); invalidate(); }, options);
  window.addEventListener('scroll', invalidate, options);
  window.addEventListener('resize', resize, options);
  reduced.addEventListener('change', invalidate, options);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : invalidate(), options);
  canvas.addEventListener('webglcontextrestored', resize, options);
  const observer = new ResizeObserver(resize);
  observer.observe(document.body);
  window.addEventListener('pagehide', event => {
    stop();
    if (event.persisted) return;
    events.abort();
    observer.disconnect();
    release(rings);
    renderer.dispose();
  }, options);
  window.addEventListener('pageshow', resize, options);
  resize();
}
