import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createCigsSupportComplex(scene,heightAt){
 const root=new THREE.Group();root.name='CIGS — centro administrativo, convivência e saúde';scene.add(root);
 const obstacles=[],targets=[];
 const M={
  wall:new THREE.MeshStandardMaterial({color:0xc8c7b8,roughness:.95}),
  inner:new THREE.MeshStandardMaterial({color:0xaeb5a8,roughness:.95}),
  floor:new THREE.MeshStandardMaterial({color:0x777b70,roughness:1}),
  roof:new THREE.MeshStandardMaterial({color:0x2c4033,roughness:.9}),
  trim:new THREE.MeshStandardMaterial({color:0xd7cdb6,roughness:.9}),
  glass:new THREE.MeshStandardMaterial({color:0x648b8b,roughness:.25,metalness:.12}),
  wood:new THREE.MeshStandardMaterial({color:0x76563b,roughness:.9}),
  metal:new THREE.MeshStandardMaterial({color:0x39443e,metalness:.3,roughness:.7}),
  green:new THREE.MeshStandardMaterial({color:0x3c6543,roughness:1}),
  gold:new THREE.MeshStandardMaterial({color:0xc5a86a,metalness:.3,roughness:.55}),
  screen:new THREE.MeshStandardMaterial({color:0x172d2d,emissive:0x183b38,emissiveIntensity:.5})
 };
 const box=(w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;};
 const addObs=(x,z,w,d)=>obstacles.push({x,z,halfW:w/2+.12,halfD:d/2+.12});
 function sign(text,x,y,z,w=9){
  const c=document.createElement('canvas');c.width=900;c.height=180;const g=c.getContext('2d');g.fillStyle='#1b3829';g.fillRect(0,0,900,180);g.strokeStyle='#c6ad72';g.lineWidth=8;g.strokeRect(5,5,890,170);g.fillStyle='#f4ecd9';g.font='bold 54px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,450,90);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,1.8),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);root.add(m);
 }
 function notice(title,msg){let el=document.querySelector('#world-notice');if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.92)',color:'#f2efdf',font:'12px/1.45 system-ui',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}el.innerHTML='<strong></strong><br><span></span>';el.querySelector('strong').textContent=title;el.querySelector('span').textContent=msg;el.style.display='block';clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',2800);}
 function target(mesh,title,detail,action){mesh.userData.cigsSupport={title,detail,action};targets.push(mesh);}
 function building({name,x,z,w,d,rooms,kind}){
  const y=heightAt(x,z),h=4.2,front=z-d/2;
  box(w,.24,d,M.floor,x,y+.12,z);
  // Four perimeter walls, with a wide central doorway on the front.
  box(w,h,.42,M.wall,x,y+2.1,z+d/2);
  box(w,h,.42,M.wall,x,y+2.1,z-d/2);
  box(.42,h,d,M.wall,x-w/2,y+2.1,z);
  box(.42,h,d,M.wall,x+w/2,y+2.1,z);
  addObs(x,z+d/2,w,.42);addObs(x-w/2,z,.42,d);addObs(x+w/2,z,.42,d);
  // Split the front wall to form a real entrance opening.
  box((w-5.2)/2,h,.42,M.wall,x-(w+5.2)/4,y+2.1,front);
  box((w-5.2)/2,h,.42,M.wall,x+(w+5.2)/4,y+2.1,front);
  addObs(x-(w+5.2)/4,front,(w-5.2)/2,.42);addObs(x+(w+5.2)/4,front,(w-5.2)/2,.42);
  box(w+1,.25,d+1,M.roof,x,y+4.35,z);
  box(7,.2,3,M.roof,x,y+4.35,front-1.3);
  for(const dx of [-3.1,3.1])box(.28,4.2,.28,M.trim,x+dx,y+2.1,front-2.2);
  // Open-plan corridor and room dividers with broad passages.
  for(let i=1;i<rooms;i++){
   const px=x-w/2+i*w/rooms;
   box(.16,3.2,d-2.4,M.inner,px,y+1.6,z);
   addObs(px,z,.16,d-2.4);
  }
  // Reception counter and service stations.
  box(4,.95,1.1,M.wood,x,y+.65,z-4);
  for(let i=0;i<rooms;i++){
   const rx=x-w/2+(i+.5)*w/rooms;
   box(2.1,.12,1.1,M.wood,rx,y+1,z+2);
   box(.9,.08,.12,M.screen,rx,y+1.55,z+2);
   const panel=box(1.2,1.15,.12,M.screen,rx,y+2.25,z-d/2+.28);
   target(panel,name+' — atendimento', 'Consultar este setor do complexo',()=>notice(name,detailFor(kind,i)));
   // chairs and benches
   box(.85,.18,.82,M.green,rx,y+.48,z+3.2);
   box(.85,.8,.14,M.green,rx,y+.9,z+3.55);
  }
  for(let i=0;i<Math.max(3,rooms+1);i++){
   const wx=x-w/2+2.4+i*(w-4.8)/(Math.max(3,rooms));
   box(1.8,1.45,.12,M.glass,wx,y+2.55,z+d/2+.23);
  }
  sign(name,x,y+3.35,front-.24,Math.min(w-2,12));
  // Double entrance doors: both leaves toggle between open and closed.
  const doorL=box(2.45,2.9,.14,M.glass,x-1.25,y+1.48,front-.04);
  const doorR=box(2.45,2.9,.14,M.glass,x+1.25,y+1.48,front-.04);
  const state={open:false};
  const toggle=()=>{state.open=!state.open;doorL.rotation.y=state.open?-.95:0;doorR.rotation.y=state.open?.95:0;notice(name,state.open?'Entrada aberta.':'Entrada fechada.');};
  target(doorL,'Entrada de '+name,'Toque para abrir ou fechar',toggle);target(doorR,'Entrada de '+name,'Toque para abrir ou fechar',toggle);
  // Interior lights and planted forecourt.
  for(const dx of [-w/3,0,w/3]){const l=new THREE.PointLight(0xffd9a5,.38,11,2);l.position.set(x+dx,y+3.5,z);root.add(l);}
  box(w+7,.12,8,M.floor,x,y+.04,front-6);
  for(const dx of [-w/2-2,w/2+2]){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.14,.22,3.5,7),M.wood);trunk.position.set(x+dx,y+1.75,front-6);root.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),M.green);crown.position.set(x+dx,y+4,front-6);crown.scale.y=.8;root.add(crown);addObs(x+dx,front-6,.6,.6);}
 }
 function detailFor(kind,i){
  if(kind==='admin')return ['Recepção e informações institucionais.','Secretaria e atendimento administrativo.','Sala de reuniões e planejamento.','Auditório e espaço de apresentações.'][Math.min(i,3)];
  if(kind==='dining')return ['Refeitório e convivência.','Balcão de atendimento.','Área de mesas.'][Math.min(i,2)];
  return ['Recepção da enfermaria.','Consultório de atendimento.','Sala de observação e apoio.'][Math.min(i,2)];
 }
 // Three separate facilities connected by a pedestrian spine and a shared plaza.
 building({name:'CENTRO ADMINISTRATIVO',x:-178,z:64,w:25,d:17,rooms:4,kind:'admin'});
 building({name:'REFEITÓRIO E CONVIVÊNCIA',x:-143,z:64,w:21,d:15,rooms:3,kind:'dining'});
 building({name:'ENFERMARIA',x:-160,z:96,w:17,d:13,rooms:3,kind:'health'});
 const pathMat=new THREE.MeshStandardMaterial({color:0x8a806a,roughness:1});
 for(let i=0;i<18;i++){const z=54+i*2.7,x=-160+Math.sin(i*.24)*2.5;const p=new THREE.Mesh(new THREE.BoxGeometry(5,.1,2.2),pathMat);p.position.set(x,heightAt(x,z)+.07,z);root.add(p);}
 // Visitor parking: 14 bays, clear pedestrian island and sign.
 const asphalt=new THREE.MeshStandardMaterial({color:0x343a38,roughness:1}),line=new THREE.MeshStandardMaterial({color:0xe8e3d5});
 box(25,.14,19,asphalt,-205,heightAt(-205,66)+.08,66);
 for(let i=0;i<7;i++)for(const side of [-1,1]){
  const x=-214+i*3,z=66+side*5.5;box(.08,.03,8,line,x,heightAt(x,z)+.18,z);
 }
 sign('ESTACIONAMENTO · VISITANTES',-205,heightAt(-205,66)+2.1,76,12);
 return {obstacles,interact(raycaster,pointer,camera){raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(targets,true);if(!hits.length)return false;let o=hits[0].object;while(o&&!o.userData.cigsSupport)o=o.parent;if(!o)return false;o.userData.cigsSupport.action();return true;}};
}
