import {
  AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, Color, ConeGeometry,
  Curve, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Points, Quaternion, RepeatWrapping, Scene, ShaderMaterial,
  SphereGeometry, TextureLoader, TubeGeometry, Vector3, WebGLRenderer, type Texture,
} from 'three';

export interface GlobeOptions {
  /** Render one composed frame and stop (prefers-reduced-motion, still renders). */
  still?: boolean;
  /** Longitude / latitude facing the camera at start. */
  lon?: number;
  lat?: number;
  /** World units that must fit in the shorter canvas side. 2.9 shows the globe with its orbits. */
  extent?: number;
  /** Shift of the globe centre, in world units. */
  offset?: [number, number];
  /** Clock start in seconds, so a still can be composed. */
  time?: number;
  orbits?: boolean;
  texture?: string;
  onReady?: () => void;
}

const RAD = Math.PI / 180;
const UP = new Vector3(0, 1, 0);

/** Matches the UV layout of three's SphereGeometry, so points land on the texture's geography. */
function toVector(lat: number, lon: number, r = 1) {
  const theta = (90 - lat) * RAD;
  const phi = (lon + 180) * RAD;
  return new Vector3(-Math.cos(phi) * Math.sin(theta) * r, Math.cos(theta) * r, Math.sin(phi) * Math.sin(theta) * r);
}

/** Illustrative commercial centres. These are not Paratus offices. */
const PLACES = {
  lagos: [6.5, 3.4], london: [51.5, -0.1], newYork: [40.7, -74], dubai: [25.2, 55.3], johannesburg: [-26.2, 28],
  nairobi: [-1.3, 36.8], cairo: [30, 31.2], saoPaulo: [-23.5, -46.6], mumbai: [19, 72.8], singapore: [1.35, 103.8],
  hongKong: [22.3, 114.2], tokyo: [35.7, 139.7], sydney: [-33.9, 151.2], frankfurt: [50.1, 8.7], toronto: [43.7, -79.4],
  sanFrancisco: [37.8, -122.4], accra: [5.6, -0.2], dakar: [14.7, -17.5], istanbul: [41, 29], mexicoCity: [19.4, -99.1],
} as const;
type Place = keyof typeof PLACES;

const ROUTES: [Place, Place][] = [
  ['lagos', 'london'], ['newYork', 'lagos'], ['lagos', 'dubai'], ['johannesburg', 'lagos'], ['lagos', 'saoPaulo'],
  ['london', 'newYork'], ['dubai', 'singapore'], ['frankfurt', 'dubai'], ['mumbai', 'nairobi'], ['hongKong', 'mumbai'],
  ['singapore', 'sydney'], ['tokyo', 'hongKong'], ['toronto', 'frankfurt'], ['sanFrancisco', 'tokyo'], ['saoPaulo', 'newYork'],
  ['cairo', 'johannesburg'], ['dakar', 'cairo'], ['istanbul', 'accra'], ['mexicoCity', 'dakar'], ['sydney', 'sanFrancisco'],
  ['nairobi', 'cairo'], ['lagos', 'mumbai'],
];

class ArcCurve extends Curve<Vector3> {
  private angle: number;
  private lift: number;
  constructor(private a: Vector3, private b: Vector3) {
    super();
    this.angle = a.angleTo(b);
    this.lift = 0.03 + 0.17 * this.angle;
  }
  getPoint(t: number, target = new Vector3()) {
    const s = Math.sin(this.angle);
    const ka = Math.sin((1 - t) * this.angle) / s;
    const kb = Math.sin(t * this.angle) / s;
    const height = 1.002 + this.lift * Math.sin(Math.PI * t);
    return target.copy(this.a).multiplyScalar(ka).addScaledVector(this.b, kb).setLength(height);
  }
}

class RingCurve extends Curve<Vector3> {
  constructor(private r: number, private squash: number) { super(); }
  getPoint(t: number, target = new Vector3()) {
    const a = t * Math.PI * 2;
    return target.set(Math.cos(a) * this.r, 0, Math.sin(a) * this.r * this.squash);
  }
}

interface Traveller {
  curve: Curve<Vector3>;
  parent: Group;
  speed: number;
  phase: number;
  loop: boolean;
  size: number;
  uniform?: { value: number };
}

