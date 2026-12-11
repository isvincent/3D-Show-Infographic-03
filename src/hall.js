import * as T from 'three';
import { OrbitControls } from '../vendor/three/OrbitControls.js';

const violet = 0xa27bff;
const cyan = 0x53dcff;
const gold = 0xffbe7d;
const yAxis = new T.Vector3(0, 1, 0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const standard = (color, metalness = .3, roughness = .49) => new T.MeshStandardMaterial({ color, metalness, roughness });
const lightStrip = color => new T.MeshBasicMaterial({ color, toneMapped: false });
const glass = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, side: T.DoubleSide, depthWrite: false, toneMapped: false });
const hull = standard(0x383b57, .56);
const graphite = standard(0x181b2e, .56);
const alloy = standard(0x737898, .55);

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new T.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
function box(parent, w, h, d, mat, x, y, z) {
  return mesh(parent, new T.BoxGeometry(w, h, d), mat, x, y, z);
}
function cylinder(parent, rt, rb, h, depth, mat, x, y, z) {
  return mesh(parent, new T.CylinderGeometry(rt, rb, h, depth), mat, x, y, z);
}
function ring(parent, radius, thickness, color, x, y, z, arc = Math.PI * 2) {
  const tube = mesh(parent, new T.TorusGeometry(radius, thickness, 7, 90, arc), color, x, y, z);
  tube.rotation.x = -Math.PI / 2;
  return tube;
}
function segment(parent, from, to, thickness, material) {
  const delta = to.clone().sub(from);
  const joint = box(parent, thickness, delta.length(), thickness, material);
  joint.position.copy(from).lerp(to, .5);
  joint.quaternion.setFromUnitVectors(yAxis, delta.normalize());
  return joint;
}
function plane(parent, w, h, mat, x, y, z) {
  return mesh(parent, new T.PlaneGeometry(w, h), mat, x, y, z);
}
function floorPlane(parent, w, h, mat, x, y, z) {
  const object = plane(parent, w, h, mat, x, y, z);
  object.rotation.x = -Math.PI / 2;
  return object;
}
function canvasTexture(draw, width = 512, height = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
function texturedPanel(texture, side = T.FrontSide) {
  return new T.MeshBasicMaterial({ map: texture, transparent: true, side, toneMapped: false, depthWrite: false });
}
function aura(cssColor) {
  return texturedPanel(canvasTexture((ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, cssColor + '76');
    gradient.addColorStop(.32, cssColor + '49');
    gradient.addColorStop(.68, cssColor + '14');
    gradient.addColorStop(1, cssColor + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }, 128, 128));
}
function sign(parent) {
  const texture = canvasTexture((ctx, w, h) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cdbfff';
    ctx.font = '650 48px Bahnschrift, sans-serif';
    ctx.letterSpacing = '13px';
    ctx.fillText('NEXUS', w / 2 + 6, 61);
    ctx.letterSpacing = '6px';
    ctx.font = '600 18px Bahnschrift, sans-serif';
    ctx.fillStyle = '#a4a4cd';
    ctx.fillText('EXHIBITION HALL', w / 2 + 3, 98);
    ctx.strokeStyle = '#ad88ff';
    ctx.lineWidth = 2;
    for (const x of [65, w - 65]) {
      ctx.beginPath();
      ctx.moveTo(x - 36, 87);
      ctx.lineTo(x + 36, 87);
      ctx.stroke();
    }
  });
  plane(parent, 8.2, 2, texturedPanel(texture), 0, 7.95, -11.9);
}

function columnGlow(color) {
  return texturedPanel(canvasTexture((ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, color + '00');
    gradient.addColorStop(.33, color + '18');
    gradient.addColorStop(.5, color + '72');
    gradient.addColorStop(.67, color + '18');
    gradient.addColorStop(1, color + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'destination-in';
    const ends = ctx.createLinearGradient(0, 0, 0, h);
    ends.addColorStop(0, '#0000');
    ends.addColorStop(.075, '#000');
    ends.addColorStop(.925, '#000');
    ends.addColorStop(1, '#0000');
    ctx.fillStyle = ends;
    ctx.fillRect(0, 0, w, h);
  }, 64, 256));
}

