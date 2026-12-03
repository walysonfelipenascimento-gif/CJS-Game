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
  // Clearing and organized campus footprint, west of the existing town.
  slab(78,112,grass,-43,-35,-.08);
  slab(70,100,asphalt,-43,-35,.015);
  // Broad approach apron and three visibly separated access lanes.
  slab(64,20,concrete,-43,7,.03);
  slab(60,7,asphalt,-43,2,.14);
  for(const x of [-69,-63,-57,-51,-35,-29,-23,-17])box(.18,.025,18,white,x,.25,1,false);
  // Double civilian queue lanes, military pedestrian lane and military vehicle lane.
  for(const x of [-65,-59,-53,-47]){box(.12,.025,11,gold,x,.27,5,false);box(1.1,.035,1.1,white,x,.28,9,false);}
  for(const x of [-41,-35]){box(.12,.025,10,gold,x,.27,5,false);}
  for(const x of [-29,-23]){box(.14,.025,13,gold,x,.27,4,false);}
  // Monumental E.B. entrance inspired by a real air-base checkpoint.
  // Two structural piers support one continuous dark fascia with a large readable name.
  for(const x of [-72,-14]){
    box(3.5,9.2,3.8,deep,x,4.6,-1,true);
    box(3.85,.38,4.15,gold,x,9.15,-1,false);
    box(2.75,6.2,.2,green,x,4.65,1.02,false);
    box(1.75,1.35,.24,gold,x,6.7,1.16,false);
  }
  box(61,1.9,3.6,deep,-43,9.45,-1,false);
  box(61.5,.22,3.75,gold,-43,10.52,-1,false);
  box(61.5,.2,3.75,dark,-43,8.42,-1,false);
  // Textured fascia: large uppercase lettering across the full gate.
  function signTexture(title,subtitle,width=2048,height=256){
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,0,height);grad.addColorStop(0,'#34443b');grad.addColorStop(1,'#17251e');
    ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle='#c6ad76';ctx.lineWidth=9;ctx.strokeRect(8,8,width-16,height-16);
    ctx.fillStyle='#f1ead9';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 118px Georgia';ctx.fillText(title,width/2,subtitle?height*.43:height*.52,width-100);
    if(subtitle){ctx.font='36px Arial';ctx.fillStyle='#d5c79e';ctx.fillText(subtitle,width/2,height*.79,width-150);}
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
  }
  const fascia=new THREE.Mesh(new THREE.PlaneGeometry(57,1.55),new THREE.MeshStandardMaterial({map:signTexture('EXÉRCITO BRASILEIRO',''),roughness:.72}));
  fascia.position.set(-43,9.48,.86);group.add(fascia);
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
  }
  guardhouse(-66,3.4);guardhouse(-20,3.4);
  // Concrete vehicle barriers and painted yellow checkpoint markings.
  const barrierMat=mat(0xd0d0c7),yellow=mat(0xe2bd38);
  function roadBarrier(x,z){
    const shape=new THREE.Shape();shape.moveTo(-1.8,0);shape.lineTo(1.8,0);shape.lineTo(1.35,1.05);shape.lineTo(-1.35,1.05);shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:.8,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.06,bevelThickness:.06});
    const barrier=new THREE.Mesh(geometry,barrierMat);barrier.position.set(x,.18,z-.4);barrier.castShadow=true;barrier.receiveShadow=true;group.add(barrier);
  }
  roadBarrier(-66,10);roadBarrier(-48,10);roadBarrier(-30,10);
  for(let x=-72;x<=-14;x+=2.2)box(1.55,.035,.22,yellow,x,.27,12,false);
  for(const x of [-65,-45,-25])box(.18,.035,7,yellow,x,.27,6,false);
  // A separate military vehicle lane stays broad and visually unobstructed.
  // Open arrival plaza immediately after the gate, kept clear for circulation.
  slab(68,24,concrete,-43,-23,.1);
  for(const x of [-73,-13]){box(.3,4,.3,gold,x,2,-35,false);box(1.5,.18,1.5,green,x,4.05,-35,false);}
  // Internal roads branch from the plaza to the buildings and training grounds.
  slab(8,70,asphalt,-43,-62,.2);
  slab(62,7,asphalt,-43,-51,.2);
  for(let z=-43;z>=-87;z-=8)box(.16,.025,3.4,white,-43,.31,z,false);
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
  // Parade / physical training ground with track markings and exercise stations.
  slab(54,26,mat(0x777c70),-43,-50,.22);
  for(let x=-68;x<=-18;x+=10)box(.12,.025,24,white,x,.32,-50,false);
  for(let z of [-62,-38])box(52,.025,.12,white,-43,.32,z,false);
  const obstacleMat=mat(0x4b5b45);
  for(const x of [-61,-49,-37,-25]){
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