const trailVertex = `varying float vT; void main(){ vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

const arcFragment = `
  uniform float uHead; uniform vec3 uColor; varying float vT;
  void main(){
    float d = uHead - vT;
    float trail = d > 0. ? exp(-d * 5.5) : 0.;
    float ends = smoothstep(0., .04, vT) * smoothstep(1., .96, vT);
    vec3 c = mix(uColor, vec3(1., .82, .78), trail * trail * .75);
    gl_FragColor = vec4(c, (.2 + trail * .8) * ends);
  }`;

const orbitFragment = `
  uniform float uHead; uniform vec3 uColor; uniform float uCount; varying float vT;
  void main(){
    float d = fract((uHead - vT) * uCount);
    float trail = exp(-d * 5.);
    vec3 c = mix(uColor, vec3(1., .8, .76), trail * trail * .6);
    gl_FragColor = vec4(c, .13 + trail * .62);
  }`;

export async function createGlobe(canvas: HTMLCanvasElement, options: GlobeOptions = {}) {
  const {
    still = false, lon = 14, lat = 14, extent = 2.9, offset = [0, 0], time: startTime = 0,
    orbits = true, texture = '/globe/earth.webp', onReady,
  } = options;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  let earth: Texture;
  try {
    earth = await new TextureLoader().loadAsync(texture);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  earth.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  earth.wrapS = RepeatWrapping; // avoids a seam in the relief lookup

  const red = new Color().setStyle('#ff2a24', '');
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 30);
  const rig = new Group(); // pointer parallax
  const spin = new Group(); // daily rotation
  rig.position.set(offset[0], offset[1], 0);
  rig.add(spin);
  scene.add(rig);

  /* Earth ------------------------------------------------------------- */
  spin.add(new Mesh(
    new SphereGeometry(1, small ? 64 : 96, small ? 48 : 72),
    new ShaderMaterial({
      uniforms: { uMap: { value: earth } },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN; varying vec3 vEast; varying vec3 vNorth; varying vec3 vView;
        void main(){
          vUv = uv;
          vec3 e = normalize(cross(vec3(0.,1.,0.), position) + vec3(1e-5));
          vN = normalMatrix * normal; vEast = normalMatrix * e; vNorth = normalMatrix * cross(normal, e);
          vec4 mv = modelViewMatrix * vec4(position, 1.); vView = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec2 vUv; varying vec3 vN; varying vec3 vEast; varying vec3 vNorth; varying vec3 vView;
        void main(){
          vec3 m = texture2D(uMap, vUv).rgb;
          vec2 e = vec2(1./1400., 1./700.);
          float dx = texture2D(uMap, vUv + vec2(e.x,0.)).b - texture2D(uMap, vUv - vec2(e.x,0.)).b;
          float dy = texture2D(uMap, vUv + vec2(0.,e.y)).b - texture2D(uMap, vUv - vec2(0.,e.y)).b;
          float land = smoothstep(.35, .65, m.g);
          vec3 v = normalize(vView);
          vec3 flatN = normalize(vN);
          vec3 n = normalize(flatN - land * 3.2 * (dx * vEast + dy * vNorth));
          vec3 key = normalize(vec3(-.55, .6, .62));
          vec3 rim = normalize(vec3(.9, -.15, -.1));
          float diff = max(dot(n, key), 0.);
          float back = max(dot(n, rim), 0.);
          vec3 sea = vec3(.028, .010, .014) + vec3(.078, .014, .016) * diff;
          sea += vec3(.58, .10, .08) * pow(max(dot(reflect(-key, flatN), v), 0.), 26.) * .32;
          vec3 ground = mix(vec3(.23, .045, .042), vec3(.58, .23, .20), smoothstep(.02, .6, m.b));
          vec3 c = mix(sea, ground * (.2 + 1.15 * diff), land);
          c += vec3(.60, .03, .03) * back * (.25 + .5 * land);
          // thin luminous coastline
          float coast = 1. - abs(m.g - .5) * 2.;
          c += vec3(.80, .09, .07) * smoothstep(.2, 1., coast) * .38;
          c += vec3(1., .36, .27) * smoothstep(.2, .75, m.r) * land * 1.25;
          float f = pow(1. - max(dot(flatN, v), 0.), 3.2);
          c += vec3(.98, .05, .04) * f * .6;
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  ));

  /* Atmosphere -------------------------------------------------------- */
  const atmosphere = new Mesh(
    new SphereGeometry(1.2, 64, 48),
    new ShaderMaterial({
      side: BackSide, transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalMatrix * normal; vec4 mv = modelViewMatrix * vec4(position,1.); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){
        float d = max(dot(normalize(-vN), normalize(vV)), 0.);
        float side = .55 + .45 * smoothstep(-.6, .8, dot(normalize(vN), normalize(vec3(.8,.25,0.))));
        gl_FragColor = vec4(.92, .04, .04, pow(d / .56, 4.6) * .36 * side); }`,
    }),
  );
  rig.add(atmosphere);

  /* Graticule --------------------------------------------------------- */
  const grid: number[] = [];
  const segment = (a: Vector3, b: Vector3) => grid.push(a.x, a.y, a.z, b.x, b.y, b.z);
  for (let la = -75; la <= 75; la += 15) for (let lo = -180; lo < 180; lo += 3) segment(toVector(la, lo, 1.003), toVector(la, lo + 3, 1.003));
  for (let lo = -180; lo < 180; lo += 15) for (let la = -75; la < 75; la += 3) segment(toVector(la, lo, 1.003), toVector(la + 3, lo, 1.003));
  const gridGeometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(grid), 3));
  spin.add(new LineSegments(gridGeometry, new LineBasicMaterial({ color: red, transparent: true, opacity: 0.17, depthWrite: false })));

  /* Land particles, sampled from the land mask ------------------------ */
  const mask = document.createElement('canvas');
  mask.width = 720; mask.height = 360;
  const context = mask.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(earth.image as CanvasImageSource, 0, 0, 720, 360);
  const pixels = context.getImageData(0, 0, 720, 360).data;
  const dots: number[] = [];
  const seeds: number[] = [];
  const total = small ? 15000 : 30000;
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total;
    const la = Math.asin(y) / RAD;
    if (la < -60) continue;
    const lo = ((i * 137.50776405) % 360) - 180;
    const px = (Math.floor(((90 - la) / 180) * 360) * 720 + Math.floor(((lo + 180) / 360) * 720)) * 4;
    if (pixels[px + 1] < 128) continue;
    const p = toVector(la, lo, 1.0045);
    dots.push(p.x, p.y, p.z);
    seeds.push(Math.random(), pixels[px] / 255);
  }
  const clock = { value: startTime };
  const scale = { value: 1 };
  const dotGeometry = new BufferGeometry()
    .setAttribute('position', new BufferAttribute(new Float32Array(dots), 3))
    .setAttribute('seed', new BufferAttribute(new Float32Array(seeds), 2));
  spin.add(new Points(dotGeometry, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: clock, uScale: scale },
    vertexShader: `attribute vec2 seed; uniform float uTime; uniform float uScale; varying float vA; varying float vHot;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.);
        float facing = dot(normalize(normalMatrix * position), normalize(-mv.xyz));
        float tw = .5 + .5 * sin(uTime * (.4 + seed.x) + seed.x * 40.);
        vHot = smoothstep(.3, .8, seed.y);
        vA = smoothstep(0., .45, facing) * (.26 + .3 * tw * step(.7, seed.x) + .5 * vHot);
        gl_PointSize = uScale * (.0072 + .005 * vHot); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; varying float vHot; void main(){ float d = length(gl_PointCoord - .5);
        gl_FragColor = vec4(mix(vec3(1.,.17,.14), vec3(1.,.66,.56), vHot), vA * smoothstep(.5, .28, d)); }`,
  })));

  /* Drifting dust ----------------------------------------------------- */
  const dust: number[] = [];
  for (let i = 0; i < (small ? 110 : 240); i++) {
    const p = new Vector3().randomDirection().multiplyScalar(1.2 + Math.random() * 0.9);
    dust.push(p.x, p.y, p.z);
  }
  const dustPoints = new Points(
    new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(dust), 3)),
    new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uScale: scale, uTime: clock },
      vertexShader: `uniform float uScale; uniform float uTime; varying float vA; void main(){ vA = .18 + .28 * (.5 + .5 * sin(uTime * .5 + position.x * 30.)); gl_PointSize = uScale * .0085; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(1.,.28,.24, vA * smoothstep(.5,.1,length(gl_PointCoord-.5))); }`,
    }),
  );
  rig.add(dustPoints);

  /* Connection points: a bright core with a slow expanding ring ------- */
  const names = Object.keys(PLACES) as Place[];
  const phases = new Float32Array(names.map((n, i) => (n === 'lagos' ? 0 : (i * 0.37) % 1)));
  const sizes = new Float32Array(names.map((n) => (n === 'lagos' ? 1.7 : 1)));
  const markerGeometry = new PlaneGeometry(0.13, 0.13);
  markerGeometry.setAttribute('phase', new InstancedBufferAttribute(phases, 1));
  const markers = new InstancedMesh(markerGeometry, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: clock },
    vertexShader: `attribute float phase; varying vec2 vP; varying float vPhase; void main(){ vP = uv * 2. - 1.; vPhase = phase; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float uTime; varying vec2 vP; varying float vPhase; void main(){
      float r = length(vP); float t = fract(uTime * .26 + vPhase);
      float ring = smoothstep(.07, .0, abs(r - t * .92)) * (1. - t) * .75;
      float core = smoothstep(.17, .09, r); float halo = exp(-r * 5.5) * .7 * smoothstep(1., .6, r);
      gl_FragColor = vec4(mix(vec3(1.,.15,.12), vec3(1.,.93,.9), core), clamp(core + halo + ring, 0., 1.)); }`,
  }), names.length);
  const matrix = new Matrix4();
  const quaternion = new Quaternion();
  const forward = new Vector3(0, 0, 1);
  names.forEach((name, i) => {
    const p = toVector(PLACES[name][0], PLACES[name][1], 1.008);
    quaternion.setFromUnitVectors(forward, p.clone().normalize());
    markers.setMatrixAt(i, matrix.compose(p, quaternion, new Vector3().setScalar(sizes[i])));
  });
  markers.frustumCulled = false;
  spin.add(markers);

  /* Curved routes and orbits, each carrying directional arrows -------- */
  const travellers: Traveller[] = [];
  const trailMaterial = (fragmentShader: string, extra = {}) => new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uHead: { value: 0 }, uColor: { value: red }, ...extra },
    vertexShader: trailVertex, fragmentShader,
  });
  (small ? ROUTES.slice(0, 16) : ROUTES).forEach(([from, to], i) => {
    const a = toVector(...(PLACES[from] as unknown as [number, number]));
    const b = toVector(...(PLACES[to] as unknown as [number, number]));
    const curve = new ArcCurve(a, b);
    const material = trailMaterial(arcFragment);
    spin.add(new Mesh(new TubeGeometry(curve, 72, 0.0024, 5), material));
    travellers.push({
      curve, parent: spin, loop: false, size: 1, uniform: material.uniforms.uHead as { value: number },
      speed: 0.13 / (0.5 + a.angleTo(b) * 0.55), phase: (i * 0.618) % 1,
    });
  });

  const rings: Group[] = [];
  if (orbits) {
    // radius, squash, tilt x, tilt z, speed (sign = direction), arrows
    const specs = [
      [1.2, 1, 0.34, 0.42, 0.030, 3], [1.3, 0.97, -0.5, -0.36, -0.024, 2],
      [1.39, 1, 0.2, -0.86, 0.019, 3], [1.48, 0.98, 0.52, 0.12, -0.016, 2],
    ];
    specs.forEach(([r, squash, tx, tz, speed, count], i) => {
      const group = new Group();
      group.rotation.set(tx, i * 1.3, tz, 'ZXY');
      const curve = new RingCurve(r, squash);
      const material = trailMaterial(orbitFragment, { uCount: { value: count } });
      const mesh = new Mesh(new TubeGeometry(curve, 220, 0.0021, 5, false), material);
      // For a reversed orbit, mirror the parameter so the trail follows its arrow.
      if (speed < 0) {
        const uv = mesh.geometry.attributes.uv as BufferAttribute;
        for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - uv.getX(k));
      }
      group.add(mesh);
      rig.add(group);
      rings.push(group);
      for (let k = 0; k < count; k++) {
        travellers.push({ curve, parent: group, loop: true, size: 1.25, speed, phase: k / count, uniform: material.uniforms.uHead as { value: number } });
      }
    });
  }

  const arrows = new InstancedMesh(
    new ConeGeometry(0.0115, 0.042, 10).translate(0, 0.012, 0),
    new MeshBasicMaterial({ color: new Color().setStyle('#ffe3de', ''), toneMapped: false }),
    travellers.length,
  );
  arrows.instanceMatrix.setUsage(DynamicDrawUsage);
  arrows.frustumCulled = false;
  scene.add(arrows);

  const point = new Vector3();
  const tangent = new Vector3();
  const size = new Vector3();
  const local = new Matrix4();
  const heading = new Vector3();
  function placeArrows(t: number) {
    travellers.forEach((traveller, i) => {
      const { curve, parent, loop, speed, phase, uniform } = traveller;
      let visible = 1;
      let u: number;
      if (loop) {
        const progress = (((t * Math.abs(speed) + phase) % 1) + 1) % 1;
        u = speed < 0 ? 1 - progress : progress;
        if (phase === 0 && uniform) uniform.value = progress;
      } else {
        // Run a little past the end so each trail fades before the next departure.
        const head = ((t * speed + phase) % 1) * 1.45;
        if (uniform) uniform.value = head;
        u = Math.min(head, 1);
        visible = Math.min(1, u * 9) * Math.max(0, Math.min(1, (1 - u) * 9));
      }
      curve.getPoint(u, point);
      // Finite differences: exact enough, and cheaper than arc-length tables.
      const ahead = Math.min(1, u + 0.004);
      const behind = Math.max(0, u - 0.004);
      curve.getPoint(ahead, tangent).sub(curve.getPoint(behind, size)).normalize();
      if (loop && speed < 0) tangent.negate();
      // An arrow flying straight at the viewer reads as a blob, so let it recede.
      heading.copy(tangent).transformDirection(parent.matrixWorld);
      visible *= 1 - Math.min(1, Math.max(0, (Math.abs(heading.z) - 0.72) / 0.2));
      quaternion.setFromUnitVectors(UP, tangent);
      local.compose(point, quaternion, size.setScalar(Math.max(visible, 0.0001) * traveller.size));
      arrows.setMatrixAt(i, matrix.multiplyMatrices(parent.matrixWorld, local));
    });
    arrows.instanceMatrix.needsUpdate = true;
  }

  /* Interaction ------------------------------------------------------- */
  const abort = new AbortController();
  const { signal } = abort;
  let targetX = 0, targetY = 0, tiltX = 0, tiltY = 0;
  let yaw = -(lon + 90) * RAD;
  let velocity = 0;
  let dragX: number | null = null;
  if (!still) {
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      targetY = (event.clientX / window.innerWidth - 0.5) * 0.26;
      targetX = (event.clientY / window.innerHeight - 0.5) * 0.18;
    }, { signal, passive: true });
    canvas.addEventListener('pointerdown', (event) => { dragX = event.clientX; canvas.setPointerCapture(event.pointerId); }, { signal });
    canvas.addEventListener('pointermove', (event) => {
      if (dragX === null) return;
      velocity = (event.clientX - dragX) * 0.0042;
      yaw += velocity;
      dragX = event.clientX;
    }, { signal });
    for (const type of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(type, () => { dragX = null; }, { signal });
  }

  /* Sizing ------------------------------------------------------------ */
  let ratio = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
  function resize() {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const half = Math.tan((camera.fov * RAD) / 2);
    camera.position.z = extent / 2 / (half * Math.min(1, camera.aspect));
    camera.updateProjectionMatrix();
    scale.value = (height * ratio) / (2 * half * camera.position.z);
    if (still) draw(0);
  }

  function draw(delta: number) {
    clock.value += delta;
    const t = clock.value;
    if (dragX === null) {
      velocity *= Math.exp(-delta * 2.6);
      yaw += delta * 0.055 + velocity * delta * 30;
    }
    const ease = 1 - Math.exp(-delta * 2.4);
    tiltX += (targetX - tiltX) * ease;
    tiltY += (targetY - tiltY) * ease;
    rig.rotation.set(lat * RAD + tiltX, tiltY, -0.1);
    spin.rotation.y = yaw;
    dustPoints.rotation.y = t * 0.012;
    rings.forEach((ring, i) => { ring.rotation.y = i * 1.3 + t * 0.018 * (i % 2 ? -1 : 1); });
    scene.updateMatrixWorld();
    placeArrows(t);
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  /* Loop: runs only while on screen, and lowers resolution on slow GPUs */
  let frame = 0;
  let last = 0;
  let onScreen = true;
  let paused = false;
  let slow = 0;
  let samples = 0;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = (now - last) / 1000;
    last = now;
    draw(Math.min(elapsed, 0.05));
    if (elapsed < 0.2 && ratio > 1) {
      slow += elapsed;
      if (++samples === 60) {
        if (slow / samples > 0.024) { ratio = Math.max(1, ratio - 0.35); resize(); }
        slow = 0; samples = 0;
      }
    }
  }
  function update() {
    const run = !still && !paused && onScreen && !document.hidden;
    if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
  }
  const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); });
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', update, { signal });
  draw(0);
  update();
  onReady?.();

  return {
    setPaused(value: boolean) { paused = value; update(); },
    destroy() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      abort.abort();
      observer.disconnect();
      visibility.disconnect();
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof Points || object instanceof LineSegments) {
          object.geometry.dispose();
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((m) => m.dispose());
        }
      });
      earth.dispose();
      renderer.dispose();
    },
  };
}