function architecture(scene) {
  const floor = standard(0x22253c, .5, .69);
  const continuous = new T.Group();
  scene.add(continuous);
  cylinder(continuous, 20.8, 20.8, .48, 80, graphite, 0, -.34, 0);
  cylinder(continuous, 19.6, 19.8, .24, 80, floor, 0, -.14, 0);
  const grid = new T.GridHelper(27, 34, 0x595575, 0x41415d);
  grid.position.y = .003;
  grid.material.transparent = true;
  grid.material.opacity = .36;
  scene.add(grid);
  for (const [radius, tint] of [[4.65, violet], [5.1, 0x7768b3], [7.5, 0x423d73], [11.2, 0x415075], [15.3, 0x6b5a9c], [18.7, 0x504a72]]) {
    ring(scene, radius, radius === 4.65 ? .025 : .014, lightStrip(tint), 0, .026, -.65);
  }
  floorPlane(scene, 22, 22, aura('#ad76fa'), 0, .024, -.32);
  floorPlane(scene, 18, 12, aura('#4aa0ff'), -7, .024, -4);
  floorPlane(scene, 14, 13, aura('#9b72fd'), 9, .024, -5);
  const edge = lightStrip(0x665eb4);
  const cold = lightStrip(cyan);
  const purple = lightStrip(violet);
  const blueGlow = columnGlow('#6bddff');
  const violetGlow = columnGlow('#c79bff');
  const panel = standard(0x28334f, .51, .46);
  const smoked = glass(0x6382d8, .08);
  const corners = [];
  const radius = 15.15;
  for (let i = 0; i <= 12; i++) {
    const angle = -1.2 + i * .2;
    const x = radius * Math.sin(angle);
    const z = 1.75 - radius * Math.cos(angle);
    const column = new T.Group();
    column.position.set(x, 0, z);
    column.rotation.y = -angle;
    scene.add(column);
    const tint = i % 3 === 1 ? cold : purple;
    box(column, .79, .3, 1.22, alloy, 0, .16, 0);
    box(column, .44, 8.6, .72, hull, 0, 4.4, 0);
    box(column, .69, 1.08, .93, graphite, 0, 7.9, .08);
    box(column, .095, 6.8, .075, tint, .03, 4.29, .4);
    plane(column, .91, 7.15, i % 3 === 1 ? blueGlow : violetGlow, .03, 4.29, .446);
    box(column, .26, .11, .10, tint, 0, 7.82, .55);
    corners.push(new T.Vector3(x, 0, z));
    if (i < 7) {
      const cap = ring(scene, 11.1, .028, i % 2 ? purple : cold, 0, .035, -.65, .085);
      cap.rotation.z = .2 + i * .47;
    }
  }
  for (let i = 0; i < corners.length - 1; i++) {
    const p = corners[i];
    const q = corners[i + 1];
    const mid = p.clone().lerp(q, .5);
    const width = p.distanceTo(q);
    const mount = new T.Group();
    mount.position.copy(mid);
    mount.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x);
    scene.add(mount);
    box(mount, width, .62, .74, hull, 0, 8.38, 0);
    box(mount, width, .09, .15, edge, 0, 8.035, .43);
    box(mount, width, .27, .61, hull, 0, 6.86, 0);
    if (i !== 5 && i !== 6) {
      box(mount, width - .4, 1.55, .47, panel, 0, .95, 0);
      box(mount, width - .65, .036, .04, edge, 0, 1.65, .27);
      plane(mount, width - .32, 5.15, smoked, 0, 4.27, -.1);
      for (let line = 0; line < 3; line++) {
        box(mount, width - .34, .02, .04, hull, 0, 2.25 + line * 1.42, 0);
      }
    }
  }
  box(scene, 6.09, 4.58, .5, graphite, 0, 3.41, -13);
  box(scene, 3.7, 5.4, .24, panel, 0, 3.17, -12.57);
  for (const x of [-1.9, 1.9]) {
    box(scene, .065, 5.32, .12, purple, x, 3.15, -12.33);
  }
  box(scene, 6.1, .05, .12, cold, 0, 1.18, -12.57);
  sign(scene);

  // Open canopy with segmented rails and luminaires, leaving the viewing side clear.
  for (const [size, height, tint] of [[14.1, 8.58, edge], [10.25, 8.24, purple], [8.88, 8.04, cold]]) {
    const beam = ring(scene, size, .17, hull, 0, height, -1.9, 2.18);
    beam.rotation.z = -2.66;
    const light = ring(scene, size, .036, tint, 0, height - .16, -1.9, 2.18);
    light.rotation.z = beam.rotation.z;
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (3.65 + i * 1.55);
      segment(scene, new T.Vector3(x, 8.37, -11), new T.Vector3(x * 1.1, 7.76, -7.2), .125, hull);
      box(scene, .49, .15, 1.5, alloy, x, 7.67, -8.2);
      box(scene, .21, .028, 1.18, i % 2 ? purple : cold, x, 7.58, -8.2);
    }
  }
  for (let i = 0; i < 67; i++) {
    const angle = .18 + i * .042;
    const r = 20 + 4 * Math.sin(i * .67);
    const height = .6 + Math.pow((Math.sin(i * 5.31) + 1) / 2, 2) * 7.5;
    const x = Math.cos(angle) * r;
    const z = -Math.sin(angle) * r - 4;
    box(scene, .52 + (i % 4) * .25, height, .94, graphite, x, height / 2, z);
    if (i % 2) {
      box(scene, .115, .09, .034, i % 3 ? edge : cold, x, height - .22, z + .49);
      box(scene, .115, .09, .034, edge, x + .21, height - .54, z + .49);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      box(scene, .7, .014, .043, edge, side * (6.05 + i * .32), .033, 4.6 + i * .44);
    }
    box(scene, .035, .015, 4.4, purple, side * 2.25, .04, 10);
    box(scene, .12, .016, 3.8, edge, side * 2.42, .04, 9.65);
  }
}

