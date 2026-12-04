import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/** Complexo esportivo e de lazer comunitário; atividades recreativas sem combate. */
export function createCigsSportsLeisure(scene,heightAt){
 const root=new THREE.Group();root.name='CIGS — complexo esportivo e de lazer';scene.add(root);
 const obstacles=[],targets=[];
 const cx=-105,cz=202,y=heightAt(cx,cz);
 const M={
  asphalt:new THREE.MeshStandardMaterial({color:0x354c48,roughness:.96}),
  line:new THREE.MeshStandardMaterial({color:0xf0ead7,roughness:.8}),
  green:new THREE.MeshStandardMaterial({color:0x47764a,roughness:1}),
  turf:new THREE.MeshStandardMaterial({color:0x66864d,roughness:1}),
  wood:new THREE.MeshStandardMaterial({color:0x79583e,roughness:.9}),
  metal:new THREE.MeshStandardMaterial({color:0x3b4844,metalness:.45,roughness:.55}),
  wall:new THREE.MeshStandardMaterial({color:0xc7c2b0,roughness:.95}),
  roof:new THREE.MeshStandardMaterial({color:0x344b3b,roughness:.9}),
  glass:new THREE.MeshStandardMaterial({color:0x41616a,metalness:.12,roughness:.25}),
  gold:new THREE.MeshStandardMaterial({color:0xc4a66b,metalness:.3,roughness:.55}),
  blue:new THREE.MeshStandardMaterial({color:0x466d85,roughness:.85}),
  red:new THREE.MeshStandardMaterial({color:0x945b4a,roughness:.85}),
  water:new THREE.MeshStandardMaterial({color:0x75aeb2,metalness:.1,roughness:.25})
 };
 function box(w,h,d,mat,x,z,yy=heightAt(x,z),collide=false){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,yy,z);o.castShadow=true;o.receiveShadow=true;root.add(o);
  if(collide)obstacles.push({x,z,halfW:w/2+.15,halfD:d/2+.15});return o;
 }
 function addObs(x,z,w,d){obstacles.push({x,z,halfW:w/2+.15,halfD:d/2+.15});}
 function sign(text,x,z,width=12){
  const c=document.createElement('canvas');c.width=900;c.height=180;const g=c.getContext('2d');
  g.fillStyle='#173629';g.fillRect(0,0,900,180);g.strokeStyle='#c6ad72';g.lineWidth=8;g.strokeRect(5,5,890,170);
  g.fillStyle='#f4ecd9';g.font='bold 54px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,450,90);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(width,2.1),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
  m.position.set(x,heightAt(x,z)+3.2,z);root.add(m);return m;
 }
 function notice(title,msg){
  let el=document.querySelector('#world-notice');
  if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.94)',color:'#f2efdf',font:'12px/1.45 system-ui',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}
  el.textContent=title+' — '+msg;el.style.display='block';clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',3200);
 }
 function interact(mesh,title,msg){mesh.userData.sportsAction=()=>notice(title,msg);targets.push(mesh);}
 // Main paved multi-sport court: clear markings for futsal/basketball-style recreation.
 const courtX=cx-17,courtZ=cz-23;
 box(38,.22,24,M.asphalt,courtX,courtZ,y+.12,false);
 box(36,.035,22,M.green,courtX,courtZ,y+.25,false);
 // Perimeter and centre lines.
 box(36,.035,.13,M.line,courtX,courtZ-11,y+.29,false);
 box(36,.035,.13,M.line,courtX,courtZ+11,y+.29,false);
 box(.13,.035,22,M.line,courtX-18,courtZ,y+.29,false);
 box(.13,.035,22,M.line,courtX+18,courtZ,y+.29,false);
 box(.13,.035,22,M.line,courtX,courtZ,y+.29,false);
 const circle=new THREE.Mesh(new THREE.TorusGeometry(3.2,.065,6,36),M.line);circle.rotation.x=Math.PI/2;circle.position.set(courtX,y+.31,courtZ);root.add(circle);
 for(const dz of [-8,8]){
  for(const dx of [-13,13]){const arc=new THREE.Mesh(new THREE.TorusGeometry(3,.06,6,28,Math.PI),M.line);arc.rotation.x=Math.PI/2;arc.position.set(courtX+dx,y+.31,courtZ+dz);root.add(arc);}
  for(const dx of [-16.5,16.5]){box(.22,2.3,.22,M.metal,courtX+dx,courtZ+dz,y+.3,true);box(2.5,.14,.18,M.metal,courtX+dx+(dx<0?1.1:-1.1),courtZ+dz,y+2.4,false);}
 }
 sign('QUADRA POLIESPORTIVA',courtX,courtZ-14,13);
 // Open recreation field with small goals and a marked running/walking loop.
 const fieldX=cx+39,fieldZ=cz+9;
 box(50,.16,34,M.turf,fieldX,fieldZ,y+.08,false);
 for(const z of [-16,16])box(50,.035,.12,M.line,fieldX,fieldZ+z,y+.19,false);
 for(const x of [-25,25])box(.12,.035,32,M.line,fieldX+x,fieldZ,y+.19,false);
 box(.12,.035,32,M.line,fieldX,fieldZ,y+.19,false);
 for(const x of [-25,25]){
  for(const dz of [-3.2,3.2])box(.16,2.4,.16,M.line,fieldX+x,fieldZ+dz,y+.2,true);
  box(.16,.16,6.4,M.line,fieldX+x,fieldZ,y+2.5,false);
  box(.08,2.2,6.2,M.line,fieldX+x,fieldZ,y+1.25,false);
 }
 const loopMat=new THREE.MeshStandardMaterial({color:0xc2aa7a,roughness:1});
 const loop=new THREE.Mesh(new THREE.RingGeometry(29,31,64),loopMat);loop.rotation.x=-Math.PI/2;loop.position.set(fieldX,y+.12,fieldZ);root.add(loop);
 sign('CAMPO DE RECREAÇÃO',fieldX,fieldZ-20,12);
 // Covered spectator stand on the northern side, with three stepped seating rows.
 const standX=cx+2,standZ=cz-53;
 box(25,.35,8,M.wall,standX,standZ,y+.18,false);
 for(let row=0;row<3;row++){
  const z=standZ-2.5+row*2.4,yy=y+.62+row*.48;
  box(23,.28,1.25,row%2?M.blue:M.wood,standX,z,yy,true);
  for(const x of [standX-10.5,standX+10.5])box(.18,1.2,.18,M.metal,x,z,yy-.35,true);
 }
 for(const x of [standX-12,standX+12])for(const z of [standZ-4,standZ+4])box(.22,5,.22,M.metal,x,z,y+2.7,true);
 box(25,.28,9,M.roof,standX,standZ,y+5.25,false);
 // Scoreboard and schedule panel are informational local interactions.
 const board=box(7,3,.22,M.metal,cx-27,cz-48,y+4.1,false);
 const boardFace=box(6.55,2.55,.06,M.blue,cx-27,cz-48,y+4.35,false);
 interact(boardFace,'PAINEL ESPORTIVO','Consulte a programação recreativa, horários de uso e placares demonstrativos.');
 // Changing/support block with two genuinely accessible interior rooms.
 const bx=cx+39,bz=cz-28,bw=22,bd=13,wallH=3.5;
 box(bw,.22,bd,M.wall,bx,bz,y+.12,false);
 box(bw,.3,.35,M.roof,bx,bz-bd/2,y+wallH+.25,false);
 box(bw,.3,.35,M.roof,bx,bz+bd/2,y+wallH+.25,false);
 box(.35,wallH,bd,M.wall,bx-bw/2,bz,y+wallH/2+.12,true);
 box(.35,wallH,bd,M.wall,bx+bw/2,bz,y+wallH/2+.12,true);
 box(4.6,wallH,.35,M.wall,bx-8.7,bz-bd/2,y+wallH/2+.12,true);\n box(8.4,wallH,.35,M.wall,bx,bz-bd/2,y+wallH/2+.12,true);\n box(4.6,wallH,.35,M.wall,bx+8.7,bz-bd/2,y+wallH/2+.12,true);
 // Rear wall plus a central divider leaves two separate walk-in changing rooms.
 box(bw,wallH,.35,M.wall,bx,bz+bd/2,y+wallH/2+.12,true);
 box(.28,wallH,bd-1,M.wall,bx,bz,y+wallH/2+.12,true);
 // Door openings are left in the front wall; simple interactive signs identify rooms.
 for(const dx of [-5.3,5.3]){
  const door=box(2.2,2.8,.12,M.wood,bx+dx,bz-bd/2-.05,y+1.52,false);
  interact(door,dx<0?'VESTIÁRIO A':'VESTIÁRIO B','Espaço de apoio para troca de roupa e organização antes das atividades.');
  box(2.7,.18,.28,M.gold,bx+dx,bz-bd/2-.1,y+3.05,false);
  for(let i=0;i<4;i++)box(.65,1.8,.55,M.blue,bx+dx-1.1+i*.72,bz+2.7,y+1.05,false);
 }
 // Benches, hydration points and shaded rest area.
 for(const x of [cx-25,cx+4,cx+35,cx+67]){
  box(3.4,.22,.85,M.wood,x,cz+42,y+.58,false);
  for(const dx of [-1.25,1.25])box(.16,.55,.16,M.metal,x+dx,cz+42,y+.25,false);
 }
 for(const [x,z] of [[cx-35,cz+2],[cx+4,cz+30],[cx+68,cz+5]]){
  box(1.15,2.4,.9,M.metal,x,z,y+1.2,false);
  box(.82,.12,.72,M.water,x,z,y+2.45,false);
  const tap=box(.2,.18,.2,M.gold,x,z-0.48,y+2.5,false);
  interact(tap,'PONTO DE HIDRATAÇÃO','Bebedouro cenográfico para lembrar pausas e hidratação durante as atividades.');
 }
 // Landscape borders, low lights and a planted edge around the complex.
 const trunk=new THREE.MeshStandardMaterial({color:0x493727,roughness:1});
 const leaf=new THREE.MeshStandardMaterial({color:0x315b3b,roughness:1});
 for(const [x,z] of [[cx-55,cz-54],[cx+73,cz-54],[cx-55,cz+53],[cx+73,cz+53]]){
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.25,.38,5,8),trunk);t.position.set(x,y+2.5,z);t.castShadow=true;root.add(t);
  const c=new THREE.Mesh(new THREE.IcosahedronGeometry(2.6,1),leaf);c.position.set(x,y+6,z);c.scale.y=1.25;root.add(c);addObs(x,z,1.1,1.1);
 }
 sign('ÁREA DE ESPORTE E LAZER',cx,cz+58,15);
 return {obstacles,interact(raycaster,pointer,camera){
  raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(targets,true);
  if(!hits.length)return false;let o=hits[0].object;while(o&&!o.userData.sportsAction)o=o.parent;
  if(!o)return false;o.userData.sportsAction();return true;
 }};
}
