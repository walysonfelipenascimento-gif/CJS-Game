import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * E.B. military campus — entrance and forecourt.
 * Local +Z faces the town. The complete site is rotated once at the end
 * so the boulevard meets the gate without a disconnected road pad.
 */
export function createMilitaryBase(scene) {
  const site = new THREE.Group();
  site.name = 'Complexo Militar E.B. — Portaria e Praça';
  scene.add(site);

  const obstacles = [];
  const mats = {};
  const material = (name, color, roughness = .86, metalness = 0) =>
    mats[name] ||= new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const M = {
    concrete: material('concrete', 0xc5c3b8),
    concreteDark: material('concreteDark', 0x85877f),
    asphalt: material('asphalt', 0x303638, .98),
    brick: material('brick', 0x92785b),
    brickLight: material('brickLight', 0xa58b6b),
    mortar: material('mortar', 0x594b3b),
    green: material('green', 0x263b30),
    green2: material('green2', 0x405443),
    metal: material('metal', 0x252d2b, .48, .55),
    roof: material('roof', 0x303839, .72, .22),
    gold: material('gold', 0xc6a76a, .42, .42),
    glass: material('glass', 0x344c52, .2, .32),
    glassLight: material('glassLight', 0x9aadb0, .24, .12),
    white: material('white', 0xf1eee4),
    yellow: material('yellow', 0xe8bd39),
    black: material('black', 0x202827),
    grass: material('grass', 0x627b48),
    shrub: material('shrub', 0x3d5b39),
    lamp: material('lamp', 0x303a36, .55, .45),
    glow: new THREE.MeshStandardMaterial({ color: 0xffe3ad, emissive: 0xffc36c, emissiveIntensity: .7, roughness: .35 })
  };

  function addBox(w, h, d, mat, x, y, z, collide = false, name = '') {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (name) mesh.name = name;
    site.add(mesh);
    if (collide) obstacles.push({ x, z, halfW: w / 2 + .12, halfD: d / 2 + .12 });
    return mesh;
  }
  function addSlab(w, d, mat, x, z, top = .04, name = '') {
    return addBox(w, .18, d, mat, x, top - .09, z, false, name);
  }
  function addLine(x1, z1, x2, z2, width, mat, y = .105) {
    const dx = x2 - x1, dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, .035, length), mat);
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    mesh.receiveShadow = true;
    site.add(mesh);
    return mesh;
  }
  function addHipRoof(cx, baseY, cz, width, depth, rise, mat) {
    const x0 = cx - width / 2, x1 = cx + width / 2;
    const z0 = cz - depth / 2, z1 = cz + depth / 2;
    const ridgeHalf = Math.max(.5, width * .24);
    const ridgeZ = (z0 + z1) / 2;
    const ridgeA = [cx - ridgeHalf, baseY + rise, ridgeZ];
    const ridgeB = [cx + ridgeHalf, baseY + rise, ridgeZ];
    const corners = [[x0,baseY,z0],[x1,baseY,z0],[x1,baseY,z1],[x0,baseY,z1]];
    const verts = [
      ...corners[0], ...corners[1], ...ridgeB, ...corners[0], ...ridgeB, ...ridgeA,
      ...corners[1], ...corners[2], ...ridgeB,
      ...corners[2], ...corners[3], ...ridgeA, ...corners[2], ...ridgeA, ...ridgeB,
      ...corners[3], ...corners[0], ...ridgeA
    ];
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    const roof = new THREE.Mesh(geo, mat);
    roof.material = mat.clone();
    roof.material.side = THREE.DoubleSide;
    roof.castShadow = true;
    roof.receiveShadow = true;
    site.add(roof);
    // A small ridge cap gives the roof a finished silhouette.
    addBox(ridgeHalf * 2 + .35, .12, .22, M.metal, cx, baseY + rise + .035, ridgeZ, false);
    return roof;
  }
  function addBrickWall(w, h, d, x, y, z, collide = true) {
    const wall = addBox(w, h, d, M.brick, x, y, z, collide);
    // Fine horizontal courses and staggered vertical joints, kept shallow to avoid z-fighting.
    const front = z + d / 2 + .012;
    for (let row = 0; row < Math.floor(h / .42); row++) {
      const yy = y - h / 2 + .22 + row * .42;
      addBox(w, .018, .018, M.mortar, x, yy, front, false);
      const offset = row % 2 ? .42 : 0;
      for (let col = -Math.ceil(w / .84); col <= Math.ceil(w / .84); col++) {
        const xx = x + col * .84 + offset;
        if (Math.abs(xx - x) < w / 2 - .05) addBox(.018, .39, .018, M.mortar, xx, yy + .19, front + .002, false);
      }
    }
    return wall;
  }
  function addWindow(x, y, z, w, h, front = true) {
    const depth = .13, faceZ = z;
    addBox(w + .28, h + .28, depth, M.concrete, x, y, faceZ, false);
    addBox(w, h, .055, M.glass, x, y, faceZ + (front ? .09 : -.09), false);
    addBox(.09, h + .12, .12, M.gold, x - w / 2, y, faceZ + .13, false);
    addBox(.09, h + .12, .12, M.gold, x + w / 2, y, faceZ + .13, false);
    addBox(w + .16, .08, .16, M.concrete, x, y - h / 2 - .08, faceZ + .14, false);
    addBox(.07, h, .09, M.concreteDark, x, y, faceZ + .15, false);
    addBox(w, .07, .09, M.concreteDark, x, y, faceZ + .15, false);
  }
  function addSignTexture(title, subtitle, width = 2048, height = 256) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#354b3d'); gradient.addColorStop(1, '#17291f');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#d0b477'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, width - 16, height - 16);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4efdf'; ctx.font = 'bold 112px Georgia';
    ctx.fillText(title, width / 2, subtitle ? height * .40 : height * .52, width - 100);
    if (subtitle) {
      ctx.fillStyle = '#e0d1aa'; ctx.font = '34px Arial';
      ctx.fillText(subtitle, width / 2, height * .79, width - 120);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }

  // ── SITE FLOOR: one continuous campus apron, not stacked floating pads.
  addSlab(86, 120, M.concrete, -43, -39, .015, 'Praça interna contínua');
  // A pista interna começa depois do pórtico e segue para a praça; o encontro com a avenida da cidade fica no mesmo nível.
  addSlab(60, 36, M.asphalt, -43, -18, .13, 'Avenida interna da portaria');

  // Sidewalks and curbs connect to the town boulevard at the same ground datum.
  addSlab(3.2, 120, M.concrete, -75.2, -39, .12, 'Calçada oeste contínua');
  addSlab(3.2, 120, M.concrete, -10.8, -39, .12, 'Calçada leste contínua');
  // Meio-fios somente na parte interna, evitando duplicar os meios-fios da avenida urbana.
  addBox(.22, .16, 90, M.concreteDark, -73.5, .08, -54, false);
  addBox(.22, .16, 90, M.concreteDark, -12.5, .08, -54, false);
  addSlab(60, 5, M.concrete, -43, 14.8, .12, 'Passeio de chegada');

  // Boulevard paint: paired yellow lines, white lane guides and a full zebra crossing.
  for (const x of [-69, -63, -57, -51]) {
    addLine(x - .11, -7, x - .11, 11, .16, M.yellow);
    addLine(x + .11, -7, x + .11, 11, .16, M.yellow);
  }
  for (let z = -5; z <= 10; z += 5) addBox(.16, .035, 2.5, M.white, -60, .12, z, false);
  for (const x of [-35, -19]) addLine(x, -7, x, 11, .16, M.yellow);
  for (let z = -5; z <= 10; z += 4) addBox(.14, .035, 2.1, M.white, -43, .12, z, false);
  for (const z of [11.4, 12.15]) addLine(-72, z, -14, z, .19, M.yellow);
  for (let x = -71; x <= -15; x += 2.45) addBox(1.45, .04, 3.0, M.white, x, .13, 15.2, false);

  // Pedestrian forecourt: clearly different paving texture, flush with the avenue.
  for (let x = -71; x <= -15; x += 7) {
    addLine(x, -22, x, -17, .035, M.concreteDark, .105);
  }

  // ── MONUMENTAL GATE: paired structural piers and a broad overhead fascia.
  const gateX = -43, gateFront = -1.2;
  for (const x of [-72, -14]) {
    addBox(2.25, 8.4, 2.7, M.concrete, x, 4.18, gateFront, true, 'Pilar estrutural da portaria');
    addBox(2.36, .24, 2.82, M.gold, x, 8.38, gateFront, false);
    addBox(1.72, 6.9, .18, M.green, x, 4.05, gateFront + 1.43, false);
    addBox(1.38, .12, .22, M.gold, x, 7.15, gateFront + 1.55, false);
    addBox(.16, 5.2, .12, M.glow, x - .78, 4.05, gateFront + 1.57, false);
    addBox(.16, 5.2, .12, M.glow, x + .78, 4.05, gateFront + 1.57, false);
    addBox(2.6, .16, 3.0, M.metal, x, 8.62, gateFront, false);
  }
  addBox(60.2, 1.72, 3.0, M.green, gateX, 9.05, gateFront, false, 'Viga monumental — EXÉRCITO BRASILEIRO');
  addBox(60.7, .13, 3.12, M.gold, gateX, 9.98, gateFront, false);
  addBox(60.7, .13, 3.12, M.metal, gateX, 8.12, gateFront, false);
  const fascia = new THREE.Mesh(
    new THREE.PlaneGeometry(57.8, 1.35),
    new THREE.MeshBasicMaterial({ map: addSignTexture('EXÉRCITO BRASILEIRO', 'PORTARIA PRINCIPAL'), toneMapped: false })
  );
  fascia.position.set(gateX, 9.08, gateFront + 1.52);
  site.add(fascia);

  // ── CENTRAL INSTITUTIONAL BUILDING, set behind the overhead gate.
  const mainX = -43, mainZ = -29;
  addBrickWall(25, 7.4, 13, mainX, 3.72, mainZ, true);
  addBox(25.5, .28, 13.5, M.concrete, mainX, 7.48, mainZ, false);
  // Raised central tower and broad hipped roof, visible above the portal fascia.
  addBrickWall(16.5, 5.8, 10.6, mainX, 10.25, mainZ, true);
  addBox(16.9, .2, 10.9, M.concrete, mainX, 13.2, mainZ, false);
  addHipRoof(mainX, 13.3, mainZ, 18.2, 12.4, 3.35, M.roof);
  // Front-facing tower windows, framed individually.
  for (const x of [-48.5, -43, -37.5]) addWindow(x, 10.25, mainZ + 5.42, 1.75, 2.35);
  // Lower façade: repeated windows, central glazed entry and a projecting canopy.
  for (const x of [-52, -46.5, -39.5, -34]) addWindow(x, 4.35, mainZ + 6.62, 2.05, 2.15);
  addBox(3.35, 3.05, .18, M.concrete, mainX, 1.72, mainZ + 6.68, false);
  addBox(2.9, 2.65, .08, M.glassLight, mainX, 1.78, mainZ + 6.8, false);
  addBox(13.5, .24, 4.2, M.green, mainX, 6.15, mainZ + 8.25, false);
  addBox(13.8, .12, 4.35, M.gold, mainX, 6.3, mainZ + 8.25, false);
  for (const x of [-48.5, -37.5]) addBox(.22, 5.3, .22, M.concrete, x, 2.85, mainZ + 9.5, false);
  // Institutional plaque on the central façade.
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(10.5, 1.15),
    new THREE.MeshBasicMaterial({ map: addSignTexture('PORTARIA PRINCIPAL', 'EXÉRCITO BRASILEIRO', 1024, 180), toneMapped: false })
  );
  plaque.position.set(mainX, 7.0, mainZ + 6.72);
  site.add(plaque);

  // ── TWO COMPLETE GUARDHOUSES, balanced left and right of the central approach.
  function guardhouse(x, z, label) {
    addBrickWall(5.7, 3.65, 5.0, x, 1.83, z, true);
    addBox(5.95, .18, 5.25, M.concrete, x, 3.72, z, false);
    // Front observation window with masonry surround and visible side window.
    addWindow(x, 2.28, z + 2.57, 2.45, 1.45);
    addWindow(x + 2.91, 2.28, z, 1.5, 1.35);
    // Side door with a glazed upper panel and a handle.
    addBox(.13, 2.35, .95, M.green, x - 2.91, 1.25, z - .55, false);
    addBox(.08, .95, .62, M.glassLight, x - 2.82, 1.78, z - .55, false);
    addBox(.12, .12, .12, M.gold, x - 2.78, 1.18, z - .2, false);
    addHipRoof(x, 3.82, z, 6.45, 5.75, 1.65, M.roof);
    addBox(2.6, .12, .18, M.gold, x, 3.96, z + 2.9, false);
    // A small illuminated nameplate makes the booth feel occupied and finished.
    addBox(1.8, .48, .08, M.green, x, 3.0, z + 2.63, false);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.65, .34), new THREE.MeshBasicMaterial({
      map: addSignTexture(label, '', 512, 128), toneMapped: false
    }));
    plate.position.set(x, 3.0, z + 2.69);
    site.add(plate);
    addSlab(7.1, 6.2, M.concrete, x, z, .09, 'Calçada da guarita');
    addBox(5.95, .12, .16, M.concreteDark, x, .15, z + 3.2, false);
    // Small wall-mounted light.
    addBox(.42, .16, .2, M.glow, x + 2.35, 3.15, z + 2.62, false);
  }
  guardhouse(-65, 2.1, 'PORTARIA');
  guardhouse(-21, 2.1, 'PORTARIA');

  // ── APPROACH DETAILS: decorative bollards, signs and lane markers.
  function bollard(x, z) {
    addBox(.28, .9, .28, M.metal, x, .48, z, true);
    addBox(.32, .12, .32, M.gold, x, .96, z, false);
    addBox(.12, .24, .12, M.glow, x, .65, z + .16, false);
  }
  for (const x of [-74, -12]) for (const z of [4, 9, 18]) bollard(x, z);
  function wayfindingSign(x, z, title, subtitle) {
    addBox(.16, 2.0, .16, M.metal, x, 1.0, z, false);
    addBox(2.0, .85, .12, M.green, x, 2.15, z, false);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.82, .68), new THREE.MeshBasicMaterial({
      map: addSignTexture(title, subtitle, 768, 256), toneMapped: false
    }));
    sign.position.set(x, 2.15, z + .075); site.add(sign);
  }
  wayfindingSign(-77, 20, 'ENTRADA', 'EXÉRCITO BRASILEIRO');
  wayfindingSign(-9, 20, 'ACESSO', 'ÁREA INTERNA');

  // Fila única de acesso: faixa própria, marcas individuais no piso e balizadores alinhados.
  // Cada retângulo representa a posição de uma pessoa, sem objetos suspensos ou sobrepostos.
  const queueX = -29.5;
  addLine(queueX - 1.05, -4, queueX - 1.05, -27, .10, M.yellow, .16);
  addLine(queueX + 1.05, -4, queueX + 1.05, -27, .10, M.yellow, .16);
  for (let i = 0; i < 8; i++) {
    const z = -5.5 - i * 2.65;
    addBox(1.05, .035, 1.45, M.white, queueX, .17, z, false, `Posição ${i + 1} da fila única`);
    addBox(.10, .04, .10, M.yellow, queueX, .20, z - .78, false);
  }
  // Placa de orientação voltada para quem chega à entrada.
  addBox(.14, 1.9, .14, M.metal, queueX, .95, -29.5, false);
  addBox(3.8, .85, .14, M.green, queueX, 2.0, -29.5, false);
  const queueSign = new THREE.Mesh(new THREE.PlaneGeometry(3.55, .65), new THREE.MeshBasicMaterial({
    map: addSignTexture('FILA ÚNICA', 'AGUARDE SUA VEZ', 768, 256), toneMapped: false
  }));
  queueSign.position.set(queueX, 2.0, -29.40); site.add(queueSign);

  // ── OPEN FORECOURT: buildings set back from the central plaza and boulevard.
  function campusBuilding(x, z, w, d, h, wallMat, title) {
    addBox(w, h, d, wallMat, x, h / 2 + .04, z, true, title);
    addBox(w + .45, .32, d + .45, M.roof, x, h + .2, z, false);
    addBox(w + .15, .16, .22, M.gold, x, h + .4, z + d / 2 + .1, false);
    addBox(2.25, 2.65, .14, M.glass, x, 1.38, z + d / 2 + .09, false);
    for (const side of [-1, 1]) {
      for (let floor = 0; floor < Math.max(1, Math.floor(h / 3)); floor++) {
        addWindow(x + side * w * .29, 2.25 + floor * 2.55, z + d / 2 + .12, 1.45, 1.12);
      }
    }
    // Entrance steps are shallow and share the forecourt datum.
    addSlab(4.2, 2.2, M.concrete, x, z + d / 2 + 1.15, .09);
  }
  campusBuilding(-68, -67, 18, 12, 7, M.green2, 'Alojamento');
  campusBuilding(-43, -68, 17, 12, 6, M.concreteDark, 'Administração');
  campusBuilding(-18, -67, 17, 12, 5, M.green2, 'Refeitório');
  campusBuilding(-68, -91, 14, 10, 4.5, M.concreteDark, 'Enfermaria');
  campusBuilding(-40, -92, 23, 12, 5, M.green, 'Garagem');
  campusBuilding(-13, -91, 14, 11, 4, M.green2, 'Almoxarifado');

  // Training ground stays off the main arrival axis, with a clean rectangular surface.
  addSlab(28, 24, M.concreteDark, -69, -43, .055, 'Área de treinamento');
  for (let x = -81; x <= -57; x += 8) addLine(x, -54, x, -32, .11, M.white, .15);
  for (const z of [-55, -31]) addLine(-82, z, -56, z, .11, M.white, .15);
  for (const x of [-79, -71, -63, -55]) {
    addBox(1.15, 1.2, 1.15, M.green, x, .66, -43, true);
    addBox(2.3, .12, .16, M.gold, x, 1.32, -43, false);
  }

  // ── PUBLIC-REALM FINISHES: planted edges and human-scale lighting.
  const treeTrunk = new THREE.MeshStandardMaterial({ color: 0x55432e, roughness: 1 });
  const crownMats = [0x31543a, 0x3e6441, 0x27452f].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
  function ornamentalTree(x, z, scale = 1) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, 2.6 * scale, 7), treeTrunk);
    trunk.position.set(x, 1.3 * scale, z); trunk.castShadow = true; site.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 7), crownMats[(Math.abs(Math.round(x + z)) % crownMats.length)]);
    crown.position.set(x, 3.1 * scale, z); crown.scale.set(1.45 * scale, 1.05 * scale, 1.35 * scale); crown.castShadow = true; site.add(crown);
    obstacles.push({ x, z, halfW: .55 * scale, halfD: .55 * scale });
  }
  for (const z of [-12, -28, -47, -62, -80]) {
    ornamentalTree(-81.5, z, .9);
    ornamentalTree(-4.5, z, .9);
  }
  for (const x of [-78, -8]) {
    addBox(.18, 4.8, .18, M.lamp, x, 2.4, -14, false);
    addBox(1.05, .18, .42, M.lamp, x + .45, 4.72, -14, false);
    addBox(.46, .22, .42, M.glow, x + .95, 4.68, -14, false);
    addBox(.18, 4.8, .18, M.lamp, x, 2.4, -48, false);
    addBox(1.05, .18, .42, M.lamp, x + .45, 4.72, -48, false);
    addBox(.46, .22, .42, M.glow, x + .95, 4.68, -48, false);
  }

  // Small flagpoles are decorative campus elements, positioned away from the drive.
  for (const x of [-77, -9]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.055, .09, 7.5, 8), M.gold);
    pole.position.set(x, 3.75, -24); pole.castShadow = true; site.add(pole);
    addBox(1.7, .9, .055, M.green, x + .85, 6.55, -24, false);
  }

  // Coordinate transform: local +Z faces the city. Rotate the entire campus once.
  site.rotation.y = Math.PI / 2;
  site.position.set(-8, 0, -78);

  // Transform local obstacle rectangles into world-aligned AABBs after the 90° rotation.
  const worldObstacles = obstacles.map(o => ({
    x: -8 + o.z,
    z: -78 - o.x,
    halfW: o.halfD,
    halfD: o.halfW
  }));

  // Player begins on the city side of the gate, facing the monumental entrance.
  return { obstacles: worldObstacles, spawn: { x: 8.5, z: -35 } };
}