function display(scene, x, z, width, height, color, angle, type) {
  const group = new T.Group();
  group.position.set(x, 0, z);
  group.rotation.y = angle;
  scene.add(group);
  const central = type === 'art';
  const baseR = central ? 2.67 : 1.32;
  const face = lightStrip(color);
  const dim = lightStrip(central ? 0x645494 : 0x46597b);
  cylinder(group, baseR + .2, baseR + .35, .16, 48, graphite, 0, .08, 0);
  cylinder(group, baseR, baseR + .13, .19, 48, hull, 0, .22, 0);
  cylinder(group, baseR * .87, baseR, .09, 48, alloy, 0, .355, 0);
  cylinder(group, baseR * .72, baseR * .72, .055, 48, graphite, 0, .421, 0);
  ring(group, baseR + .05, .025, face, 0, .275, 0);
  ring(group, baseR * .67, .016, face, 0, .455, 0);
  ring(group, baseR * .5, .011, dim, 0, .46, 0);
  floorPlane(group, 3 * baseR, 3 * baseR, aura(central ? '#ab73f9' : '#5cbfff'), 0, .014, .06);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const rail = box(group, baseR * .11, .027, .051, face, Math.cos(a) * baseR * .76, .44, Math.sin(a) * baseR * .76);
    rail.rotation.y = -a;
  }
  const cone = cylinder(group, central ? 1.35 : .73, baseR * .49, central ? 1.92 : 1.2, 42,
    glass(color, .073), 0, central ? 1.405 : 1.045, 0);
  const hologram = new T.Group();
  hologram.position.y = central ? 3.05 : 2.42;
  group.add(hologram);
  const glassFrame = plane(hologram, width + .25, height + .27, glass(color, .36), 0, 0, -.047);
  glassFrame.userData.action = type;
  plane(hologram, width + .42, height + .43, glass(color, .13), 0, 0, -.065);
  box(hologram, width + .17, .036, .034, face, 0, height / 2 + .1, 0);
  box(hologram, width + .17, .036, .034, face, 0, -height / 2 - .1, 0);
  for (const side of [-1, 1]) {
    box(hologram, .022, height + .18, .024, face, side * (width / 2 + .082), 0, 0);
    for (const vertical of [-1, 1]) {
      box(hologram, .23, .065, .07, face, side * (width / 2 + .08), vertical * (height / 2 + .08), .007);
    }
    box(hologram, .019, height * .72, .02, face, side * (width / 2 + .2), .03, -.027);
  }
  const picture = plane(hologram, 1, 1, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false }), 0, 0, .004);
  picture.userData.action = type;
  picture.visible = false;
  const scan = box(hologram, width + .04, .02, .012, glass(color, .37), 0, 0, .02);
  scan.raycast = () => {};
  const label = plane(hologram, width + .15, .38, texturedPanel(null), 0, -height * .5 - .39, .03);
  const orbit = ring(group, baseR * .88, .018, face, 0, 1, 0, .87);
  orbit.rotation.z = .4;
  const halo = ring(group, baseR * .7, .015, dim, 0, .8, 0, 1.8);
  const contact = cylinder(group, .35, .56, .04, 34, face, 0, .462, 0);
  return { group, hologram, cone, picture, scan, label, orbit, halo, contact, width, height, central, baseY: hologram.position.y };
}

