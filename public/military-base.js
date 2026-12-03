import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createMilitaryBase(scene){
  const group=new THREE.Group();group.name='Complexo Militar E.B.';scene.add(group);
  const obstacles=[];
  const mat=(color,roughness=.9,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
  const concrete=mat(0xb9b8aa),dark=mat(0x303b37),green=mat(0x526448),deep=mat(0x263b2d),white=mat(0xe5e1d2),glass=mat(0x243d43,.25,.2),gold=mat(0xc8aa69,.45,.35),asphalt=mat(0x343a3b),grass=mat(0x647b43);
  function box(w,h,d,material,x,y,z,collide=false){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    if(collide)obstacles.push({x,z,halfW:w/2+.5,halfD:d/2+.5});
    return mesh;
  }
  function slab(w,d,material,x,z,y=.08){return box(w,.16,d,material,x,y,z,false);}
  // One continuous concrete campus apron: no stacked terrain slabs or disconnected pads.
  slab(82,116,concrete,-43,-40,-.10);
  // A single broad asphalt avenue runs through the entry and into the open forecourt.
  slab(60,92,asphalt,-43,-39,.035);
  // The gate apron remains level and connected to the avenue; pedestrian paving stays at its edges.
  slab(11,34,concrete,-77,-1,.045);
  slab(11,34,concrete,-9,-1,.045);
  const laneYellow=mat(0xf0c43d),laneWhite=mat(0xf4f0df),laneBlack=mat(0x202b29);
  // Two civilian lanes: paired solid yellow edge lines and dashed white lane separators.
  for(const x of [-65,-59,-53,-47]){
    box(.13,.04,19,laneYellow,x-.18,.25,3,false);
    box(.13,.04,19,laneYellow,x+.18,.25,3,false);
  }
  for(const x of [-56]){
    for(let z=-5;z<=12;z+=5)box(.16,.04,2.8,laneWhite,x,.26,z,false);
  }
  // Military vehicle lane is wider and visually distinct from the civilian queue.
  for(const x of [-35,-19])box(.18,.04,20,laneYellow,x,.26,3,false);
  for(const x of [-43,-27])for(let z=-5;z<=11;z+=4)box(.14,.035,2.1,laneWhite,x,.27,z,false);
  // Double transverse warning bands and a broad striped pedestrian crossing.
  for(const z of [10.2,11.05])box(58,.045,.18,laneYellow,-43,.29,z,false);
  for(let x=-69;x<=-17;x+=2.5)box(1.35,.045,3.2,laneWhite,x,.3,13.1,false);
  // Monumental but slimmer modern portal frame: clear opening, structural steel and a crisp sign fascia.
  for(const x of [-72,-14]){
    box(2.35,8.1,3.25,deep,x,4.05,-1,true);
    box(2.55,.22,3.45,gold,x,8.18,-1,false);
    box(1.35,5.4,.16,green,x,4.1,.72,false);
    box(.82,.82,.2,gold,x,6.7,.84,false);
    box(2.5,.12,3.6,laneBlack,x,8.32,-1,false);
  }
  box(59.5,1.65,2.8,deep,-43,9.12,-1,false);
  box(60,.12,2.95,gold,-43,10.02,-1,false);
  box(60,.12,2.95,laneBlack,-43,8.22,-1,false);
  function signTexture(title,subtitle,width=2048,height=256){
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,0,height);grad.addColorStop(0,'#35483b');grad.addColorStop(1,'#14241b');
    ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle='#d3b875';ctx.lineWidth=8;ctx.strokeRect(8,8,width-16,height-16);
    ctx.fillStyle='#f7f1e4';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 112px Georgia';ctx.fillText(title,width/2,subtitle?height*.42:height*.52,width-120);
    if(subtitle){ctx.font='34px Arial';ctx.fillStyle='#e0d1a9';ctx.fillText(subtitle,width/2,height*.79,width-150);}
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  const fascia=new THREE.Mesh(new THREE.PlaneGeometry(56,1.35),new THREE.MeshBasicMaterial({map:signTexture('EXÉRCITO BRASILEIRO','PORTARIA PRINCIPAL'),toneMapped:false}));
  fascia.position.set(-43,9.12,.43);group.add(fascia);
  // Raised striped boom gates make the portal read as a real controlled entrance, without blocking play.
  const armCanvas=document.createElement('canvas');armCanvas.width=512;armCanvas.height=64;
  const actx=armCanvas.getContext('2d');actx.fillStyle='#f3eee1';actx.fillRect(0,0,512,64);
  for(let x=-64;x<576;x+=96){actx.fillStyle='#c93b32';actx.beginPath();actx.moveTo(x,0);actx.lineTo(x+42,0);actx.lineTo(x+106,64);actx.lineTo(x+64,64);actx.closePath();actx.fill();}
  const armTexture=new THREE.CanvasTexture(armCanvas);armTexture.colorSpace=THREE.SRGBColorSpace;
  const armMat=new THREE.MeshStandardMaterial({map:armTexture,roughness:.7});
  function boomGate(x,z){
    box(.34,1.65,.34,laneBlack,x,1.02,z,true);
    box(.52,.2,.52,gold,x,1.9,z,false);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(5.2,.16,.16),armMat);
    arm.position.set(x+2.2,3.25,z);arm.rotation.z=-.72;arm.castShadow=true;group.add(arm);
    box(.22,.22,.22,laneBlack,x+4.25,1.95,z,false);
  }
  boomGate(-63,5.8);boomGate(-51,5.8);boomGate(-27,5.8);
  // Separate pedestrian turnstile approach, visually distinct from the vehicle lanes.
  for(const x of [-12,-8]){box(.18,1.25,.18,laneBlack,x,.68,5,false);box(1.8,.08,.12,gold,x-.9,1.28,5,false);}
  // Modern lane signal heads mounted above the approach.
  function laneSignal(x,z,state){
    box(.16,2.7,.16,laneBlack,x,1.35,z,false);
    box(.72,.9,.28,laneBlack,x,2.95,z,false);
    const signal=mat(state==='open'?0x42b96b:0xc94a3e,.35,.15);
    box(.24,.24,.12,signal,x,3.08,z+.17,false);
  }
  laneSignal(-59,1,'open');laneSignal(-47,1,'open');laneSignal(-27,1,'open');
  // Concrete barriers remain at the edges, keeping the centre of each marked lane open.
  const barrierMat=mat(0xc9c9c0);
  function roadBarrier(x,z){
    const shape=new THREE.Shape();shape.moveTo(-1.8,0);shape.lineTo(1.8,0);shape.lineTo(1.35,1.05);shape.lineTo(-1.35,1.05);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:.8,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.06,bevelThickness:.06});
    const barrier=new THREE.Mesh(geometry,barrierMat);barrier.position.set(x,.18,z-.4);barrier.castShadow=true;barrier.receiveShadow=true;group.add(barrier);
  }
  roadBarrier(-72,16);roadBarrier(-14,16);
  // Command / reception building rises behind the gate, with a taller central tower.
  const brick=mat(0x8b765c),brickDark=mat(0x655744),roof=mat(0x303b3c),frame=mat(0xb9b5a8);
  const brickTextureCanvas=document.createElement('canvas');brickTextureCanvas.width=512;brickTextureCanvas.height=512;
  const bctx=brickTextureCanvas.getContext('2d');bctx.fillStyle='#88745b';bctx.fillRect(0,0,512,512);
  for(let row=0;row<24;row++)for(let col=0;col<12;col++){
    const bx=col*44+(row%2)*-22+2,by=row*21+2;
    bctx.fillStyle=(row+col)%2?'#a18a6c':'#79644d';bctx.fillRect(bx,by,40,17);
    bctx.strokeStyle='#594a3a';bctx.lineWidth=2;bctx.strokeRect(bx,by,40,17);
  }
  const brickMap=new THREE.CanvasTexture(brickTextureCanvas);
  const brickWall=new THREE.MeshStandardMaterial({map:brickMap,roughness:1});
  box(24,8,13,brickWall,-25,4.12,-28,true);
  box(23,.35,14,frame,-25,8.25,-28,false);
  box(16,5.5,11,brickWall,-25,10.95,-28,true);
  // Four-sided hipped roof with a visible ridge silhouette, like the reference building.
  const towerRoof=new THREE.Mesh(new THREE.ConeGeometry(9.1,3.4,4),roof);
  towerRoof.rotation.y=Math.PI/4;towerRoof.position.set(-25,15.35,-28);towerRoof.castShadow=true;towerRoof.receiveShadow=true;group.add(towerRoof);
  // Tower windows and a central emblem.
  for(const x of [-29,-25,-21]){
    box(1.45,2.35,.14,glass,x,11.0,-22.38,false);
    box(1.65,.12,.22,frame,x,9.78,-22.3,false);
  }
  box(2.2,1.25,.18,gold,-25,13.15,-22.28,false);
  for(const x of [-33,-29,-21,-17]){
    box(2.25,2.1,.16,frame,x,4.5,-21.38,false);
    box(1.92,1.76,.12,glass,x,4.5,-21.27,false);
    box(2.35,.12,.2,frame,x,3.38,-21.24,false);
  }
  box(3.2,3.2,.18,frame,-25,1.85,-21.32,false);
  box(2.82,2.82,.12,glass,-25,1.85,-21.19,false);
  // Discreet institutional plaque on the command building's front façade.
  const plaqueCanvas=document.createElement('canvas');plaqueCanvas.width=1024;plaqueCanvas.height=160;
  const plaqueCtx=plaqueCanvas.getContext('2d');plaqueCtx.fillStyle='#263a30';plaqueCtx.fillRect(0,0,1024,160);
  plaqueCtx.strokeStyle='#c8ad76';plaqueCtx.lineWidth=7;plaqueCtx.strokeRect(5,5,1014,150);
  plaqueCtx.fillStyle='#f1ead9';plaqueCtx.font='bold 58px Georgia';plaqueCtx.textAlign='center';plaqueCtx.textBaseline='middle';
  plaqueCtx.fillText('PORTARIA PRINCIPAL',512,82);
  const plaqueTexture=new THREE.CanvasTexture(plaqueCanvas);plaqueTexture.colorSpace=THREE.SRGBColorSpace;
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(9.5,1.35),new THREE.MeshStandardMaterial({map:plaqueTexture,roughness:.75}));
  plaque.position.set(-25,7.05,-21.18);group.add(plaque);
  // Contemporary command-building frontage: glazed entrance canopy, metal fins and a stone plinth.
  const canopy=new THREE.Mesh(new THREE.BoxGeometry(13,.22,4.2),dark);
  canopy.position.set(-25,5.65,-19.25);canopy.castShadow=true;group.add(canopy);
  for(const x of [-30.5,-19.5]){
    const post=new THREE.Mesh(new THREE.BoxGeometry(.22,5.3,.22),frame);
    post.position.set(x,2.85,-18.2);post.castShadow=true;group.add(post);
  }
  for(const x of [-34,-31,-19,-16]){
    box(.18,4.8,.22,gold,x,4.1,-21.05,false);
  }
  box(12,.22,.35,frame,-25,.38,-21.15,false);
  // Two brick guardhouses in front of the main building, with hipped roofs.
  function guardhouse(x,z){
    box(5.2,3.5,4.8,brickWall,x,1.85,z,true);
    box(5.45,.22,5.05,deep,x,3.62,z,false);
    // Compact four-sided hipped roof with dark metal finish.
    const boothRoof=new THREE.Mesh(new THREE.ConeGeometry(4.05,1.45,4),roof);
    boothRoof.rotation.y=Math.PI/4;boothRoof.position.set(x,4.18,z);boothRoof.castShadow=true;boothRoof.receiveShadow=true;group.add(boothRoof);
    box(2.65,1.7,.18,frame,x,2.35,z+2.46,false);
    box(2.35,1.4,.12,glass,x,2.38,z+2.57,false);
    box(2.85,.16,.28,frame,x,1.55,z+2.62,false);
    box(.16,1.7,.2,frame,x-1.28,2.35,z+2.56,false);
    box(.16,1.7,.2,frame,x+1.28,2.35,z+2.56,false);
    box(1.15,2.2,.16,deep,x-1.85,1.25,z+2.5,false);
    // Side glazing, masonry corner piers and a crisp roof fascia finish each booth.
    box(1.55,1.45,.14,glass,x+2.62,2.35,z-.25,false);
    box(.18,3.35,.22,frame,x-2.55,1.85,z+2.35,false);
    box(.18,3.35,.22,frame,x+2.55,1.85,z+2.35,false);
    box(5.65,.16,5.25,frame,x,3.78,z,false);
    box(2.4,.14,.28,gold,x,4.1,z+2.5,false);
  }
  guardhouse(-66,3.4);guardhouse(-20,3.4);
  // The forecourt is an extension of the same paved avenue, not a separate overlapping island.
  // Keep the centre open; buildings and training areas sit beyond the circulation corridor.
  slab(60,24,concrete,-43,-23,.065);
  // A broad internal spine continues from the forecourt toward the campus buildings.
  slab(12,58,asphalt,-43,-64,.075);
  slab(54,8,asphalt,-43,-50,.075);
  // Raised pale curbs frame the avenue without cutting across its surface.
  for(const x of [-50,-36])box(.22,.18,58,frame,x,.16,-64,false);
  for(let z=-39;z>=-88;z-=8){
    box(.16,.028,3.4,white,-43,.18,z,false);
  }
  // Buildings grouped beyond the open forecourt.
  function building(x,z,w,d,h,wall,roof=deep){
    box(w,h,d,wall,x,h/2+.12,z,true);
    box(w+.45,.35,d+.45,roof,x,h+.27,z,false);
    box(w+.2,.18,.22,gold,x,h+.48,z-d/2-.12,false);
    const front=z+d/2+.08;
    box(2.2,2.55,.18,glass,x,1.38,front,false);
    box(2.55,.18,.3,concrete,x,2.72,front,false);
    for(let floor=0;floor<Math.max(1,Math.floor(h/3));floor++){
      for(let side of [-1,1])box(1.5,1.15,.12,glass,x+side*w*.29,2.2+floor*2.7,front,false);
    }
    return {x,z,w,d};
  }
  const barracks=building(-68,-68,18,12,7,green);
  const admin=building(-43,-68,16,12,6,concrete);
  const dining=building(-18,-68,16,12,5,green);
  const infirmary=building(-68,-88,14,10,4.5,concrete);
  const garage=building(-39,-89,24,12,5,dark);
  const storage=building(-12,-89,14,12,4,green);
  // Garage doors and a few stylized parked service vehicles (decorative only).
  for(const x of [-46,-39,-32])box(5,.12,.16,white,x,2.2,-82.85,false);
  // Physical training ground relocated to the far side of the campus spine.
  const trainingSurface=mat(0x777c70);
  slab(48,24,trainingSurface,-68,-50,.09);
  for(let x=-89;x<=-47;x+=10)box(.12,.025,22,white,x,.19,-50,false);
  for(let z of [-61,-39])box(46,.025,.12,white,-68,.19,z,false);
  const obstacleMat=mat(0x4b5b45);
  for(const x of [-84,-72,-60,-48]){
    box(1.2,1.2,1.2,obstacleMat,x,.9,-50,true);
    box(3,.18,.18,gold,x,1.65,-50,false);
  }
  // Parade flagpoles and campus lighting.
  for(const x of [-75,-11]){
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,8,8),gold);pole.position.set(x,4,-18);pole.castShadow=true;group.add(pole);
    box(2.1,1.1,.08,green,x+1.05,7.1,-18,false);
  }
  const lamp=mat(0x28322d,.55,.45),glow=mat(0xffdf9a,.3);
  for(const [x,z] of [[-76,-17],[-10,-17],[-76,-45],[-10,-45],[-76,-76],[-10,-76]]){
    box(.16,4.5,.16,lamp,x,2.25,z,false);box(.8,.18,.5,glow,x,4.48,z,false);
  }
  // Low perimeter markers define the compound without enclosing the central arrival space.
  for(let x=-77;x<=-9;x+=4){box(.28,.8,.28,deep,x,.4,-96,true);}
  // Rotate the complete installation so the gate faces the town's westbound avenue.
  // Local +Z becomes world +X; the entrance sits at the end of the town street.
  const centerX=-43,centerZ=-35;
  group.rotation.y=Math.PI/2;
  group.position.set(-8,0,-78);
  const worldObstacles=obstacles.map(o=>({
    x:centerX+(o.z-centerZ),
    z:centerZ-(o.x-centerX),
    halfW:o.halfD,
    halfD:o.halfW
  }));
  return {obstacles:worldObstacles,spawn:{x:9,z:-35}};
}
