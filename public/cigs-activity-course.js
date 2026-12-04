import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/** Circuito recreativo e esportivo do CIGS, sem mecânicas de combate. */
export function createCigsActivityCourse(scene,heightAt){
 const root=new THREE.Group();root.name='CIGS — circuito de atividades';scene.add(root);
 const obstacles=[];
 const mats={
  earth:new THREE.MeshStandardMaterial({color:0x66513b,roughness:1}),
  wood:new THREE.MeshStandardMaterial({color:0x79583f,roughness:.94}),
  dark:new THREE.MeshStandardMaterial({color:0x34483b,roughness:.9}),
  rope:new THREE.MeshStandardMaterial({color:0x9a8054,roughness:1}),
  stone:new THREE.MeshStandardMaterial({color:0x777b69,roughness:1}),
  water:new THREE.MeshStandardMaterial({color:0x514d3d,roughness:.4,transparent:true,opacity:.82}),
  gold:new THREE.MeshStandardMaterial({color:0xc6a96c,metalness:.35,roughness:.55}),
  green:new THREE.MeshStandardMaterial({color:0x315b3d,roughness:.9}),
  red:new THREE.MeshStandardMaterial({color:0x8a563f,roughness:.9})
 };
 const cx=-235,cz=175,base=heightAt(cx,cz);
 function box(w,h,d,mat,x,z,y=heightAt(x,z),collide=true){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;root.add(m);
  if(collide)obstacles.push({x,z,halfW:w/2+.15,halfD:d/2+.15});return m;
 }
 function cylinder(radius,height,mat,x,z,y=heightAt(x,z),segments=8){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,segments),mat);m.position.set(x,y+height/2,z);m.castShadow=true;root.add(m);return m;
 }
 function post(x,z,h=3){cylinder(.22,h,mats.dark,x,z); }
 function sign(label,x,z){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=180;const c=canvas.getContext('2d');
  c.fillStyle='#173629';c.fillRect(0,0,768,180);c.strokeStyle='#c7ad70';c.lineWidth=8;c.strokeRect(5,5,758,170);
  c.fillStyle='#f4ecd9';c.font='bold 58px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(label,384,90);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(8,1.9),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
  mesh.position.set(x,heightAt(x,z)+3.1,z);root.add(mesh);
 }
 // Clareira, trilhas de terra e bordas naturais.
 const clearing=new THREE.Mesh(new THREE.CircleGeometry(55,48),new THREE.MeshStandardMaterial({color:0x596044,roughness:1}));
 clearing.rotation.x=-Math.PI/2;clearing.position.set(cx,base+.035,cz+35);clearing.scale.set(1.08,1.45,1);root.add(clearing);
 const pathMat=new THREE.MeshStandardMaterial({color:0x786347,roughness:1});
 const path=new THREE.Mesh(new THREE.PlaneGeometry(34,132),pathMat);path.rotation.x=-Math.PI/2;path.position.set(cx,base+.06,cz+34);root.add(path);
 // Portal de início e painel de percurso.
 for(const x of [cx-8,cx+8])post(x,cz-30,4.4);
 box(17,.5,1,mats.dark,cx,cz-30,base+4.1,false);
 sign('CIRCUITO DE ATIVIDADES',cx,cz-34);
 // Travessia baixa sobre troncos: obstáculos recreativos com passagem larga.
 for(let i=0;i<6;i++){
  const x=cx-10+i*4,z=cz-19+(i%2)*2;
  cylinder(.55,3.1,mats.wood,x,z,base+.1,9).rotation.z=Math.PI/2;
  obstacles.push({x,z,halfW:1.7,halfD:.65});
 }
 // Passarela de equilíbrio baixa, com apoios laterais.
 for(let i=0;i<8;i++){
  const z=cz-7+i*2.3;
  box(3.2,.38,1.8,mats.wood,cx-8,z,base+.55);
  for(const x of [cx-9.35,cx-6.65])cylinder(.12,.65,mats.rope,x,z,base+.2,6);
 }
 // Pórtico de argolas recreativas e passagem ampla por baixo.
 for(const x of [cx+5,cx+15])post(x,cz+7,4.4);
 box(10,.25,.35,mats.gold,cx+10,cz+7,base+4.1,false);
 for(let i=0;i<4;i++){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.09,8,20),mats.gold);
  ring.position.set(cx+5+i*3.25,base+2.8,cz+7);root.add(ring);
 }
 // Plataformas baixas em sequência, cada uma com espaço de aproximação.
 for(let i=0;i<7;i++){
  const x=cx+8+Math.sin(i*.9)*5,z=cz+19+i*3.4;
  const p=cylinder(1.15,.42,mats.stone,x,z,base+.2,7);p.scale.z=.8;
 }
 // Escalada recreativa de baixa altura com apoios grandes e parede acolchoada.
 box(12,2.7,.8,mats.green,cx-7,cz+38,base+.1);
 for(let row=0;row<3;row++)for(let col=0;col<5;col++){
  const x=cx-11+col*2,z=cz+36.4;
  const hold=box(.72,.35,.28,(row+col)%3===0?mats.gold:mats.wood,x,z,base+.35+row*.7,false);
 }
 // Área de piso macio e canal raso cenográfico, sem travessia aquática.
 box(20,.16,10,mats.earth,cx+4,cz+48,base+.08,false);
 const mud=new THREE.Mesh(new THREE.PlaneGeometry(18,8),mats.water);mud.rotation.x=-Math.PI/2;mud.position.set(cx+4,base+.18,cz+48);root.add(mud);
 for(let i=0;i<5;i++){
  const tire=cylinder(.62,.2,mats.dark,cx-8+(i%2)*3.2,cz+48+Math.floor(i/2)*2.3,base+.2,12);tire.rotation.x=Math.PI/2;
 }
 // Pórtico final e checkpoints com marcos visuais.
 for(const x of [cx-9,cx+9])post(x,cz+63,4.6);
 box(19,.35,1,mats.gold,cx,cz+63,base+4.2,false);
 sign('FIM DO CIRCUITO',cx,cz+67);
 const checkpoints=[{x:cx,z:cz-30,label:'LARGADA'},{x:cx-7,z:cz+4,label:'EQUILÍBRIO'},{x:cx+8,z:cz+25,label:'PLATAFORMAS'},{x:cx+4,z:cz+48,label:'PISO MACIO'},{x:cx,z:cz+63,label:'CHEGADA'}];
 const rings=[];
 checkpoints.forEach((cp,i)=>{
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.4,.12,8,28),i===4?mats.gold:mats.green);
  ring.position.set(cp.x,base+1.4,cp.z);root.add(ring);rings.push(ring);
 });
 // Árvores de borda e bancos para descanso/observação.
 const trunk=new THREE.MeshStandardMaterial({color:0x493727,roughness:1});
 const canopy=[0x1b482e,0x285b36,0x35683e].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
 for(const [x,z] of [[cx-28,cz-5],[cx+29,cz-2],[cx-27,cz+36],[cx+28,cz+42],[cx-24,cz+75],[cx+25,cz+78]]){
  cylinder(.38,6,trunk,x,z);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(3.8,1),canopy[Math.abs(Math.floor(x+z))%3]);crown.position.set(x,base+7,z);crown.scale.y=.8;root.add(crown);
  obstacles.push({x,z,halfW:.8,halfD:.8});
 }
 for(const x of [cx-17,cx+17]){
  box(4,.35,1.2,mats.wood,x,cz+83,base+.15);
  for(const dx of [-1.4,1.4])box(.18,.8,.18,mats.dark,x+dx,cz+83,base-.1);
 }
 // Cronômetro e progresso aparecem apenas quando o jogador entra no circuito.
 let startedAt=0,active=false,finished=false,next=1,elapsed=0,lastNotice='';
 const hud=document.createElement('div');hud.id='cigs-course-hud';
 Object.assign(hud.style,{position:'absolute',left:'50%',top:'18%',transform:'translateX(-50%)',zIndex:'24',display:'none',minWidth:'220px',padding:'10px 16px',border:'1px solid #c7ad70',borderRadius:'12px',background:'rgba(9,24,17,.9)',color:'#f4ecd9',font:'bold 12px system-ui',letterSpacing:'1px',textAlign:'center',pointerEvents:'none'});
 document.querySelector('#game').appendChild(hud);
 function fmt(sec){const m=Math.floor(sec/60),s=(sec%60).toFixed(2).padStart(5,'0');return String(m).padStart(2,'0')+':'+s;}
 function update(dt,player){
  const x=player.position.x,z=player.position.z;
  if(!active&&!finished&&Math.hypot(x-checkpoints[0].x,z-checkpoints[0].z)<4.5){active=true;startedAt=performance.now();next=1;hud.style.display='block';}
  if(active){
   elapsed=(performance.now()-startedAt)/1000;
   const cp=checkpoints[next];
   if(cp&&Math.hypot(x-cp.x,z-cp.z)<3.4){
    lastNotice=cp.label;next++;
    if(next>=checkpoints.length){active=false;finished=true;hud.textContent='CIRCUITO CONCLUÍDO · '+fmt(elapsed);return;}
   }
   hud.textContent='CIGS · '+fmt(elapsed)+' · ETAPA '+Math.min(next+1,checkpoints.length)+'/'+checkpoints.length+' · '+(lastNotice||'EM ANDAMENTO');
  }
  if(finished&&Math.hypot(x-checkpoints[0].x,z-checkpoints[0].z)<4.5){finished=false;active=true;startedAt=performance.now();next=1;lastNotice='';}
 }
 return {obstacles,update};
}