function consoleTexture(hue, index, time) {
  const color = hue === 'violet' ? '#d1aaff' : '#7ee9ff';
  return canvasTexture((ctx, w, h) => {
    ctx.fillStyle = '#111729';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#555370';
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.font = '600 24px Bahnschrift, sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(index ? 'ORBIT CONTROL' : 'HOLO SYSTEM', 20, 38);
    ctx.font = '600 13px Bahnschrift, sans-serif';
    ctx.fillStyle = '#a6b6c9';
    ctx.fillText('NEXUS / 114', 20, 62);
    ctx.strokeStyle = '#314261';
    for (let x = 35; x < 318; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, 88); ctx.lineTo(x, 206); ctx.stroke();
    }
    for (let y = 94; y <= 208; y += 21) {
      ctx.beginPath(); ctx.moveTo(25, y); ctx.lineTo(302, y); ctx.stroke();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 50; i++) {
      const y = 148 + Math.sin(i * .53 + time) * 21 + Math.sin(i * .21 - time) * 19;
      if (i === 0) ctx.moveTo(27, y);
      else ctx.lineTo(27 + i * 5.55, y);
    }
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(396, 132, 47, 0, Math.PI * 2); ctx.strokeStyle = '#293855'; ctx.stroke();
    ctx.beginPath(); ctx.arc(396, 132, 47, -Math.PI / 2, .7 + Math.sin(time) * .6); ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '650 22px Bahnschrift, sans-serif';
    ctx.fillText(String(Math.round(81 + 7 * Math.sin(time))), 383, 139);
    ctx.fillRect(24, 224, 109, 3);
    ctx.fillRect(148, 224, 43, 3);
  }, 480, 248);
}

function consoleModel(scene, x, z, angle, index) {
  const group = new T.Group();
  group.position.set(x, 0, z);
  group.rotation.y = angle;
  scene.add(group);
  const tint = lightStrip(index ? violet : cyan);
  cylinder(group, .65, .82, .13, 16, graphite, 0, .067, 0);
  cylinder(group, .2, .42, .91, 8, hull, 0, .5, 0);
  ring(group, .59, .016, tint, 0, .141, 0);
  const head = new T.Group();
  head.position.y = 1.08;
  head.rotation.x = -.56;
  group.add(head);
  box(head, 1.57, .86, .12, alloy);
  const material = texturedPanel(consoleTexture(index ? 'violet' : 'cyan', index, 0));
  const screen = plane(head, 1.49, .78, material, 0, 0, .067);
  screen.userData.action = 'machine';
  return { material, index };
}

