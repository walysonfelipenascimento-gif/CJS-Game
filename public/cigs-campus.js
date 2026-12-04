import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * First CIGS campus block: accessible administrative building, interior rooms,
 * marked visitor parking and a shared click/tap interaction registry.
 * Coordinates are intentionally kept inside the existing western forest sector.
 */
export function createCigsCampus(scene, heightAt) {
  const root = new THREE.Group();
  root.name = 'CIGS — bloco administrativo e estacionamento';
  scene.add(root);
  const obstacles = [];
  const interactables = [];
  const doors = [];
  const mats = {
    concrete: new THREE.MeshStandardMaterial({ color: 0xb9b8aa, roughness: .92 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xd0cdbd, roughness: .95 }),
    wallInner: new THREE.MeshStandardMaterial({ color: 0xb7b9a9, roughness: .96 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x27352d, roughness: .82 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x344238, roughness: .9 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x42616a, roughness: .22, metalness: .18 }),
    glassBright: new THREE.MeshStandardMaterial({ color: 0xa9c1bd, emissive: 0x263b36, emissiveIntensity: .22, roughness: .28 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x74543a, roughness: .88 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x343c38, metalness: .58, roughness: .45 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc5a86a, metalness: .32, roughness: .48 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x8b8b7d, roughness: 1 }),
    tile: new THREE.MeshStandardMaterial({ color: 0xbbb9aa, roughness: .92 }),
    seat: new THREE.MeshStandardMaterial({ color: 0x384b3d, roughness: .84 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x172b2c, emissive: 0x102d31, emissiveIntensity: .7, roughness: .28 }),
    asphalt: new THREE.MeshStandardMaterial({ color: 0x343a38, roughness: .98 }),
    line: new THREE.MeshStandardMaterial({ color: 0xe7e4d5, roughness: 1 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x526d3e, roughness: 1 })
  };
  const cx = -48, cz = 70, ground = heightAt(cx, cz);
  function box(parent, w, h, d, material, x, y, z, options = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = options.cast !== false;
    mesh.receiveShadow = true;
    if (options.name) mesh.name = options.name;
    parent.add(mesh);
    return mesh;
  }
  function obstacle(x, z, w, d) {
    obstacles.push({ x, z, halfW: w / 2 + .08, halfD: d / 2 + .08 });
  }
  function label(text, width, height, x, y, z, color = '#f1ead7', bg = '#263d30') {
    const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1024, 256);
    grad.addColorStop(0, bg); grad.addColorStop(1, '#101e18');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#c7ae72'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, 1004, 236);
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 76px Arial'; ctx.fillText(text, 512, 128);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    mesh.position.set(x, y, z); root.add(mesh); return mesh;
  }
  function addInteractable(mesh, title, detail, action) {
    mesh.userData.interaction = { title, detail, action };
    interactables.push(mesh);
    return mesh;
  }

  // Arrival forecourt and paved pedestrian connection from the existing CIGS gate.
  box(root, 30, .18, 27, mats.floor, cx, ground + .02, cz, { cast: false });
  box(root, 5.4, .12, 19, mats.asphalt, cx, ground + .13, 56.5, { cast: false });
  for (let i = 0; i < 5; i++) box(root, .12, .025, 1.4, mats.line, cx - 2.25 + i * 1.12, ground + .205, 58, { cast: false });

  // Main single-storey administration block with a real walkable interior.
  const bx = cx, bz = 70, bw = 25, bd = 17, wallH = 3.8, baseY = ground - .43;
  box(root, bw + 1.2, .28, bd + 1.2, mats.concrete, bx, baseY + .14, bz);
  box(root, bw, .18, bd, mats.floor, bx, baseY + .34, bz, { cast: false });

  // Exterior walls are split around a central double-door opening.
  const frontZ = bz - bd / 2, backZ = bz + bd / 2;
  box(root, bw, wallH, .42, mats.wall, bx, baseY + .28 + wallH / 2, backZ);
  box(root, 7.6, wallH, .42, mats.wall, bx - 8.7, baseY + .28 + wallH / 2, frontZ);
  box(root, 7.6, wallH, .42, mats.wall, bx + 8.7, baseY + .28 + wallH / 2, frontZ);
  box(root, .42, wallH, bd, mats.wall, bx - bw / 2, baseY + .28 + wallH / 2, bz);
  box(root, .42, wallH, bd, mats.wall, bx + bw / 2, baseY + .28 + wallH / 2, bz);
  obstacle(bx, backZ, bw, .42); obstacle(bx - bw / 2, bz, .42, bd); obstacle(bx + bw / 2, bz, .42, bd);
  obstacle(bx - 8.7, frontZ, 7.6, .42); obstacle(bx + 8.7, frontZ, 7.6, .42);

  // Covered entrance, structural columns and layered roof edge.
  box(root, 10.2, .24, 3.5, mats.roof, bx, baseY + 4.35, frontZ - 1.35);
  for (const x of [bx - 4.8, bx + 4.8]) {
    box(root, .38, 4.3, .38, mats.concrete, x, baseY + 2.15, frontZ - 2.7);
    obstacle(x, frontZ - 2.7, .42, .42);
  }
  box(root, bw + .9, .24, bd + .9, mats.roof, bx, baseY + 4.18, bz);
  // A long skylight keeps the rooms legible from inside without an opaque ceiling.
  box(root, 12.5, .1, 2.1, mats.glassBright, bx, baseY + 4.28, bz - 1.5);
  const adminSign = label('CIGS · ADMINISTRAÇÃO', 9.2, 1.05, bx, baseY + 3.15, frontZ - .225); adminSign.rotation.y = Math.PI;
  label('RECEPÇÃO', 3.5, .72, bx - 8.7, baseY + 2.75, frontZ + .23, '#efe5ca', '#405b42');

  // Door leaves rotate from their hinges and are genuinely clickable.
  const doorGroup = new THREE.Group(); doorGroup.position.set(bx - 1.65, baseY + .34, frontZ - .08); root.add(doorGroup);
  const leftDoor = box(doorGroup, 1.58, 2.85, .16, mats.glass, .79, 1.425, 0);
  const rightDoorPivot = new THREE.Group(); rightDoorPivot.position.set(3.3, 0, 0); doorGroup.add(rightDoorPivot);
  box(root, 3.18, 2.85, .12, mats.glassBright, bx - 3.25, baseY + 1.765, frontZ - .02);
  box(root, 3.18, 2.85, .12, mats.glassBright, bx + 3.25, baseY + 1.765, frontZ - .02);
  const rightDoor = box(rightDoorPivot, 1.58, 2.85, .16, mats.glass, -.79, 1.425, 0);
  box(doorGroup, .08, 2.95, .2, mats.gold, 1.65, 1.475, 0);
  const doorState = { open: false, target: 0 };
  const toggleDoor = () => {
    doorState.open = !doorState.open; doorState.target = doorState.open ? -1.25 : 0;
  };
  addInteractable(leftDoor, 'Porta principal', 'Toque para abrir ou fechar a entrada', toggleDoor);
  addInteractable(rightDoor, 'Porta principal', 'Toque para abrir ou fechar a entrada', toggleDoor);
  doors.push({ group: doorGroup, pivot: rightDoorPivot, state: doorState });

  // Interior reception and circulation hall.
  box(root, 4.2, .92, 1.15, mats.wood, bx - 8.1, baseY + .95, bz - 5.25);
  box(root, 4.35, .12, 1.25, mats.gold, bx - 8.1, baseY + 1.48, bz - 5.25);
  box(root, 2.8, .08, 1.1, mats.dark, bx - 8.1, baseY + 1.55, bz - 5.25);
  label('ATENDIMENTO', 3.4, .55, bx - 8.1, baseY + 2.05, bz - 4.55, '#eee6d1', '#344a39');

  // Secretary office partition; openings are left clear for walking through.
  const partY = baseY + 1.7;
  box(root, .18, 3.1, 5.2, mats.wallInner, bx - 4.1, partY, bz + 4.7); obstacle(bx - 4.1, bz + 4.7, .18, 5.2);
  box(root, 5.5, 3.1, .18, mats.wallInner, bx - 7.2, partY, bz + 1.8); obstacle(bx - 7.2, bz + 1.8, 5.5, .18);
  box(root, .18, 3.1, 5.2, mats.wallInner, bx + 4.2, partY, bz + 4.7); obstacle(bx + 4.2, bz + 4.7, .18, 5.2);
  // Secretary desk and interactive chair.
  box(root, 2.7, .16, 1.2, mats.wood, bx - 7.2, baseY + .98, bz + 2.6);
  box(root, .55, .12, .55, mats.dark, bx - 7.2, baseY + 1.14, bz + 2.6);
  const chair = new THREE.Group(); chair.position.set(bx - 7.2, baseY + .35, bz - 6.05); root.add(chair);
  box(chair, .82, .16, .82, mats.seat, 0, .5, 0); box(chair, .82, .9, .14, mats.seat, 0, .98, -.34);
  box(chair, .12, .48, .12, mats.metal, -.28, .24, 0); box(chair, .12, .48, .12, mats.metal, .28, .24, 0);
  addInteractable(chair, 'Cadeira da secretaria', 'Assento interativo demonstrativo', () => showNotice('Cadeira da secretaria', 'A interação de sentar será conectada ao controlador de personagem na próxima etapa.'));

  // Meeting room: large table, seats, presentation display and a wall plaque.
  const mx = bx + 5.8, mz = bz - 1.4;
  box(root, 7.6, .18, 2.25, mats.wood, mx, baseY + .98, mz);
  for (const x of [-2.8, 2.8]) for (const z of [-.65, .65]) box(root, .18, .92, .18, mats.metal, mx + x, baseY + .48, mz + z);
  for (let i = 0; i < 8; i++) {
    const x = mx - 3.4 + (i % 4) * 2.25, z = mz + (i < 4 ? -1.85 : 1.85);
    const seat = new THREE.Group(); seat.position.set(x, baseY + .2, z); root.add(seat);
    box(seat, .72, .14, .72, mats.seat, 0, .5, 0); box(seat, .72, .82, .13, mats.seat, 0, .94, -.29);
    box(seat, .1, .45, .1, mats.metal, -.25, .23, 0); box(seat, .1, .45, .1, mats.metal, .25, .23, 0);
    addInteractable(seat, 'Cadeira da sala de reuniões', 'Assento interativo demonstrativo', () => showNotice('Sala de reuniões', 'A interação de sentar será conectada ao controlador de personagem na próxima etapa.'));
  }
  const display = box(root, 4.2, 2.15, .14, mats.screen, mx, baseY + 2.35, bz - 7.9);
  addInteractable(display, 'Painel de reuniões', 'Abrir painel institucional', () => showNotice('Painel de reuniões', 'Sala de reuniões do CIGS — painel de apresentação.'));
  label('SALA DE REUNIÕES', 4.6, .62, mx, baseY + 3.25, bz - 7.7, '#f1ead7', '#263b30');

  // A second classroom / briefing space with rows of tables and a clickable information board.
  const classX = bx - 1.2, classZ = bz - 5.4;
  for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
    const x = classX - 3.5 + col * 3.5, z = classZ + row * 2.1;
    box(root, 1.45, .12, .72, mats.wood, x, baseY + .9, z);
    box(root, .12, .82, .12, mats.metal, x - .48, baseY + .43, z);
    box(root, .12, .82, .12, mats.metal, x + .48, baseY + .43, z);
  }
  const board = box(root, 4.8, 1.55, .12, mats.screen, classX, baseY + 2.1, bz - 8.15);
  addInteractable(board, 'Quadro da sala de instrução', 'Consultar informações da sala', () => showNotice('Sala de instrução', 'Ambiente de aprendizagem e reuniões do complexo.'));
  label('SALA DE INSTRUÇÃO', 4.8, .62, classX, baseY + 3.1, bz - 8.05);

  // Exterior glazing, sunshades and downlights make the block read as a finished facility.
  for (let i = 0; i < 5; i++) {
    const x = bx - 9.2 + i * 4.6;
    box(root, 2.65, 1.55, .12, mats.glassBright, x, baseY + 2.55, backZ + .24);
    box(root, 2.9, .12, .5, mats.roof, x, baseY + 3.38, backZ + .45);
  }
  for (const x of [bx - 9, bx + 9]) {
    const light = new THREE.PointLight(0xffd59a, .55, 10, 2);
    light.position.set(x, baseY + 3.2, frontZ + 2.5); root.add(light);
  }

  // Visitor parking with ten marked spaces, wheel stops and low landscape islands.
  const parkX = -72, parkZ = 70;
  box(root, 17, .16, 25, mats.asphalt, parkX, ground + .06, parkZ, { cast: false });
  for (let i = 0; i < 10; i++) {
    const x = parkX - 7.2 + (i % 5) * 3.6;
    const z = parkZ + (i < 5 ? -4.5 : 4.5);
    box(root, .09, .025, 7.5, mats.line, x + 1.7, ground + .16, z, { cast: false });
    box(root, .09, .025, 7.5, mats.line, x - 1.7, ground + .16, z, { cast: false });
    box(root, 2.8, .12, .18, mats.concrete, x, ground + .18, z - 3.4, { cast: false });
  }
  box(root, 1.2, .18, 1.2, mats.grass, parkX - 9.2, ground + .13, parkZ, { cast: false });
  box(root, 1.2, .18, 1.2, mats.grass, parkX + 9.2, ground + .13, parkZ, { cast: false });
  const parkingSign = label('ESTACIONAMENTO · VISITANTES', 11, .8, parkX, ground + 2.4, parkZ + 12.7); parkingSign.rotation.y = Math.PI;

  // Low perimeter bollards guide pedestrians without turning the campus into a maze.
  for (let i = 0; i < 7; i++) {
    const x = bx - 12 + i * 4;
    box(root, .22, .82, .22, mats.metal, x, ground + .43, frontZ - 5.3);
  }

  function showNotice(title, message) {
    let node = document.querySelector('#world-notice');
    if (!node) {
      node = document.createElement('div'); node.id = 'world-notice';
      Object.assign(node.style, { position: 'absolute', left: '50%', bottom: '110px', transform: 'translateX(-50%)', zIndex: '25', padding: '12px 16px', maxWidth: 'min(88vw,420px)', border: '1px solid #d2bb7b88', borderRadius: '12px', background: 'rgba(8,20,14,.9)', color: '#f2efdf', font: '12px/1.45 system-ui,sans-serif', textAlign: 'center', boxShadow: '0 10px 32px #0008', pointerEvents: 'none' });
      document.querySelector('#game').appendChild(node);
    }
    node.innerHTML = '<strong></strong><br><span></span>';
    node.querySelector('strong').textContent = title;
    node.querySelector('span').textContent = message;
    node.style.display = 'block';
    clearTimeout(node._hideTimer); node._hideTimer = setTimeout(() => { node.style.display = 'none'; }, 2600);
  }

  function interact(raycaster, pointer, camera) {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    const hit = hits.find(item => {
      let obj = item.object;
      while (obj && !obj.userData.interaction) obj = obj.parent;
      return !!obj;
    });
    if (!hit) return false;
    let target = hit.object;
    while (target && !target.userData.interaction) target = target.parent;
    const data = target.userData.interaction;
    data.action();
    if (data.title !== 'Porta principal') showNotice(data.title, data.detail);
    return true;
  }

  function update(dt) {
    const door = doors[0];
    if (door) {
      const target = door.state.target;
      door.group.rotation.y = THREE.MathUtils.damp(door.group.rotation.y, target < 0 ? target : 0, 8, dt);
      door.pivot.rotation.y = THREE.MathUtils.damp(door.pivot.rotation.y, target > 0 ? target : 0, 8, dt);
    }
  }

  return { obstacles, interactables, update, interact, showNotice };
}
