/* 3D views of the printed parts (hardware/). Each <div class="stl-view" data-stl="file.stl"> holds a
   picture; when it comes near the screen, three.js (pinned, from jsDelivr, through the page's import map)
   loads the STL and replaces the picture with a view you can turn (drag) and zoom (wheel or pinch).
   It turns by itself while on screen, unless the system asks for reduced motion. If anything fails,
   the picture stays. Options: data-color="#rrggbb", data-flip="x" (turn the part over, e.g. a part
   printed upside down shown as it is used), data-zoom="0.8" (start closer). */
const views = document.querySelectorAll('.stl-view[data-stl]');
const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lib = null;
const load = () => lib || (lib = Promise.all([
  import('three'),
  import('three/addons/loaders/STLLoader.js'),
  import('three/addons/controls/OrbitControls.js')
]));

if ('IntersectionObserver' in window) {
  const near = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); show(e.target); } });
  }, { rootMargin: '300px' });
  views.forEach((v) => near.observe(v));
}

async function show(el) {
  try {
    const [THREE, { STLLoader }, { OrbitControls }] = await load();
    const geo = await new STLLoader().loadAsync(el.dataset.stl);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: el.dataset.color || '#5d5b55', roughness: 0.62, metalness: 0.04
    }));
    if (el.dataset.flip === 'x') mesh.rotation.x = Math.PI;
    const part = new THREE.Group();
    part.add(mesh);
    const box = new THREE.Box3().setFromObject(part);
    mesh.position.sub(box.getCenter(new THREE.Vector3()));
    const size = box.getSize(new THREE.Vector3()).length();

    const scene = new THREE.Scene();
    scene.add(part);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8b80, 2.0));
    const sun = new THREE.DirectionalLight(0xffffff, 1.8);
    sun.position.set(1, -1.5, 2.5);
    scene.add(sun);
    const cam = new THREE.PerspectiveCamera(32, 1, size / 100, size * 20);
    cam.up.set(0, 0, 1);
    const k = parseFloat(el.dataset.zoom || '1'); /* data-zoom="0.8" starts closer */
    cam.position.set(size * 1.05 * k, -size * 1.25 * k, size * 0.85 * k);

    const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const ctl = new OrbitControls(cam, gl.domElement);
    ctl.enableDamping = true;
    ctl.enablePan = false;
    ctl.autoRotate = !still;
    ctl.autoRotateSpeed = 1.6;
    ctl.minDistance = size * 0.6;
    ctl.maxDistance = size * 4;

    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      gl.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    el.appendChild(gl.domElement);
    el.classList.add('live');
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(el);

    let on = true, running = false;
    const frame = () => {
      if (!on) { running = false; return; }
      ctl.update();
      gl.render(scene, cam);
      requestAnimationFrame(frame);
    };
    const run = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    new IntersectionObserver((e) => { on = e[0].isIntersecting; if (on) run(); }).observe(el);
    run();
  } catch (err) {
    el.classList.add('failed');
    console.warn('3D view not shown:', el.dataset.stl, err);
  }
}