function student(scene, x, z, facing, colors, index) {
  const [skinColor, hairColor, jacketColor, trouserColor, bagColor] = colors;
  const skin = standard(skinColor, .02, .72);
  const hair = standard(hairColor, .03, .67);
  const jacket = standard(jacketColor, .03, .83);
  const trousers = standard(trouserColor, .02, .9);
  const bag = standard(bagColor, .07, .72);
  const shoes = standard(0xc4cfde, .06, .73);
  const dark = standard(0x262337, .03, .78);
  const root = new T.Group();
  root.position.set(x, 0, z);
  root.rotation.y = facing;
  root.scale.setScalar(1.09 + index * .034);
  scene.add(root);
  floorPlane(scene, 1.15, .91, aura('#0b0b17'), x, .047, z);
  const body = new T.Group();
  root.add(body);
  function ellipsoid(w, h, d, mat, px, py, pz, parent = body) {
    const part = mesh(parent, new T.SphereGeometry(1, 13, 9), mat, px, py, pz);
    part.scale.set(w, h, d);
    return part;
  }
  function limb(parent, w, h, mat, px, py, pz) {
    return mesh(parent, new T.CapsuleGeometry(w, h, 4, 8), mat, px, py, pz);
  }
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(side * .103, .81, 0);
    body.add(leg);
    limb(leg, .091, .405, trousers, 0, -.26, 0);
    limb(leg, .071, .19, trousers, 0, -.61, .012);
    ellipsoid(.095, .067, .167, shoes, 0, -.733, .065, leg);
    ellipsoid(.097, .025, .169, dark, 0, -.765, .065, leg);
    legs.push(leg);
  }
  ellipsoid(.213, .17, .14, trousers, 0, .8, 0);
  ellipsoid(.255, .305, .143, jacket, 0, 1.074, .015);
  ellipsoid(.188, .231, .095, jacket, 0, 1.04, .077);
  box(body, .022, .32, .022, dark, 0, 1.105, .159);
  cylinder(body, .068, .085, .129, 12, skin, 0, 1.391, 0);
  const head = new T.Group();
  head.position.set(0, 1.546, .016);
  body.add(head);
  ellipsoid(.141, .179, .118, skin, 0, 0, 0, head);
  ellipsoid(.15, .099, .125, hair, 0, .102, -.011, head);
  ellipsoid(.135, .153, .08, hair, 0, .004, -.069, head);
  if (index % 2 === 0) ellipsoid(.081, .19, .072, hair, .085, -.127, -.094, head);
  for (const side of [-1, 1]) {
    ellipsoid(.029, .04, .025, skin, side * .136, -.007, .004, head);
    ellipsoid(.023, .012, .012, dark, side * .047, .015, .108, head);
    ellipsoid(.012, .009, .013, skin, side * .04, -.05, .104, head);
  }
  ellipsoid(.025, .031, .031, skin, 0, -.017, .114, head);
  ellipsoid(.029, .008, .008, dark, 0, -.072, .108, head);
  ellipsoid(.185, .258, .10, bag, 0, 1.12, -.158);
  ellipsoid(.13, .094, .045, bag, 0, 1.04, -.238);
  for (const side of [-1, 1]) {
    const strap = box(body, .042, .3, .026, bag, side * .142, 1.19, .124);
    strap.rotation.z = side * .09;
  }
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new T.Group();
    arm.position.set(side * .212, 1.252, .002);
    arm.rotation.z = side * .13;
    body.add(arm);
    limb(arm, .074, .198, jacket, 0, -.114, 0);
    const forearm = new T.Group();
    forearm.position.y = -.237;
    arm.add(forearm);
    limb(forearm, .056, .152, jacket, 0, -.083, 0);
    ellipsoid(.054, .073, .043, skin, 0, -.187, .014, forearm);
    arms.push({ arm, forearm });
  }
  root.traverse(part => { if (part.isMesh) part.userData.action = 'guide-' + index; });
  // An invisible volume makes the student easier to select from a distance.
  const hit = box(root, .76, 1.83, .58, new T.MeshBasicMaterial({ visible: false }), 0, .91, .01);
  hit.userData.action = 'guide-' + index;
  return { root, body, legs, arms, head, facing, x, z };
}

