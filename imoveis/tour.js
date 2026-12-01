{
/* Apartamento Moema: planta 12 x 9 m + varanda 8 x 2 m. Unidades em metros. */
const WALL_H = 2.8, T = 0.12, EYE = 1.6, R = 0.22;
const WALLS = [
  [0, 0, 0, 9], [12, 0, 12, 9], [0, 9, 12, 9], [0, 0, 1, 0], [7, 0, 12, 0],
  [0, 5, 4.5, 5], [7, 5, 12, 5],
  [4.5, 5, 4.5, 5.3], [4.5, 6.4, 4.5, 9],
  [7, 5, 7, 5.3], [7, 6.4, 7, 9],
  [4.5, 6.5, 5.25, 6.5], [6.25, 6.5, 7, 6.5],
  [0, -2, 0, 0], [8, -2, 8, 0]
];
const ROOMS = [
  { id: 'sala', n: 'Sala de estar', a: '35 m²', x0: 0, z0: 0, x1: 7, z1: 5, go: [5.6, 4.2, 0.75] },
  { id: 'cozinha', n: 'Cozinha e jantar', a: '25 m²', x0: 7, z0: 0, x1: 12, z1: 5, go: [7.6, 4.3, -0.6] },
  { id: 'varanda', n: 'Varanda gourmet', a: '16 m²', x0: 0, z0: -2, x1: 8, z1: 0, go: [6.2, -0.7, 1.35] },
  { id: 'suite', n: 'Suíte', a: '18 m²', x0: 0, z0: 5, x1: 4.5, z1: 9, go: [3.8, 5.9, 2.4] },
  { id: 'banho', n: 'Banheiro', a: '6 m²', x0: 4.5, z0: 6.5, x1: 7, z1: 9, go: [5.75, 6.9, 3.14] },
  { id: 'quarto', n: 'Quarto', a: '20 m²', x0: 7, z0: 5, x1: 12, z1: 9, go: [7.6, 5.9, -2.2] },
  { id: 'hall', n: 'Corredor', a: '4 m²', x0: 4.5, z0: 5, x1: 7, z1: 6.5, go: [5.75, 5.6, 0] }
];

/* desenho da planta na capa (SVG) */
const plan = document.getElementById('planArt');
if (plan) {
  plan.innerHTML = ROOMS.filter(r => r.id !== 'hall').map(r => `<rect class="r" x="${r.x0 + .1}" y="${r.z0 + .1}" width="${r.x1 - r.x0 - .2}" height="${r.z1 - r.z0 - .2}" rx=".15"/><text x="${(r.x0 + r.x1) / 2}" y="${(r.z0 + r.z1) / 2 + .15}">${r.n}</text>`).join('')
    + WALLS.map(w => `<path class="w" d="M${w[0]} ${w[1]}L${w[2]} ${w[3]}"/>`).join('')
    + '<path class="g" d="M0 -2H8"/><path class="g" d="M1 0H7" stroke-dasharray=".2 .15"/>';
}

const box = document.getElementById('tourBox'), canvas = document.getElementById('tourCanvas');
let started = false;

window.startTour = function () {
  if (started) return; started = true;
  document.getElementById('tourStart').classList.add('gone');
  if (!window.THREE) { document.getElementById('tourErr').hidden = false; return; }
  try { init(); } catch (e) { console.error(e); document.getElementById('tourErr').hidden = false; }
};
document.getElementById('tourGo').addEventListener('click', () => window.startTour());

function init() {
  const THREE = window.THREE;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 400);
  camera.rotation.order = 'YXZ';
  document.getElementById('hud').hidden = false;

  /* ---------- texturas geradas ---------- */
  const tex = (w, h, draw, rep) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const FLOORS = {
    oak: ['#c9a074', '#b88d61', '#d6b088'],
    walnut: ['#6e4a30', '#5d3d27', '#7d563a'],
    stone: null
  };
  const floorTex = kind => tex(1024, 1024, (g, w, h) => {
    if (kind === 'stone') {
      g.fillStyle = '#d9d6d0'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${120 + rnd() * 80 | 0},${120 + rnd() * 70 | 0},${110 + rnd() * 70 | 0},.08)`; g.fillRect(rnd() * w, rnd() * h, 3 + rnd() * 10, 2 + rnd() * 6); }
      g.strokeStyle = '#bcb7ae'; g.lineWidth = 3;
      for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * w / 2, 0); g.lineTo(i * w / 2, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 2); g.lineTo(w, i * h / 2); g.stroke(); }
      return;
    }
    const cols = FLOORS[kind], ph = h / 8;
    for (let r = 0; r < 8; r++) {
      let x = -rnd() * 400;
      while (x < w) {
        const pw = 300 + rnd() * 260;
        g.fillStyle = cols[(rnd() * 3) | 0]; g.fillRect(x, r * ph, pw, ph);
        for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(60,35,15,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const yy = r * ph + rnd() * ph; g.moveTo(x, yy); g.bezierCurveTo(x + pw * .3, yy + rnd() * 8 - 4, x + pw * .6, yy + rnd() * 8 - 4, x + pw, yy); g.stroke(); }
        g.fillStyle = 'rgba(40,25,10,.35)'; g.fillRect(x, r * ph, 2, ph);
        x += pw;
      }
      g.fillStyle = 'rgba(40,25,10,.3)'; g.fillRect(0, r * ph, w, 2);
    }
  }, [4, 3]);
  const tilesTex = tex(256, 256, (g, w, h) => { g.fillStyle = '#eef0ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9cfcd'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, [3, 3]);
  const deckTex = tex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#8a6446' : '#94704f'; g.fillRect(0, i * 32, w, 30); g.fillStyle = '#4a3322'; g.fillRect(0, i * 32 + 30, w, 2); } }, [4, 2]);
  const rugTex = tex(512, 512, (g, w, h) => { g.fillStyle = '#d8d2c6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0c3644'; g.lineWidth = 10; g.strokeRect(30, 30, w - 60, h - 60); g.strokeStyle = '#2fc7b8'; g.lineWidth = 4; g.strokeRect(54, 54, w - 108, h - 108); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .04})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } });

  /* ---------- materiais ---------- */
  const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .8, metalness: 0 }, o));
  const mat = {
    wall: M('#e9e4dc', { roughness: .95 }), floor: M('#ffffff', { map: floorTex('oak'), roughness: .55 }),
    ceil: M('#fbfbfa', { roughness: 1 }), tiles: M('#ffffff', { map: tilesTex, roughness: .3 }), deck: M('#ffffff', { map: deckTex, roughness: .7 }),
    sofa: M('#5f6f72', { roughness: 1 }), sofa2: M('#0c3644', { roughness: 1 }), wood: M('#9b6b43', { roughness: .6 }), dark: M('#22282b', { roughness: .5 }),
    white: M('#f7f7f5', { roughness: .35 }), stone: M('#e6e2da', { roughness: .25 }), metal: M('#b9bec1', { metalness: .8, roughness: .3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#cfe9ee', transparent: true, opacity: .18, roughness: .05, metalness: 0 }),
    fabric: M('#e9e4da', { roughness: 1 }), accent: M('#2fc7b8', { roughness: .7 }), green: M('#3f7a4a', { roughness: .9 }), pot: M('#c7b9a5', { roughness: .9 }),
    rug: M('#ffffff', { map: rugTex, roughness: 1 }), bed: M('#f4f1ec', { roughness: 1 }), throw: M('#c97b3d', { roughness: 1 }), tv: M('#0a0c0d', { roughness: .2, metalness: .4 })
  };
  const colliders = [];
  const add = (geo, m, x, y, z, o = {}) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    if (o.ry) mesh.rotation.y = o.ry;
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = true;
    scene.add(mesh); return mesh;
  };
  const B = (w, h, d, x, y, z, m, collide, o) => {
    const mesh = add(new THREE.BoxGeometry(w, h, d), m, x + w / 2, y + h / 2, z + d / 2, o);
    if (collide) colliders.push([x, z, x + w, z + d]);
    return mesh;
  };

  /* ---------- piso, teto, paredes ---------- */
  const floor = add(new THREE.PlaneGeometry(12, 9), mat.floor, 6, 0, 4.5, { cast: false });
  floor.rotation.x = -Math.PI / 2;
  const bath = add(new THREE.PlaneGeometry(2.5, 2.5), mat.tiles, 5.75, 0.005, 7.75, { cast: false }); bath.rotation.x = -Math.PI / 2;
  const deck = add(new THREE.PlaneGeometry(8, 2), mat.deck, 4, 0, -1, { cast: false }); deck.rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.PlaneGeometry(12, 9), mat.ceil, 6, WALL_H, 4.5); ceil.rotation.x = Math.PI / 2;
  const ceil2 = add(new THREE.PlaneGeometry(8, 2), mat.ceil, 4, WALL_H, -1); ceil2.rotation.x = Math.PI / 2;
  WALLS.forEach(([x1, z1, x2, z2]) => {
    const w = Math.abs(x2 - x1) || T, d = Math.abs(z2 - z1) || T;
    B(w + (x1 === x2 ? 0 : T), WALL_H, d + (z1 === z2 ? 0 : T), Math.min(x1, x2) - T / 2, 0, Math.min(z1, z2) - T / 2, mat.wall, true);
  });
  // vergas sobre portas
  [[4.5, 5.3, 4.5, 6.4], [7, 5.3, 7, 6.4], [5.25, 6.5, 6.25, 6.5]].forEach(([x1, z1, x2, z2]) => B(Math.abs(x2 - x1) || T, .7, Math.abs(z2 - z1) || T, Math.min(x1, x2) - (x1 === x2 ? T / 2 : 0), WALL_H - .7, Math.min(z1, z2) - (z1 === z2 ? T / 2 : 0), mat.wall));
  // portas de vidro da varanda (abertas) e guarda-corpo
  B(6, .06, .1, 1, WALL_H - .06, -.05, mat.dark);
  [1, 7].forEach(x => B(.06, WALL_H, .1, x - .03, 0, -.05, mat.dark));
  B(8, 1.1, .03, 0, 0, -2.02, mat.glass, true, { cast: false });
  B(8, .05, .08, 0, 1.1, -2.05, mat.metal);

  /* ---------- janelas (céu) ---------- */
  const skyMat = new THREE.MeshBasicMaterial({ color: '#9fd3ef', toneMapped: false });
  const win = (x, z, w, ry) => {
    const g = add(new THREE.PlaneGeometry(w, 1.5), skyMat, x, 1.65, z, { ry, cast: false });
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(w + .12, 1.62), mat.dark); fr.position.copy(g.position); fr.rotation.y = ry; fr.translateZ(-.004); scene.add(fr);
    const mull = new THREE.Mesh(new THREE.PlaneGeometry(.05, 1.5), mat.dark); mull.position.copy(g.position); mull.rotation.y = ry; mull.translateZ(.004); scene.add(mull);
  };
  win(T / 2 + .005, 2.5, 2.6, Math.PI / 2);
  win(T / 2 + .005, 7, 2, Math.PI / 2);
  win(12 - T / 2 - .005, 7, 2.4, -Math.PI / 2);
  win(10, T / 2 + .005, 2.4, 0);

  /* ---------- quadros com fotos ---------- */
  const loader = new THREE.TextureLoader();
  const art = (src, x, y, z, w, h, ry) => {
    const frame = add(new THREE.BoxGeometry(w + .08, h + .08, .04), mat.dark, x, y, z, { ry });
    const t = loader.load(src); t.encoding = THREE.sRGBEncoding;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .4 }));
    pic.position.set(x, y, z); pic.rotation.y = ry || 0; pic.translateZ(.025); scene.add(pic);
    return frame;
  };
  art('img/poltrona.jpg', 2.4, 1.7, 5 - T / 2 - .03, 1.1, .8, Math.PI);
  art('img/lounge.jpg', 3.7, 1.7, 5 - T / 2 - .03, 1.1, .8, Math.PI);
  art('img/casa-noite.jpg', 2.25, 1.75, 9 - T / 2 - .03, 1.3, .85, Math.PI);
  art('img/villa-piscina.jpg', 9.5, 1.6, 5 + T / 2 + .03, 1.2, .8, 0);

  /* ---------- mobiliário ---------- */
  const plant = (x, z, s = 1) => {
    add(new THREE.CylinderGeometry(.18 * s, .14 * s, .4 * s, 16), mat.pot, x, .2 * s, z);
    for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry((.22 + rnd() * .12) * s, 12, 10), mat.green, x + (rnd() - .5) * .3 * s, (.6 + rnd() * .5) * s, z + (rnd() - .5) * .3 * s);
    colliders.push([x - .2, z - .2, x + .2, z + .2]);
  };
  const lamp = (x, z, y = WALL_H) => {
    add(new THREE.CylinderGeometry(.006, .006, .7, 4), mat.dark, x, y - .35, z, { cast: false });
    const shade = add(new THREE.ConeGeometry(.18, .22, 20, 1, true), mat.dark, x, y - .8, z, { cast: false });
    const bulb = add(new THREE.SphereGeometry(.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe3b0' }), x, y - .88, z, { cast: false });
    bulbs.push(bulb); return shade;
  };
  const bulbs = [];

  // sala
  B(3, .01, 2.2, 1.6, 0, 1.7, mat.rug, false, { cast: false });
  B(3.2, .42, .95, 1.5, 0, 3.9, mat.sofa, true);
  B(3.2, .45, .22, 1.5, .42, 4.63, mat.sofa);
  B(.2, .62, .95, 1.5, 0, 3.9, mat.sofa); B(.2, .62, .95, 4.5, 0, 3.9, mat.sofa);
  [2.1, 2.9, 3.7].forEach(x => B(.7, .14, .7, x, .42, 3.95, mat.fabric));
  B(.4, .32, .14, 2.2, .56, 4.45, mat.accent); B(.4, .32, .14, 3.9, .56, 4.45, mat.throw);
  B(1.2, .04, .7, 2.5, .38, 2.4, mat.wood, true); [[2.55, 2.45], [3.6, 2.45], [2.55, 3.0], [3.6, 3.0]].forEach(([x, z]) => B(.05, .38, .05, x, 0, z, mat.dark));
  B(.85, .4, .85, 5.2, 0, 2.3, mat.sofa2, true); B(.85, .45, .18, 5.2, .4, 3.0, mat.sofa2);
  B(.45, .6, 2.6, .07, 0, 1.2, mat.white, true); B(.47, .03, 2.62, .06, .6, 1.19, mat.wood);
  for (let i = 0; i < 9; i++) B(.2, .22 + rnd() * .08, .05, .15, .63, 1.4 + i * .07, [mat.accent, mat.throw, mat.sofa2][i % 3]);
  add(new THREE.SphereGeometry(.13, 16, 12), mat.pot, .3, .76, 3.2);
  plant(.5, .5, 1.2); plant(6.6, 4.5, 1); plant(.5, 4.5, .9);
  lamp(3, 2.7);

  // cozinha e jantar
  B(.62, .9, 3.4, 11.32, 0, .5, mat.white, true); B(.66, .04, 3.4, 11.3, .9, .5, mat.stone);
  B(.38, .7, 3.4, 11.56, 1.6, .5, mat.white);
  B(.8, 2.1, .75, 11.15, 0, 4.15, mat.metal, true);
  B(2, .9, .8, 8.6, 0, 1.2, mat.sofa2, true); B(2.2, .05, 1, 8.5, .9, 1.1, mat.stone);
  [8.9, 9.6, 10.3].forEach(x => { add(new THREE.CylinderGeometry(.18, .18, .05, 16), mat.wood, x, .72, 2.3); add(new THREE.CylinderGeometry(.02, .02, .7, 6), mat.dark, x, .36, 2.3); });
  [9, 9.6, 10.2].forEach(x => lamp(x, 1.6));
  B(2.2, .05, 1, 8.4, .74, 3.3, mat.wood, true); [[8.45, 3.35], [10.5, 3.35], [8.45, 4.2], [10.5, 4.2]].forEach(([x, z]) => B(.05, .74, .05, x, 0, z, mat.dark));
  [[8.8, 2.8], [9.9, 2.8], [8.8, 4.35], [9.9, 4.35]].forEach(([x, z]) => { B(.45, .05, .45, x, .45, z, mat.accent); B(.45, .45, .05, x, .45, z < 4 ? z : z + .4, mat.accent); });
  add(new THREE.SphereGeometry(.12, 16, 12), M('#e8a33d'), 9.5, .9, 3.8);

  // varanda
  B(.7, .35, 1.6, 1, 0, -1.8, mat.fabric, true); B(.7, .35, .2, 1, .35, -1.8, mat.fabric);
  B(.7, .35, 1.6, 2.2, 0, -1.8, mat.fabric, true); B(.7, .35, .2, 2.2, .35, -1.8, mat.fabric);
  add(new THREE.CylinderGeometry(.35, .35, .5, 24), mat.wood, 5, .25, -1); colliders.push([4.65, -1.35, 5.35, -.65]);
  plant(7.5, -1.6, 1.3); plant(.4, -.4, 1);

  // suíte
  B(1.9, .5, 2.15, 1.3, 0, 6.8, mat.wood, true); B(1.8, .25, 2.05, 1.35, .5, 6.85, mat.bed);
  B(1.9, 1.1, .1, 1.3, 0, 8.85, mat.sofa2);
  B(1.84, .1, .9, 1.33, .74, 6.82, mat.throw);
  [1.5, 2.3].forEach(x => B(.6, .18, .35, x, .75, 8.4, mat.white));
  [.75, 3.3].forEach(x => { B(.45, .5, .4, x, 0, 8.45, mat.wood, true); add(new THREE.CylinderGeometry(.12, .16, .3, 16), M('#f3e3c2', { emissive: '#ffcf8a', emissiveIntensity: .25 }), x + .22, .66, 8.65); });
  B(2.6, 2.4, .6, .2, 0, 5.08, mat.white, true); B(.02, 2.3, .01, 1.5, .05, 5.69, mat.dark);
  B(2.2, .01, 1.4, 1.1, 0, 6.2, mat.rug, false, { cast: false });
  plant(4.1, 8.6, .8); lamp(2.25, 7.4);

  // banheiro
  B(1.4, .85, .5, 5.05, 0, 8.45, mat.white, true); B(1.45, .04, .52, 5.03, .85, 8.44, mat.stone);
  B(1.1, .8, .02, 5.2, 1.15, 8.92, M('#dfeff3', { metalness: .9, roughness: .05 }));
  add(new THREE.BoxGeometry(.4, .42, .6), mat.white, 6.6, .21, 7.4); colliders.push([6.4, 7.1, 6.95, 7.7]);
  B(.9, 2.1, .02, 4.6, 0, 7.6, mat.glass, true, { cast: false });
  add(new THREE.CylinderGeometry(.12, .12, .02, 20), mat.metal, 5.05, 2.1, 8.1);

  // quarto
  B(1.6, .45, 2.05, 10.3, 0, 6.6, mat.wood, true); B(1.5, .22, 1.95, 10.35, .45, 6.65, mat.bed);
  B(.1, 1, 2.05, 11.85, 0, 6.6, mat.sofa);
  B(.9, .1, 1.5, 10.33, .66, 6.68, mat.accent);
  B(1.4, .04, .6, 7.6, .74, 8.3, mat.wood, true); [[7.62, 8.32], [8.95, 8.32]].forEach(([x, z]) => B(.04, .74, .55, x, 0, z, mat.dark));
  B(.5, .45, .5, 8.1, 0, 7.6, mat.dark, true); B(.5, .5, .06, 8.1, .45, 7.6, mat.dark);
  B(.25, .35, .02, 8.0, .9, 8.85, M('#20292d', { emissive: '#1a5b66', emissiveIntensity: .6 }));
  B(1.8, .02, .3, 7.6, 1.5, 8.6, mat.wood); for (let i = 0; i < 7; i++) B(.05, .26, .2, 7.7 + i * .12, 1.52, 8.65, [mat.throw, mat.accent, mat.sofa2][i % 3]);
  plant(11.5, 5.5, .9); lamp(9.5, 7);

  /* ---------- cidade lá fora ---------- */
  const city = new THREE.Group(); scene.add(city);
  const bMats = [M('#c9d3d8'), M('#aebcc3'), M('#dfe5e8'), M('#94a5ad')];
  const winTex = tex(64, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 10) for (let x = 4; x < w; x += 10) { g.fillStyle = rnd() > .55 ? '#ffd27a' : '#1d2a33'; g.fillRect(x, y, 6, 6); } }, [2, 3]);
  const nightWin = new THREE.MeshBasicMaterial({ map: winTex, color: '#ffffff' });
  const buildings = [];
  for (let i = 0; i < 120; i++) {
    const a = rnd() * Math.PI * 2, d = 40 + rnd() * 120;
    const x = 6 + Math.cos(a) * d, z = 4 + Math.sin(a) * d, w = 4 + rnd() * 10, h = 10 + rnd() * 50;
    const mb = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * (.6 + rnd() * .8)), bMats[i % 4]);
    mb.position.set(x, -40 + h / 2, z); city.add(mb); buildings.push(mb);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), M('#7d8f7a')); ground.rotation.x = -Math.PI / 2; ground.position.y = -40; city.add(ground);
  // parque (verde)
  for (let i = 0; i < 80; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd() * 2, 8, 6), mat.green); t.position.set(-10 + rnd() * 50, -39, -40 - rnd() * 40); city.add(t); }

  /* ---------- luz e céu ---------- */
  const hemi = new THREE.HemisphereLight('#dff1ff', '#8a6f52', .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1d6', 2);
  sun.position.set(-6, 14, -14); sun.target.position.set(6, 0, 4);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
  sun.shadow.bias = -.0005; scene.add(sun, sun.target);
  const amb = new THREE.AmbientLight('#ffffff', .12); scene.add(amb);
  const inner = [[3, 2.7], [9.5, 2.5], [2.3, 7], [9.5, 7], [5.7, 7.7], [4, -1]].map(([x, z]) => { const l = new THREE.PointLight('#ffd6a0', 0, 9, 2); l.position.set(x, 2.3, z); scene.add(l); return l; });
  const skyU = { top: { value: new THREE.Color('#5aa6d6') }, bot: { value: new THREE.Color('#e7f3f7') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 p;void main(){gl_FragColor=vec4(mix(bot,top,smoothstep(-.15,.6,p.y)),1.);}'
  }));
  scene.add(sky);
  scene.fog = new THREE.Fog('#dceef5', 60, 260);

  let night = false;
  const setNight = on => {
    night = on;
    skyU.top.value.set(on ? '#060d1f' : '#5aa6d6'); skyU.bot.value.set(on ? '#1b2a4a' : '#e7f3f7');
    scene.fog.color.set(on ? '#0b1426' : '#dceef5');
    skyMat.color.set(on ? '#14213b' : '#9fd3ef');
    sun.intensity = on ? 0 : 2; hemi.intensity = on ? .1 : .5; amb.intensity = on ? .05 : .12;
    inner.forEach(l => l.intensity = on ? 1.4 : 0);
    bulbs.forEach(b => b.material.color.set(on ? '#ffd28a' : '#fff4e0'));
    buildings.forEach((b, i) => b.material = on ? (i % 3 ? nightWin : bMats[3]) : bMats[i % 4]);
    renderer.toneMappingExposure = on ? 1.2 : .92;
    document.getElementById('tNight').classList.toggle('on', on);
    document.getElementById('tNight').textContent = on ? 'Dia' : 'Noite';
  };

  /* ---------- câmera + controles ---------- */
  const cam = { x: 5.6, z: 4.2, yaw: .75, pitch: -.05 };
  let tween = null, walkTo = null, auto = false, autoI = 0, autoT = 0;
  const keys = {};
  const joy = { x: 0, y: 0 };
  const blocked = (x, z) => {
    if (x < R || x > 12 - R || z < -2 + R || z > 9 - R) return true;
    if (z < 0 && x > 8 - R) return true;
    if (z > -R && z < R && !(x > 1 + R && x < 7 - R)) return true;
    for (const c of colliders) if (x > c[0] - R && x < c[2] + R && z > c[1] - R && z < c[3] + R) return true;
    return false;
  };
  const move = (dx, dz) => {
    if (!blocked(cam.x + dx, cam.z)) cam.x += dx;
    if (!blocked(cam.x, cam.z + dz)) cam.z += dz;
  };
  const roomAt = (x, z) => ROOMS.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) || ROOMS[0];
  const goRoom = (r, dur = 1400) => {
    walkTo = null;
    let dy = r.go[2] - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    tween = { from: { ...cam }, to: { x: r.go[0], z: r.go[1], yaw: cam.yaw + dy, pitch: -.05 }, t0: performance.now(), dur };
  };
  addEventListener('keydown', e => {
    if (!inView || e.target.closest('input,select,textarea')) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
      keys[k] = true; stopAuto(); tween = null; walkTo = null;
      if (k.startsWith('arrow')) e.preventDefault();
      hint.classList.add('fade');
    }
  });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

  // arrastar para olhar / clicar no chão para andar
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); stopAuto(); });
  canvas.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const s = e.pointerType === 'touch' ? .006 : .0042;
    cam.yaw += (e.clientX - drag.x) * s; cam.pitch = Math.max(-1.1, Math.min(1.1, cam.pitch + (e.clientY - drag.y) * s));
    drag.x = e.clientX; drag.y = e.clientY; tween = null;
  });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  canvas.addEventListener('pointerup', e => {
    if (!drag) return;
    const moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy); drag = null;
    if (moved > 6) return;
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([floor, deck, bath])[0];
    if (hit && !blocked(hit.point.x, hit.point.z)) { walkTo = { x: hit.point.x, z: hit.point.z }; tween = null; marker.position.set(hit.point.x, .02, hit.point.z); marker.visible = true; marker.scale.setScalar(.2); }
  });
  canvas.addEventListener('pointercancel', () => drag = null);
  const marker = add(new THREE.RingGeometry(.18, .26, 32), new THREE.MeshBasicMaterial({ color: '#2fc7b8', transparent: true, opacity: .9 }), 0, .02, 0, { cast: false });
  marker.rotation.x = -Math.PI / 2; marker.visible = false;

  // joystick (toque)
  const joyEl = document.getElementById('joy'), knob = document.getElementById('joyKnob');
  let jid = null;
  const joyMove = e => {
    const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), max = r.width / 2 - 10;
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / max; joy.y = dy / max;
  };
  joyEl.addEventListener('pointerdown', e => { jid = e.pointerId; joyEl.setPointerCapture(jid); joyMove(e); stopAuto(); tween = null; walkTo = null; });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === jid) joyMove(e); });
  const joyEnd = () => { jid = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);

  /* ---------- HUD ---------- */
  const hint = document.getElementById('keysHint');
  setTimeout(() => hint.classList.add('fade'), 7000);
  const hudRooms = document.getElementById('hudRooms');
  hudRooms.innerHTML = ROOMS.filter(r => r.id !== 'hall').map(r => `<button data-r="${r.id}">${r.n}</button>`).join('');
  hudRooms.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stopAuto(); goRoom(ROOMS.find(r => r.id === b.dataset.r)); } });
  const autoBtn = document.getElementById('tAuto');
  const stopAuto = () => { if (auto) { auto = false; autoBtn.classList.remove('on'); autoBtn.textContent = '▶ Tour automático'; } };
  autoBtn.addEventListener('click', () => {
    if (auto) return stopAuto();
    auto = true; autoBtn.classList.add('on'); autoBtn.textContent = '❚❚ Pausar tour';
    autoI = 0; autoT = performance.now(); goRoom(AUTO[0], 1800);
  });
  const AUTO = ['sala', 'varanda', 'sala', 'cozinha', 'hall', 'quarto', 'hall', 'banho', 'hall', 'suite', 'hall'].map(id => ROOMS.find(r => r.id === id));
  document.getElementById('tNight').addEventListener('click', () => setNight(!night));
  document.getElementById('tFloor').addEventListener('change', e => { const old = mat.floor.map; mat.floor.map = floorTex(e.target.value); mat.floor.needsUpdate = true; old.dispose(); window.atriumToast && window.atriumToast('Piso trocado: ' + e.target.selectedOptions[0].text); });
  document.getElementById('tFull').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else (box.requestFullscreen || box.webkitRequestFullscreen || (() => {})).call(box); });

  const mm = document.getElementById('minimap'), mg = mm.getContext('2d');
  const MS = 17, MX = 18, MY = 40;
  const toMap = (x, z) => [MX + x * MS, MY + z * MS];
  mm.addEventListener('click', e => {
    const r = mm.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * mm.width - MX) / MS, z = ((e.clientY - r.top) / r.height * mm.height - MY) / MS;
    if (!blocked(x, z)) { stopAuto(); walkTo = null; tween = { from: { ...cam }, to: { x, z, yaw: cam.yaw, pitch: cam.pitch }, t0: performance.now(), dur: 900 }; }
  });
  const drawMap = cur => {
    mg.clearRect(0, 0, mm.width, mm.height);
    ROOMS.forEach(r => { const [a, b] = toMap(r.x0, r.z0); mg.fillStyle = r === cur ? 'rgba(47,199,184,.35)' : 'rgba(255,255,255,.06)'; mg.fillRect(a, b, (r.x1 - r.x0) * MS, (r.z1 - r.z0) * MS); });
    mg.strokeStyle = '#eaf4f4'; mg.lineWidth = 2.5; mg.lineCap = 'square';
    WALLS.forEach(([x1, z1, x2, z2]) => { mg.beginPath(); mg.moveTo(...toMap(x1, z1)); mg.lineTo(...toMap(x2, z2)); mg.stroke(); });
    mg.strokeStyle = '#2fc7b8'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(...toMap(0, -2)); mg.lineTo(...toMap(8, -2)); mg.stroke();
    const [px, pz] = toMap(cam.x, cam.z);
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    const ang = Math.atan2(fz, fx);
    const grd = mg.createRadialGradient(px, pz, 2, px, pz, 46); grd.addColorStop(0, 'rgba(47,199,184,.55)'); grd.addColorStop(1, 'rgba(47,199,184,0)');
    mg.fillStyle = grd; mg.beginPath(); mg.moveTo(px, pz); mg.arc(px, pz, 46, ang - .6, ang + .6); mg.closePath(); mg.fill();
    mg.fillStyle = '#fff'; mg.beginPath(); mg.arc(px, pz, 5, 0, 7); mg.fill();
    mg.fillStyle = '#2fc7b8'; mg.beginPath(); mg.arc(px, pz, 3, 0, 7); mg.fill();
  };

  /* ---------- loop ---------- */
  let inView = true, curRoom = null, last = performance.now(), bob = 0;
  new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { threshold: .1 }).observe(box);
  const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 600 ? 80 : 72; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(box); resize();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const hudRoom = document.getElementById('hudRoom'), hudArea = document.getElementById('hudArea'), hudBox = hudRoom.parentElement;

  const frame = now => {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!inView) return;
    let moving = false;
    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.dur), e = ease(k);
      ['x', 'z', 'yaw', 'pitch'].forEach(p => cam[p] = tween.from[p] + (tween.to[p] - tween.from[p]) * e);
      moving = k < 1; if (k >= 1) tween = null;
    } else {
      const sp = (keys.shift ? 3.4 : 1.9) * dt;
      let f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - joy.y;
      let s = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + joy.x;
      if (keys.arrowleft) cam.yaw += 1.8 * dt;
      if (keys.arrowright) cam.yaw -= 1.8 * dt;
      if (walkTo) {
        const dx = walkTo.x - cam.x, dz = walkTo.z - cam.z, d = Math.hypot(dx, dz);
        if (d < .08) { walkTo = null; marker.visible = false; }
        else {
          const target = Math.atan2(-dx, -dz); let dy = target - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy * Math.min(1, dt * 4);
          const st = Math.min(d, 2.2 * dt), ox = cam.x, oz = cam.z; move(dx / d * st, dz / d * st);
          if (Math.hypot(cam.x - ox, cam.z - oz) < st * .2) { walkTo = null; marker.visible = false; }
          moving = true;
        }
      }
      if (f || s) {
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = -fz, rz = fx;
        const len = Math.hypot(f, s) || 1, k = Math.min(1, len);
        move((fx * f + rx * s) / len * sp * k, (fz * f + rz * s) / len * sp * k);
        moving = true;
      }
    }
    if (auto && !tween && now - autoT > 4200) { autoI = (autoI + 1) % AUTO.length; autoT = now; goRoom(AUTO[autoI], 2000); }
    if (auto && !tween) cam.yaw += dt * .12;
    bob = moving ? bob + dt * 9 : bob * .9;
    camera.position.set(cam.x, EYE + Math.sin(bob) * .025, cam.z);
    camera.rotation.set(cam.pitch, cam.yaw, 0);
    if (marker.visible) { marker.scale.setScalar(Math.min(1, marker.scale.x + dt * 4)); marker.material.opacity = .6 + Math.sin(now / 150) * .3; }
    const r = roomAt(cam.x, cam.z);
    if (r !== curRoom) {
      curRoom = r; hudRoom.textContent = r.n; hudArea.textContent = r.a;
      hudBox.classList.remove('flash'); void hudBox.offsetWidth; hudBox.classList.add('flash');
      [...hudRooms.children].forEach(b => b.classList.toggle('on', b.dataset.r === r.id));
    }
    drawMap(r);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
}
}
