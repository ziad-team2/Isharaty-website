/* hand3d.js - an articulated 3D right hand (palm facing the viewer) built with Three.js r128.
   Every pose is just a set of numbers (see KEYS). Missing keys = 0 (open flat hand). */
(function () {
  const D = Math.PI / 180;

  // [key, Arabic label, min, max]
  const KEYS = [
    ['i', 'السبابة – ثني', 0, 100],
    ['m', 'الوسطى – ثني', 0, 100],
    ['r', 'البنصر – ثني', 0, 100],
    ['p', 'الخنصر – ثني', 0, 100],
    ['si', 'السبابة – فتح', -30, 30],
    ['sm', 'الوسطى – فتح', -30, 30],
    ['sr', 'البنصر – فتح', -30, 30],
    ['sp', 'الخنصر – فتح', -30, 30],
    ['tx', 'الإبهام – للأمام', -90, 90],
    ['ty', 'الإبهام – لف', -90, 90],
    ['tz', 'الإبهام – جانب', -60, 60],
    ['t1', 'الإبهام – مفصل 1', 0, 90],
    ['t2', 'الإبهام – مفصل 2', 0, 90],
    ['hx', 'اليد – إمالة أمام/خلف', -180, 180],
    ['hy', 'اليد – دوران', -180, 180],
    ['hz', 'اليد – ميل جانبي', -180, 180]
  ];

  const PRESETS = {
    'مفتوحة': {},
    'قبضة': { i: 100, m: 100, r: 100, p: 100, tx: 45, t1: 35, t2: 35 },
    'إشارة': { m: 100, r: 100, p: 100, tx: 45, t1: 35, t2: 35 },
    'V': { r: 100, p: 100, si: 10, sm: -10, tx: 45, t1: 35, t2: 35 },
    'إبهام لفوق': { i: 100, m: 100, r: 100, p: 100 }
  };

  const NEUTRAL = {};
  KEYS.forEach(k => (NEUTRAL[k[0]] = 0));

  let P = Object.assign({}, NEUTRAL); // current (animated)
  let T = Object.assign({}, NEUTRAL); // target
  let renderer, scene, camera, view, handGroup, container;
  let fingers = [], thumb, visible = true, ro;

  function build() {
    const skin = new THREE.MeshStandardMaterial({ color: 0xd9a080, roughness: 0.65, metalness: 0 });

    handGroup = new THREE.Group();
    view.add(handGroup);

    // palm + wrist
    const palm = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.3, 0.65), skin);
    handGroup.add(palm);
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 1.3, 24), skin);
    wrist.position.y = -1.75;
    wrist.scale.z = 0.75;
    handGroup.add(wrist);

    function makeFinger(x, lens, r) {
      const base = new THREE.Group();
      base.position.set(x, 1.15, 0.05);
      const joints = [];
      let parent = base;
      lens.forEach(L => {
        const j = new THREE.Group();
        parent.add(j);
        joints.push(j);
        j.add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), skin));
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, L, 20), skin);
        seg.position.y = L / 2;
        j.add(seg);
        const next = new THREE.Group();
        next.position.y = L;
        j.add(next);
        parent = next;
      });
      parent.add(new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 20, 14), skin));
      return { base, joints };
    }

    // index, middle, ring, pinky  (thumb is on the right = right hand, palm to viewer)
    const defs = [
      [0.75, [1.0, 0.7, 0.55], 0.21],
      [0.25, [1.1, 0.8, 0.6], 0.22],
      [-0.25, [1.0, 0.7, 0.55], 0.21],
      [-0.75, [0.8, 0.55, 0.45], 0.18]
    ];
    fingers = defs.map(d => {
      const f = makeFinger(d[0], d[1], d[2]);
      handGroup.add(f.base);
      return f;
    });

    thumb = makeFinger(0, [0.9, 0.75, 0.6], 0.25);
    thumb.base.position.set(1.0, -0.6, 0.15);
    handGroup.add(thumb.base);

    handGroup.position.y = 0.4;
    handGroup.scale.x = -1; // thumb on the left, like the chart
  }

  function apply() {
    const MAX = [90, 100, 75];
    const ck = ['i', 'm', 'r', 'p'], sk = ['si', 'sm', 'sr', 'sp'];
    fingers.forEach((f, n) => {
      const c = P[ck[n]] / 100;
      f.joints.forEach((j, k) => (j.rotation.x = c * MAX[k] * D));
      f.base.rotation.z = P[sk[n]] * D;
    });
    thumb.base.rotation.set(P.tx * D, P.ty * D, (-35 + P.tz) * D);
    thumb.joints[1].rotation.x = P.t1 * D;
    thumb.joints[2].rotation.x = P.t2 * D;
    handGroup.rotation.set(P.hx * D, P.hy * D, P.hz * D);
  }

  function resize() {
    if (!container) return;
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function tick() {
    requestAnimationFrame(tick);
    if (!visible) return;
    for (const k in T) {
      const d = T[k] - P[k];
      P[k] = Math.abs(d) > 0.05 ? P[k] + d * 0.14 : T[k];
    }
    apply();
    renderer.render(scene, camera);
  }

  function init(el) {
    if (!window.THREE) return false;
    container = el;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.4, 10.5);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x335055, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 0.55);
    key.position.set(3, 5, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x42d6c2, 0.35);
    rim.position.set(-5, 2, -4);
    scene.add(rim);

    view = new THREE.Group();
    scene.add(view);
    build();

    // drag to rotate the view, double-click to reset
    let drag = null;
    el.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!drag) return;
      view.rotation.y += (e.clientX - drag.x) * 0.01;
      view.rotation.x += (e.clientY - drag.y) * 0.01;
      drag = { x: e.clientX, y: e.clientY };
    });
    ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, () => (drag = null)));
    el.addEventListener('dblclick', () => view.rotation.set(0, 0, 0));

    ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    apply();
    tick();
    return true;
  }

  function clean(p) {
    const o = {};
    KEYS.forEach(k => {
      const v = Math.round(+p[k[0]] || 0);
      if (v) o[k[0]] = v;
    });
    return o;
  }

  window.Hand3D = {
    KEYS, PRESETS,
    init,
    // animate to a pose (missing keys = 0)
    setPose(p) { T = Object.assign({}, NEUTRAL, p || {}); },
    // set one value instantly (used by sliders)
    set(key, val) { T[key] = P[key] = +val; },
    get(key) { return T[key]; },
    getPose() { return clean(T); },
    setVisible(v) { visible = v; if (v) setTimeout(resize, 0); },
    setMirror(m) { if (handGroup) handGroup.scale.x = m ? -1 : 1; },
    resetView() { if (view) view.rotation.set(0, 0, 0); }
  };
})();