function drone(scene, x, y, z, color, index) {
  const group = new T.Group();
  scene.add(group);
  const tint = lightStrip(color);
  cylinder(group, .22, .31, .16, 8, hull);
  cylinder(group, .32, .18, .11, 8, alloy, 0, -.073, 0);
  ring(group, .33, .018, tint, 0, -.025, 0);
  const propellers = [];
  for (const side of [-1, 1]) {
    box(group, .42, .047, .09, alloy, side * .37, .024, 0);
    ring(group, .175, .023, graphite, side * .54, .045, 0);
    ring(group, .157, .009, tint, side * .54, .064, 0);
    propellers.push(box(group, .26, .018, .044, alloy, side * .54, .074, 0));
  }
  box(group, .15, .053, .025, tint, 0, -.039, .278);
  group.traverse(part => { if (part.isMesh) part.userData.action = 'machine'; });
  group.position.set(x, y, z);
  return { group, propellers, x, y, z, phase: index * 2.1 };
}

export function createHall(container, onAction) {
  const mobile = container.clientWidth < 570;
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.35 : 1.6));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label', '3D 展廳。方向鍵旋轉，正負鍵縮放，Home 鍵回到全景。');
  container.append(renderer.domElement);
  const scene = new T.Scene();
  scene.background = new T.Color(0x0e1224);
  scene.fog = new T.FogExp2(0x171a33, .025);
  const camera = new T.PerspectiveCamera(38, 1, .1, 115);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .1;
  controls.enablePan = false;
  controls.minDistance = 6;
  controls.maxDistance = 40;
  controls.minPolarAngle = .25;
  controls.maxPolarAngle = Math.PI * .491;
  controls.rotateSpeed = .67;
  controls.zoomSpeed = .69;
  controls.touches.ONE = T.TOUCH.ROTATE;
  controls.touches.TWO = T.TOUCH.DOLLY_ROTATE;
  const target = new T.Vector3(0, 2.62, -1.48);
  function reset() {
    controls.enableDamping = false;
    controls.update();
    camera.position.set(container.clientWidth < 570 ? 6.3 : 6.9, 6.25, container.clientWidth < 570 ? 20.8 : 16.6);
    controls.target.copy(target);
    controls.update();
    controls.enableDamping = true;
  }
  reset();
  function resize() {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.fov = camera.aspect < 1.15 ? 45 : 38;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight, false);
  }
  new ResizeObserver(resize).observe(container);
  resize();
  scene.add(new T.HemisphereLight(0xdad8ff, 0x6a5984, 1.62));
  const keyLight = new T.DirectionalLight(0xdde8ff, 2.05);
  keyLight.position.set(1, 11, 8);
  scene.add(keyLight);
  const rim = new T.DirectionalLight(0xad7dff, 2.1);
  rim.position.set(-7, 5, -8);
  scene.add(rim);
  for (const [x, y, z, color, intensity] of [[-6, 3.4, -5.4, cyan, 77], [6, 3.1, -5.2, violet, 87], [0, 1.8, -.8, violet, 30], [3, 5, 6, gold, 20]]) {
    const light = new T.PointLight(color, intensity, 18, 2);
    light.position.set(x, y, z);
    scene.add(light);
  }
  architecture(scene);
  const displays = [
    display(scene, -5.9, -2.76, 1.74, 2.27, cyan, .24, 'previous'),
    display(scene, 0, -1.55, 2.68, 3.42, violet, .16, 'art'),
    display(scene, 5.92, -3.23, 1.73, 2.25, 0xb594ff, -.16, 'next'),
  ];
  const consoles = [consoleModel(scene, -4.05, 1.8, .24, 0), consoleModel(scene, 5.09, 1.05, -.29, 1)];
  const students = [
    student(scene, -2.47, 2.53, -2.74, [0xddaa85, 0x312638, 0xa892d3, 0x323452, 0x5a5790], 0),
    student(scene, 2.45, 2.84, -2.43, [0xc78d66, 0x271f29, 0x509394, 0x303a55, 0xb87e57], 1),
    student(scene, -7.52, -1.21, 2.36, [0xc79775, 0x301f2a, 0xd19b78, 0x514565, 0x514b78], 2),
    student(scene, 7.47, -1.15, -2.04, [0xe1af92, 0x301f29, 0x8a86bd, 0x343b58, 0x637c99], 3),
  ];
  const drones = [drone(scene, -4.38, 4.95, -2.8, cyan, 0), drone(scene, 5.43, 5.08, -4, violet, 1)];
  const interactive = [];
  scene.traverse(object => { if (object.userData.action) interactive.push(object); });
  const ray = new T.Raycaster();
  const point = new T.Vector2();
  const surface = renderer.domElement;
  const pointers = new Set();
  let start = null;
  let moved = false;
  function pick(event) {
    const rect = surface.getBoundingClientRect();
    point.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    ray.setFromCamera(point, camera);
    return ray.intersectObjects(interactive, false).find(hit => hit.object.visible)?.object.userData.action;
  }
  surface.addEventListener('pointerdown', event => {
    pointers.add(event.pointerId);
    if (pointers.size === 1) {
      start = [event.clientX, event.clientY];
      moved = event.button !== 0;
    } else {
      moved = true;
    }
  });
  surface.addEventListener('pointermove', event => {
    if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 6) moved = true;
    if (event.pointerType === 'mouse' && !event.buttons) surface.classList.toggle('can-pick', Boolean(pick(event)));
  });
  surface.addEventListener('pointerup', event => {
    pointers.delete(event.pointerId);
    if (start && !moved && !pointers.size) {
      const action = pick(event);
      if (action) onAction(action);
    }
    start = null;
  });
  surface.addEventListener('pointercancel', event => {
    pointers.delete(event.pointerId);
    start = null;
  });
  function zoom(factor) {
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(T.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }
  surface.addEventListener('keydown', event => {
    const directions = { ArrowLeft: [.14, 0], ArrowRight: [-.14, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] };
    if (Object.hasOwn(directions, event.key)) {
      const [theta, phi] = directions[event.key];
      const spherical = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      spherical.theta += theta;
      spherical.phi = T.MathUtils.clamp(spherical.phi + phi, controls.minPolarAngle, controls.maxPolarAngle);
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
    } else if (event.key === '+' || event.key === '=') zoom(.82);
    else if (event.key === '-') zoom(1.22);
    else if (event.key === 'Home') reset();
    else return;
    event.preventDefault();
  });
  const textures = new Map();
  function textureFor(path) {
    if (textures.has(path)) return textures.get(path);
    const image = new Image();
    image.src = path;
    const promise = image.decode().then(() => {
      const scale = Math.min(1, 944 / Math.max(image.width, image.height));
      const texture = canvasTexture(ctx => ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height),
        Math.round(image.width * scale), Math.round(image.height * scale));
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      return texture;
    }).catch(error => {
      textures.delete(path);
      throw error;
    });
    textures.set(path, promise);
    return promise;
  }
  function setArt(works) {
    for (const [index, exhibit] of displays.entries()) {
      const work = works[index];
      exhibit.activePath = work?.path;
      exhibit.picture.visible = false;
      exhibit.label.material.map?.dispose();
      exhibit.label.material.map = work ? canvasTexture((ctx, w, h) => {
        ctx.fillStyle = '#151628';
        ctx.fillRect(5, 5, w - 10, h - 10);
        ctx.strokeStyle = index === 0 ? '#6adeff' : '#bd9cff';
        ctx.strokeRect(5, 5, w - 10, h - 10);
        ctx.font = '650 52px "Microsoft JhengHei", sans-serif';
        ctx.fillStyle = '#f1e7ff';
        ctx.textAlign = 'center';
        ctx.fillText([work.classroom, work.seat, work.name].filter(Boolean).join('  /  '), w / 2, 81, w - 31);
      }) : null;
      exhibit.label.material.needsUpdate = true;
      exhibit.label.visible = Boolean(work);
      exhibit.hologram.visible = Boolean(work);
      if (!work) continue;
      textureFor(work.preview || work.path).then(texture => {
        if (exhibit.activePath !== work.path) return;
        const aspect = texture.image.width / texture.image.height;
        const width = Math.min(exhibit.width - .065, (exhibit.height - .065) * aspect);
        exhibit.picture.scale.set(width, width / aspect, 1);
        exhibit.picture.material.map = texture;
        exhibit.picture.material.needsUpdate = true;
        exhibit.picture.visible = true;
      }).catch(() => {});
    }
  }
  let running = true;
  let activeStudent = -1;
  let gestureUntil = 0;
  let machineTime = 0;
  let lastFrame = 0;
  let lastConsole = 0;
  renderer.setAnimationLoop(now => {
    const t = now * .001;
    const delta = lastFrame ? Math.min(.06, t - lastFrame) : 0;
    lastFrame = t;
    if (running && !reduced.matches) machineTime += delta;
    const clock = machineTime;
    if (clock - lastConsole > .3) {
      lastConsole = clock;
      for (const { material, index } of consoles) {
        const old = material.map;
        material.map = consoleTexture(index ? 'violet' : 'cyan', index, clock + index);
        old.dispose();
      }
    }
    for (const [i, exhibit] of displays.entries()) {
      exhibit.hologram.position.y = exhibit.baseY + Math.sin(clock * 1.35 + i) * .071;
      exhibit.scan.position.y = ((clock * .38 + i * .33) % 1 - .5) * exhibit.height;
      exhibit.scan.visible = running && !reduced.matches;
      exhibit.orbit.rotation.z = clock * .69 + i;
      exhibit.halo.rotation.z = -clock * .43 + i;
      exhibit.cone.visible = running;
      exhibit.contact.visible = running;
    }
    for (const { group, propellers, x, y, z, phase } of drones) {
      group.position.set(x + Math.sin(clock * .52 + phase) * .83, y + Math.sin(clock * 1.5 + phase) * .25, z + Math.cos(clock * .55 + phase) * .68);
      group.rotation.y = Math.sin(clock * .67 + phase) * .56;
      for (const blade of propellers) blade.rotation.y = clock * 19;
    }
    for (const [i, person] of students.entries()) {
      const greeting = activeStudent === i && now < gestureUntil;
      const phase = reduced.matches ? 0 : t * 1.9 + i * 1.45;
      const walk = i === 3 && !greeting && !reduced.matches;
      person.root.position.z = person.z + (walk ? Math.sin(phase * .39) * .52 : 0);
      person.root.position.x = person.x + (walk ? Math.cos(phase * .39) * .28 : 0);
      person.body.position.y = walk ? Math.abs(Math.sin(phase * 2)) * .032 : Math.sin(phase) * .014;
      person.legs[0].rotation.x = walk ? Math.sin(phase * 2) * .22 : .02;
      person.legs[1].rotation.x = -person.legs[0].rotation.x;
      person.head.rotation.y = greeting ? .3 : Math.sin(phase * .39) * .27;
      const facing = greeting ? Math.atan2(camera.position.x - person.x, camera.position.z - person.z) : person.facing;
      const turn = Math.atan2(Math.sin(facing - person.root.rotation.y), Math.cos(facing - person.root.rotation.y));
      person.root.rotation.y += turn * (reduced.matches ? 1 : .105);
      person.arms[1].arm.rotation.x = greeting ? -2.16 : Math.sin(phase) * .081;
      person.arms[1].forearm.rotation.x = greeting ? -.45 : -.14;
      person.arms[1].forearm.rotation.z = greeting && !reduced.matches ? .28 * Math.sin(t * 9) : 0;
      person.arms[0].arm.rotation.x = i === 0 && !greeting ? -.38 : -.07;
      person.arms[0].forearm.rotation.x = i === 0 ? -.44 : -.10;
    }
    controls.update();
    renderer.render(scene, camera);
  });
  return {
    setArt, reset, zoom,
    setRunning(value) { running = value; },
    greet(index) {
      activeStudent = index;
      gestureUntil = performance.now() + 5200;
    },
  };
}
