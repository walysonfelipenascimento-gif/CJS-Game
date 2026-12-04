import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createCigsDiningInterior(scene,heightAt){
 const root=new THREE.Group();root.name='CIGS — cozinha e refeitório detalhados';scene.add(root);
 const obstacles=[],targets=[];
 const y=heightAt(-143,64);
 const mat={
  steel:new THREE.MeshStandardMaterial({color:0x9ca7a4,metalness:.62,roughness:.38}),
  darkSteel:new THREE.MeshStandardMaterial({color:0x45524f,metalness:.5,roughness:.52}),
  tile:new THREE.MeshStandardMaterial({color:0xd8d8ce,roughness:.82}),
  wood:new THREE.MeshStandardMaterial({color:0x79583c,roughness:.86}),
  edge:new THREE.MeshStandardMaterial({color:0x3c493f,roughness:.82}),
  glass:new THREE.MeshStandardMaterial({color:0x9bb9b3,metalness:.15,roughness:.22}),
  white:new THREE.MeshStandardMaterial({color:0xe7e7dc,roughness:.8}),
  green:new THREE.MeshStandardMaterial({color:0x426449,roughness:.9}),
  food:new THREE.MeshStandardMaterial({color:0xb68b4c,roughness:.9}),
  screen:new THREE.MeshStandardMaterial({color:0x18302a,emissive:0x173c2d,emissiveIntensity:.35})
 };
 const box=(w,h,d,m,x,yy,z,cast=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,yy,z);o.castShadow=cast;o.receiveShadow=true;root.add(o);return o;};
 const obstacle=(x,z,w,d)=>obstacles.push({x,z,halfW:w/2+.12,halfD:d/2+.12});
 const notice=(title,message)=>{
  let el=document.querySelector('#world-notice');
  if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.94)',color:'#f2efdf',font:'12px/1.45 system-ui',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}
  el.innerHTML='<strong></strong><br><span></span>';el.querySelector('strong').textContent=title;el.querySelector('span').textContent=message;el.style.display='block';clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',3000);
 };
 const interact=(mesh,title,message)=>{mesh.userData.diningAction=()=>notice(title,message);targets.push(mesh);};
 // Central serving island, with separate service and collection zones.
 box(8.2,.16,1.35,mat.darkSteel,-143,y+.08,61.8,false);
 box(8,.88,1.2,mat.steel,-143,y+.58,61.8);
 box(8.25,.12,1.42,mat.white,-143,y+1.08,61.8);
 for(let i=0;i<4;i++){
  const x=-146+i*2;
  box(1.45,.045,.88,mat.food,x,y+1.17,61.75,false);
  const cover=box(1.5,.32,.94,mat.glass,x,y+1.38,61.75,false);
  interact(cover,'BALCÃO DE DISTRIBUIÇÃO','Área de atendimento do refeitório. Selecione a refeição no balcão.');
 }
 // Kitchen worktops along the rear wall: preparation, hot-food counter and washing.
 for(const x of [-150,-143,-136]){
  box(5.6,.14,1.15,mat.darkSteel,x,y+.08,69.1,false);
  box(5.45,.9,1.02,mat.steel,x,y+.58,69.1);
  box(5.7,.12,1.22,mat.white,x,y+1.08,69.1);
 }
 // Preparation station: cutting boards, ingredient trays and wall shelves.
 box(2.3,.07,.72,mat.wood,-150,y+1.19,69.1,false);
 for(let i=0;i<3;i++)box(.52,.12,.48,mat.food,-151+i*.72,y+1.3,69.08,false);
 box(4.8,.12,.22,mat.darkSteel,-150,y+2.05,69.75,false);
 for(let i=0;i<4;i++)box(.82,.5,.16,mat.white,-151.8+i*1.2,y+2.38,69.73,false);
 const prep=box(1.15,.18,.18,mat.green,-150,y+1.55,68.48,false);
 interact(prep,'BANCADA DE PREPARO','Estação de organização e preparação de alimentos.');
 // Hot-food service equipment is represented as closed, non-operational appliances.
 for(let i=0;i<3;i++){
  const x=-144.8+i*1.8;
  box(1.35,.16,.78,mat.darkSteel,x,y+1.18,69.08,false);
  box(1.12,.12,.58,mat.edge,x,y+1.31,69.08,false);
  box(1.2,.045,.62,mat.steel,x,y+1.39,69.08,false);
 }
 const hot=box(1.1,.16,.16,mat.green,-143,y+1.58,68.52,false);
 interact(hot,'ÁREA DE REFEIÇÕES','Equipamentos de apoio e conservação do serviço de refeições.');
 // Washing station with two basins and visible taps.
 for(let i=0;i<2;i++){
  const x=-136.9+i*1.55;
  box(1.15,.08,.72,mat.darkSteel,x,y+1.18,69.08,false);
  box(.82,.08,.48,mat.glass,x,y+1.25,69.08,false);
  const tap=box(.08,.42,.08,mat.steel,x,y+1.48,68.78,false);
  box(.42,.07,.08,mat.steel,x+.17,y+1.65,68.78,false);
  interact(tap,'ÁREA DE HIGIENIZAÇÃO','Ponto de lavagem e organização dos utensílios.');
 }
 // Tall cold-storage cabinets with handles.
 for(let i=0;i<2;i++){
  const x=-152.5+i*1.45;
  box(1.22,2.55,1.12,mat.white,x,y+1.28,67.25);
  box(.045,2.28,.055,mat.darkSteel,x+.55,y+1.28,66.67,false);
  const door=box(.08,.28,.12,mat.steel,x+.54,y+1.25,66.61,false);
  interact(door,'ARMÁRIO DE ARMAZENAMENTO','Compartimento de armazenamento do refeitório.');
  obstacle(x,67.25,1.22,1.12);
 }
 // Dining tables and benches in the visitor seating area.
 for(const x of [-149.5,-136.5]){
  for(const z of [64.8,68.0]){
   box(3.25,.14,1.45,mat.wood,x,y+1.02,z);
   for(const dx of [-1.35,1.35])for(const dz of [-.48,.48]){
    box(.12,1,.12,mat.darkSteel,x+dx,y+.5,z+dz,false);
   }
   for(const dz of [-1.15,1.15]){
    box(2.6,.16,.42,mat.green,x,y+.48,z+dz);
    obstacle(x,z+dz,2.6,.42);
   }
   obstacle(x,z,3.25,1.45);
  }
 }
 // Drinking-water station by the entrance-side wall.
 box(.9,1.85,.75,mat.steel,-133.1,y+.93,59.1);
 box(.62,.52,.12,mat.darkSteel,-133.1,y+1.38,58.7,false);
 box(.12,.09,.18,mat.glass,-133.1,y+1.12,58.65,false);
 const water=box(.25,.12,.12,mat.green,-133.1,y+1.65,58.67,false);
 interact(water,'BEBEDOURO','Ponto de água potável para quem utiliza o espaço.');
 obstacle(-133.1,59.1,.9,.75);
 // Waste sorting and tray return point.
 for(let i=0;i<3;i++){
  const x=-137+i*.82;
  box(.68,.95,.68,mat.green,x,y+.48,59.1);
  box(.72,.08,.72,mat.darkSteel,x,y+.99,59.1,false);
 }
 const returnPoint=box(.35,.12,.12,mat.food,-136.2,y+1.08,58.7,false);
 interact(returnPoint,'DEVOLUÇÃO DE BANDEJAS','Área de devolução e separação de utensílios.');
 // Soft ceiling fixtures and a simple washable wall finish accent.
 for(const x of [-149,-143,-137]){
  const fixture=box(2.2,.07,.34,mat.white,x,y+3.65,64.4,false);
  fixture.material=mat.white;
 }
 return {obstacles,interact(raycaster,pointer,camera){
  raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(targets,true);
  if(!hits.length)return false;
  let o=hits[0].object;while(o&&!o.userData.diningAction)o=o.parent;
  if(!o)return false;o.userData.diningAction();return true;
 }};
}
