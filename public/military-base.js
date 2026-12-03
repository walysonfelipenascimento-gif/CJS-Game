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
  slab(78,20,concrete,-43,7,.03);
  slab(78,7,asphalt,-43,2,.14);
  for(const x of [-67,-61,-49,-43,-31,-25,-13,-7])box(.18,.025,18,white,x,.25,1,false);
  // Double civilian queue lanes, military pedestrian lane and military vehicle lane.
  for(const x of [-70,-64,-58,-52]){box(.12,.025,11,gold,x,.27,5,false);box(1.1,.035,1.1,white,x,.28,9,false);}
  for(const x of [-44,-38]){box(.12,.025,10,gold,x,.27,5,false);}
  for(const x of [-20,-14]){box(.14,.025,13,gold,x,.27,4,false);}
  // Monumental gate: two tall pillars supporting a raised overhead beam.
  for(const x of [-80,-6]){
    box(3.2,9,3.2,deep,x,4.5,-1,true);
    box(3.55,.32,3.55,gold,x,8.95,-1,false);
    box(2.5,5.8,.18,green,x,4.6,.72,false);
    box(1.55,1.25,.22,gold,x,6.5,.86,false);
  }
  box(77,1.8,3.2,deep,-43,9.3,-1,false);
  box(77,.22,3.35,gold,-43,10.28,-1,false);
  box(22,.42,.12,gold,-43,9.35,.72,false);
  // Large vertical E.B. identification panel centered above the road.
  box(10,2.2,.35,green,-43,8.05,.86,false);
  box(9.35,1.72,.12,gold,-43,8.05,1.08,false);
  // Overhead lane labels make the three access types immediately readable.
  function laneSign(label,x,width){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#203b2d';ctx.fillRect(0,0,512,128);
    ctx.strokeStyle='#c8aa69';ctx.lineWidth=8;ctx.strokeRect(5,5,502,118);
    ctx.fillStyle='#f0e5c7';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,64,470);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(width,1.8),new THREE.MeshStandardMaterial({map:texture,roughness:.8}));
    panel.position.set(x,4.5,-3.35);panel.castShadow=true;group.add(panel);
  }
  laneSign('DUPLA FILA CIVIL',-60,15);
  laneSign('ACESSO MILITAR',-38,11);
  laneSign('VEÍCULOS MILITARES',-18,13);
  // Guard kiosks set beside the pedestrian lanes; intentionally stylized game props.
  function kiosk(x,z){
    box(4,3.1,4,concrete,x,1.65,z,true);
    box(4.15,.22,4.15,deep,x,3.3,z,false);
    box(2.7,1.15,.12,glass,x,2.25,z+2.06,false);
    box(1.1,.12,.18,gold,x,1.55,z+2.15,false);
    box(.3,2.2,.3,gold,x-1.55,1.1,z+2.1,false);
  }
  kiosk(-57,-5);kiosk(-29,-5);
  // Simple lane dividers and decorative raised barriers.
  for(const x of [-75,-69,-51,-45,-41,-35,-27,-21,-17,-11])box(.32,.7,.32,gold,x,.45,-5,true);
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
  return {obstacles,spawn:{x:-43,z:17}};
}
