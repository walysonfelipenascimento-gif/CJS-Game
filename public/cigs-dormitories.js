import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Dormitórios CIGS — reconstrução detalhada.
 * Peças repetidas são agrupadas em InstancedMesh por dimensão/material;
 * somente elementos móveis e alvos de interação permanecem como meshes individuais.
 */
export function createCigsDormitories(scene, heightAt) {
  const root = new THREE.Group();
  root.name = 'CIGS — dormitórios reconstruídos';
  scene.add(root);
  const obstacles = [];
  const interactables = [];
  const batches = new Map();
  const dummy = new THREE.Object3D();

  const mat = (color, roughness = .86, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const M = {
    concrete: mat(0x777a70, .96), floor: mat(0x79583e, .92),
    floorAlt: mat(0x896747, .92), wall: mat(0xb9b8a9, .94),
    wallLower: mat(0x52635d, .91), trim: mat(0xd0c8b5, .78),
    roof: mat(0x26352f, .92), roofEdge: mat(0x17251f, .88),
    steel: mat(0x414b49, .58, .62), steelDark: mat(0x293431, .66, .52),
    mattress: mat(0xc9c9bc, .98), pillow: mat(0xe4e2d6, .96),
    blanket: mat(0x536b51, .98), blanketAlt: mat(0x66765b, .98),
    divider: mat(0xc2c8bf, .82),
    wood: mat(0x75543b, .9), woodLight: mat(0x9a7652, .9),
    locker: mat(0x4b625c, .7, .25), lockerDoor: mat(0x60746c, .68, .22),
    brass: mat(0xb49a61, .38, .68), glass: mat(0x71908d, .28, .12),
    ceramic: mat(0xd9ddd6, .34), mirror: mat(0x9db7b7, .18, .72),
    tile: mat(0xaeb5ad, .74), dark: mat(0x26352e, .94),
    crate: mat(0x435b50, .82), lamp: mat(0xffdfaa, .35)
  };

  function staticBox(w, h, d, material, x, y, z, rx = 0, ry = 0, rz = 0) {
    // Um lote por material, usando geometria unitária e escala por instância.
    // Evita centenas de draw calls para peças com dimensões diferentes.
    const key = Object.keys(M).find(k => M[k] === material) || 'material';
    let batch = batches.get(key);
    if (!batch) {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1), material, 12000);
      mesh.name = 'Dormitório — lote otimizado por material';
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.count = 0;
      root.add(mesh);
      batch = { mesh, count: 0 };
      batches.set(key, batch);
    }
    dummy.position.set(x,y,z);
    dummy.rotation.set(rx,ry,rz);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    if (batch.count >= batch.mesh.instanceMatrix.count) return;
    batch.mesh.setMatrixAt(batch.count++, dummy.matrix);
    batch.mesh.count = batch.count;
    batch.mesh.instanceMatrix.needsUpdate = true;
  }
  function dynamicBox(parent, w,h,d, material,x,y,z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function addObstacle(x,z,w,d) {
    obstacles.push({ x,z,halfW:w/2+.14,halfD:d/2+.14 });
  }
  function addTarget(mesh,title,detail,action) {
    mesh.userData.cigsInteraction = { title,detail,action };
    interactables.push(mesh);
  }
  function cylinder(parent, radiusTop, radiusBottom, height, material, x,y,z,segments=12) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,height,segments),material);
    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function makeSign(text,x,y,z,width=7.4,height=.9) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 180;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1d382b'; ctx.fillRect(0,0,1024,180);
    ctx.strokeStyle = '#c6ad72'; ctx.lineWidth = 9; ctx.strokeRect(7,7,1010,166);
    ctx.fillStyle = '#f2ead8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 58px Arial'; ctx.fillText(text,512,90);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width,height),
      new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
    panel.position.set(x,y,z);
    root.add(panel);
  }
  function notice(title,message) {
    let el = document.querySelector('#world-notice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'world-notice';
      Object.assign(el.style,{
        position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',
        zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',
        border:'1px solid #d2bb7b88',borderRadius:'12px',
        background:'rgba(8,20,14,.94)',color:'#f2efdf',
        font:'12px/1.45 system-ui,sans-serif',textAlign:'center',pointerEvents:'none'
      });
      document.querySelector('#game').appendChild(el);
    }
    el.innerHTML = '<strong></strong><br><span></span>';
    el.querySelector('strong').textContent = title;
    el.querySelector('span').textContent = message;
    el.style.display = 'block';
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => { el.style.display='none'; }, 2800);
  }

  function buildBunk(name,cx,base,z,index) {
    const bunk = new THREE.Group();
    bunk.name = name + ' — beliche ' + index;
    root.add(bunk);
    const y0 = base;
    const postX = [-1.02,1.02], postZ = [-1.48,1.48];
    // Four steel uprights, feet and protective caps.
    for (const px of postX) for (const pz of postZ) {
      staticBox(.105,3.42,.105,M.steel,cx+px,y0+1.71,z+pz);
      cylinder(root,.085,.085,.055,M.brass,cx+px,y0+.08,z+pz,8);
      staticBox(.16,.07,.16,M.steelDark,cx+px,y0+3.43,z+pz);
    }
    // Lower and upper frames, slats, mattresses and bedding.
    for (const level of [0,1]) {
      const y = y0 + .64 + level*1.72;
      staticBox(2.18,.12,3.08,M.steel,cx,y,z);
      for (let k=0;k<7;k++) staticBox(2.04,.055,.12,M.woodLight,cx,y+.09,z-1.28+k*.42);
      staticBox(2.04,.18,2.9,M.mattress,cx,y+.2,z);
      staticBox(1.98,.12,1.52,level?M.blanketAlt:M.blanket,cx,y+.36,z+.55);
      staticBox(.82,.16,.58,M.pillow,cx,y+.39,z-1.05);
      // Guard rails on the upper bunk and a low retaining rail on the lower bunk.
      if (level===1) {
        for (const side of [-1,1]) {
          staticBox(.075,.52,2.95,M.steel,cx+side*1.02,y+.34,z);
          for (let q=0;q<5;q++) staticBox(.065,.48,.065,M.steel,cx+side*1.02,y+.34,z-1.12+q*.56);
        }
        staticBox(2.08,.09,.08,M.steel,cx,y+.57,z-1.49);
      } else {
        staticBox(.075,.28,2.9,M.steel,cx-1.02,y+.2,z);
      }
      // Clickable transparent hit target; the visible bed remains instanced.
      const hit = new THREE.Mesh(new THREE.BoxGeometry(1.92,.32,2.72),
        new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      hit.position.set(cx,y+.27,z);
      root.add(hit);
      const state = { reserved:false };
      addTarget(hit,'Beliche — '+name,'Toque para reservar ou liberar este leito',()=>{
        state.reserved=!state.reserved;
        notice('Alojamento '+name,state.reserved?'Leito reservado neste dispositivo.':'Leito liberado neste dispositivo.');
      });
    }
    // Side ladder with rounded rails and six rungs.
    const ladderX = cx + 1.24;
    for (const dz of [-.88,.88]) {
      const rail = dynamicBox(root,.075,3.05,.075,M.steel,ladderX,y0+1.55,z+dz);
      rail.rotation.x = dz<0?-.05:.05;
    }
    for (let r=0;r<7;r++) staticBox(.1,.075,1.72,M.steel,ladderX,y0+.22+r*.48,z);
    // Individual storage trunk beneath the lower frame.
    staticBox(1.18,.56,.72,M.crate,cx,y0+.29,z+1.92);
    staticBox(.92,.055,.035,M.brass,cx,y0+.42,z+1.55);
    staticBox(.16,.12,.05,M.steelDark,cx+.42,y0+.3,z+1.54);
  }

  function buildBathroom(name,cx,base,cz) {
    const sx=cx+17, sz=cz;
    // Separate attached sanitary wing with open front for clear navigation.
    staticBox(7.8,.18,12.8,M.concrete,sx,base+.02,sz);
    staticBox(7.8,3.15,.22,M.wall,sx,base+1.58,sz+6.3);
    staticBox(.22,3.15,12.8,M.wall,sx-3.9,base+1.58,sz);
    staticBox(.22,3.15,12.8,M.wall,sx+3.9,base+1.58,sz);
    staticBox(7.4,.045,12.4,M.tile,sx,base+.14,sz);
    // Ceramic wall wainscot and top trim.
    for (let i=0;i<6;i++) staticBox(.025,2.45,12.2,M.trim,sx-3.25+i*1.3,base+1.38,sz);
    // Three individual showers: partitions, plumbing, shower heads and drains.
    for (let i=0;i<3;i++) {
      const x=sx-2.45+i*2.45, z=sz+4.25;
      staticBox(1.95,.09,3.45,M.concrete,x,base+.22,z);
      for (const side of [-1,1]) staticBox(.11,2.25,3.45,M.trim,x+side*1.02,base+1.3,z);
      staticBox(1.95,.1,.11,M.trim,x,base+2.4,z-1.68);
      const glass=dynamicBox(root,1.82,1.95,.055,M.glass,x,base+1.28,z+1.68);
      const showerState={open:false};
      addTarget(glass,'Ducha individual','Box de banho do alojamento',()=>{
        showerState.open=!showerState.open;
        glass.rotation.y=showerState.open?-.55:0;
        notice('Área de banho',showerState.open?'Divisória aberta.':'Divisória fechada.');
      });
      cylinder(root,.055,.055,.62,M.steel,x+.72,base+2.02,z+.5,10);
      cylinder(root,.19,.19,.07,M.steel,x+.72,base+2.34,z+.5,12);
      cylinder(root,.14,.14,.035,M.steel,x,base+.19,z+.8,12);
      staticBox(.45,.045,.45,M.steel,x,base+.18,z+.8);
    }
    // Double wash counter with ceramic basins, taps, mirrors and backsplash.
    staticBox(6.25,.18,1.18,M.wood,sx,base+1.02,sz-3.55);
    staticBox(6.25,1.25,.12,M.wall,sx,base+.65,sz-4.15);
    for (const dx of [-1.75,0,1.75]) {
      const basin=cylinder(root,.46,.37,.15,M.ceramic,sx+dx,base+1.15,sz-3.55,20);
      basin.scale.z=.72;
      cylinder(root,.045,.055,.34,M.steel,sx+dx,base+1.39,sz-3.91,8);
      staticBox(1.12,.86,.045,M.mirror,sx+dx,base+2.18,sz-4.18);
      staticBox(1.25,.06,.07,M.trim,sx+dx,base+2.65,sz-4.18);
    }
    // Three WC cubicles with partitions, hinged doors and complete toilet props.
    for (let i=0;i<3;i++) {
      const x=sx-2.45+i*2.45,z=sz-.1;
      staticBox(2.2,2.18,.12,M.trim,x,base+1.1,z+1.12);
      staticBox(.12,2.18,2.25,M.trim,x-1.04,base+1.1,z);
      staticBox(.12,2.18,2.25,M.trim,x+1.04,base+1.1,z);
      cylinder(root,.38,.42,.38,M.ceramic,x,base+.42,z+.48,18);
      const bowl=new THREE.Mesh(new THREE.TorusGeometry(.28,.085,8,18),M.ceramic);
      bowl.rotation.x=Math.PI/2;bowl.position.set(x,base+.64,z+.48);root.add(bowl);
      staticBox(.62,.78,.25,M.ceramic,x,base+1.0,z+1.02);
      const door=dynamicBox(root,1.76,1.9,.085,M.wood,x,base+.98,z-.12);
      const state={open:false};
      addTarget(door,'Cabine sanitária','Toque para abrir ou fechar a porta',()=>{
        state.open=!state.open;door.rotation.y=state.open?-.92:0;
        notice('Sanitário',state.open?'Cabine aberta.':'Cabine fechada.');
      });
      staticBox(.12,.12,.08,M.brass,x+.68,base+1.0,z-.2);
    }
    // Bench, hooks, towel shelf, waste bin and ceiling lighting.
    staticBox(4.4,.22,.7,M.wood,sx,base+.52,sz-1.7);
    staticBox(4.4,.07,.72,M.steel,sx,base+.37,sz-1.7);
    for(let i=0;i<4;i++) {
      const hook=cylinder(root,.035,.035,.22,M.brass,sx-1.5+i,base+2.0,sz-5.9,8);
      hook.rotation.x=Math.PI/2;
    }
    staticBox(.9,1.1,.9,M.dark,sx+3.05,base+.7,sz-5.25);
    const light=new THREE.PointLight(0xffe2b5,.45,12,2);
    light.position.set(sx,base+2.8,sz);root.add(light);
    makeSign('SANITÁRIOS',sx,base+2.95,sz-6.42,4.5,.58);
    addObstacle(sx-3.9,sz,.22,12.8);addObstacle(sx+3.9,sz,.22,12.8);
    addObstacle(sx,sz+6.3,7.8,.22);
  }

  function buildDorm(name,cx,cz) {
    const base=heightAt(cx,cz)+.04;
    const w=27,d=20,front=cz-d/2,back=cz+d/2,wallH=3.85;
    // Concrete foundation, timber floor, skirting and individually readable floorboards.
    staticBox(w+1,.28,d+1,M.concrete,cx,base-.14,cz);
    staticBox(w,.16,d,M.floor,cx,base+.06,cz);
    for(let i=0;i<35;i++) {
      const x=cx-13+i*.76;
      staticBox(.025,.018,d-.35,M.woodLight,x,base+.15,cz);
    }
    staticBox(w,.12,.18,M.woodLight,cx,base+.22,front+.18);
    staticBox(w,.12,.18,M.woodLight,cx,base+.22,back-.18);
    // Exterior walls: dark lower panels, light upper plaster, and a wide entrance.
    staticBox(w,2.25,.3,M.wallLower,cx,base+1.125,back);
    staticBox(w,1.45,.3,M.wall,cx,base+3.0,back);
    staticBox(.3,wallH,d,M.wallLower,cx-w/2,base+wallH/2,cz);
    staticBox(.3,wallH,d,M.wallLower,cx+w/2,base+wallH/2,cz);
    staticBox(9.4,wallH,.3,M.wallLower,cx-8.8,base+wallH/2,front);
    staticBox(9.4,wallH,.3,M.wallLower,cx+8.8,base+wallH/2,front);
    staticBox(9.4,1.55,.3,M.wall,cx-8.8,base+3.05,front);
    staticBox(9.4,1.55,.3,M.wall,cx+8.8,base+3.05,front);
    // Interior wall bands, corner trims and structural posts.
    for(const x of [cx-13.32,cx+13.32]) {
      staticBox(.08,.14,d,M.trim,x,base+2.45,cz);
      staticBox(.08,.14,d,M.trim,x,base+3.78,cz);
    }
    for(const x of [cx-12.9,cx+12.9]) for(const z of [front+.45,back-.45])
      staticBox(.22,wallH,.22,M.wood,x,base+wallH/2,z);
    // Gabled roof, eaves, ridge beam and visible rafters.
    const roofL=dynamicBox(root,w+1,.24,11.1,M.roof,cx,base+4.48,cz-4.7);
    roofL.rotation.x=-.18;
    const roofR=dynamicBox(root,w+1,.24,11.1,M.roof,cx,base+4.48,cz+4.7);
    roofR.rotation.x=.18;
    staticBox(w+1.4,.22,.28,M.roofEdge,cx,base+5.45,cz);
    for(let i=0;i<9;i++) {
      const x=cx-12+i*3;
      const beam1=dynamicBox(root,.16,.18,10.8,M.wood,x,base+4.55,cz-4.55);beam1.rotation.x=-.18;
      const beam2=dynamicBox(root,.16,.18,10.8,M.wood,x,base+4.55,cz+4.55);beam2.rotation.x=.18;
    }
    for(const z of [front-.55,back+.55]) staticBox(w+1.2,.18,.24,M.roofEdge,cx,base+4.0,z);
    // Main entrance canopy and two hinged timber-and-metal doors.
    staticBox(8.2,.18,2.1,M.roof,cx,base+4.02,front-1.0);
    for(const x of [cx-4,cx+4]) staticBox(.2,3.6,.2,M.trim,x,base+1.8,front-1.8);
    const doorL=new THREE.Group();doorL.position.set(cx-2.25,base,front-.04);root.add(doorL);
    const leafL=dynamicBox(doorL,2.18,3.05,.12,M.wood,1.09,1.55,0);
    staticBox(1.9,2.78,.045,M.lockerDoor,cx-1.16,base+1.55,front-.12);
    const doorR=new THREE.Group();doorR.position.set(cx+2.25,base,front-.04);root.add(doorR);
    dynamicBox(doorR,2.18,3.05,.12,M.wood,-1.09,1.55,0);
    for(const [group,side] of [[doorL,1],[doorR,-1]]) {
      const state={open:false};
      addTarget(group,'Entrada '+name,'Toque para abrir ou fechar as portas do alojamento',()=>{
        state.open=!state.open;group.rotation.y=state.open?side*.92:0;
        notice(name,state.open?'Entrada aberta.':'Entrada fechada.');
      });
    }
    // Windows with frames, sills and crossbars on both long walls.
    for(const side of [-1,1]) for(let i=0;i<4;i++) {
      const z=cz-6.4+i*4.25,x=cx+side*13.48;
      const pane=dynamicBox(root,.055,1.22,1.72,M.glass,x,base+2.72,z);
      staticBox(.12,1.48,.11,M.trim,x+side*.035,base+2.72,z-.94);
      staticBox(.12,1.48,.11,M.trim,x+side*.035,base+2.72,z+.94);
      staticBox(.12,.11,1.98,M.trim,x+side*.035,base+2.03,z);
      staticBox(.12,.11,1.98,M.trim,x+side*.035,base+3.41,z);
      staticBox(.15,.075,1.82,M.wood,x+side*.08,base+2.72,z);
      pane.material=M.glass;
    }
    // Eight double bunks per block: sixteen sleeping places with ladders and footlockers.
    let bunkIndex=0;
    for(const side of [-1,1]) for(let row=0;row<4;row++) {
      const x=cx+side*8.65,z=cz-6.25+row*4.15;
      buildBunk(name,x,base,z,++bunkIndex);
    }
    // Short hospital-style privacy dividers: one pair of beds per bay.
    // They sit just inside the bed rows and leave the central circulation aisle clear.
    for(let row=0;row<4;row++) {
      const rowZ=cz-6.25+row*4.15;
      for(const side of [-1,1]) {
        const screenX=cx+side*7.38;
        staticBox(.12,1.52,2.35,M.divider,screenX,base+.98,rowZ);
        staticBox(.16,.09,2.42,M.steelDark,screenX,base+1.77,rowZ);
        for(const dz of [-1.08,1.08])
          staticBox(.10,1.62,.10,M.steel,screenX,base+.98,rowZ+dz);
        staticBox(.16,.08,.16,M.steelDark,screenX,base+.08,rowZ-1.08);
        staticBox(.16,.08,.16,M.steelDark,screenX,base+.08,rowZ+1.08);
      }
    }
    // Lockers, name plates, hooks, benches and equipment shelves at the rear.
    for(let i=0;i<8;i++) {
      const x=cx-10.8+i*3.08,z=back-.42;
      staticBox(1.0,2.3,.82,M.locker,x,base+1.25,z);
      const lockerDoor=dynamicBox(root,.86,2.12,.075,M.lockerDoor,x,base+1.25,z-.45);
      staticBox(.08,.15,.07,M.brass,x+.3,base+1.25,z-.51);
      const state={open:false};
      addTarget(lockerDoor,'Armário individual','Toque para abrir ou fechar o armário',()=>{
        state.open=!state.open;lockerDoor.rotation.y=state.open?-.82:0;
        notice('Armário individual',state.open?'Armário aberto.':'Armário fechado.');
      });
      staticBox(.76,.035,.62,M.woodLight,x,base+2.46,z);
    }
    staticBox(4.4,.18,.72,M.wood,cx,base+.52,cz+8.15);
    staticBox(4.4,.07,.76,M.steel,cx,base+.36,cz+8.15);
    for(let i=0;i<4;i++) {
      const hook=cylinder(root,.035,.035,.2,M.brass,cx-1.5+i,base+2.05,back-.8,8);
      hook.rotation.x=Math.PI/2;
    }
    // Ceiling fixtures, wall lights, ventilation grilles and a large wall noticeboard.
    for(const x of [cx-8,cx,cx+8]) {
      staticBox(.75,.12,.75,M.steelDark,x,base+3.82,cz);
      const lamp=dynamicBox(root,.56,.1,.56,M.lamp,x,base+3.72,cz);
      const point=new THREE.PointLight(0xffdfb4,.55,15,2);
      point.position.set(x,base+3.45,cz);root.add(point);
    }
    for(const side of [-1,1]) for(let i=0;i<3;i++) {
      const x=cx+side*13.31,z=cz-5+i*5;
      staticBox(.07,.62,1.25,M.steel,x,base+3.05,z);
      for(let k=0;k<4;k++) staticBox(.09,.045,1.12,M.trim,x+side*.045,base+2.82+k*.15,z);
    }
    staticBox(4.5,1.55,.12,M.wood,cx,base+2.5,back-.22);
    staticBox(4.18,1.25,.04,M.trim,cx,base+2.5,back-.15);
    makeSign(name,cx,base+3.28,front-.22,7.8,.82);
    makeSign('QUADRO DE AVISOS',cx,base+2.52,back-.1,4.0,.62);
    // Outside paved apron, approach path and planted perimeter.
    staticBox(w+4,.14,5.5,M.concrete,cx,base-.02,front-3.1);
    staticBox(4,.1,10,M.woodLight,cx,base+.02,front-8.0);
    for(const x of [cx-14.2,cx+14.2]) {
      staticBox(.28,.22,3.8,M.trim,x,base+.08,front-2.6);
      addObstacle(x,cz, .28, d);
    }
    addObstacle(cx,back,w,.3);
    addObstacle(cx-8.8,front,9.4,.3);
    addObstacle(cx+8.8,front,9.4,.3);
    addObstacle(cx-w/2,cz,.3,d);
    addObstacle(cx+w/2,cz,.3,d);
    // Interior partitions frame the sanitary/storage end without blocking the center aisle.
    staticBox(.16,2.9,4.2,M.wallLower,cx-5.2,base+1.45,cz+7.7);
    staticBox(.16,2.9,4.2,M.wallLower,cx+5.2,base+1.45,cz+7.7);
    buildBathroom(name,cx,base,cz+1);
  }

  buildDorm('ALOJAMENTO A',-112,112);
  buildDorm('ALOJAMENTO B',-76,112);

  // Pedestrian connection, low garden edging and sheltered outdoor seating.
  const pathMat=M.concrete;
  for(let i=0;i<17;i++) {
    const z=89+i*1.75,x=-94+Math.sin(i*.24)*1.8;
    staticBox(4.6,.1,1.65,pathMat,x,heightAt(x,z)+.06,z);
  }
  for(const [x,z] of [[-133,96],[-133,128],[-55,96],[-55,128],[-94,145]]) {
    const y=heightAt(x,z);
    cylinder(root,.22,.38,4.8,M.wood,x,y+2.4,z,8);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.55,1),mat(0x31583a,.98));
    crown.position.set(x,y+5,z);crown.scale.y=.78;crown.castShadow=true;root.add(crown);
    obstacles.push({x,z,halfW:.7,halfD:.7});
  }

  return {
    obstacles,
    interact(raycaster,pointer,camera) {
      raycaster.setFromCamera(pointer,camera);
      const hits=raycaster.intersectObjects(interactables,true);
      const hit=hits.find(h=>{
        let object=h.object;
        while(object&&!object.userData.cigsInteraction)object=object.parent;
        return !!object;
      });
      if(!hit)return false;
      let target=hit.object;
      while(target&&!target.userData.cigsInteraction)target=target.parent;
      if(!target)return false;
      target.userData.cigsInteraction.action();
      return true;
    }
  };
}
