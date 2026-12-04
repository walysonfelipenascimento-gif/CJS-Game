import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function createCigsCommunityCenter(scene,heightAt){
 const root=new THREE.Group();root.name='CIGS — centro de convivência';scene.add(root);
 const obstacles=[],targets=[];
 const x0=-195,z0=94,y=heightAt(x0,z0);
 const M={
  floor:new THREE.MeshStandardMaterial({color:0x777b70,roughness:.95}),
  roof:new THREE.MeshStandardMaterial({color:0x263d30,roughness:.9}),
  wood:new THREE.MeshStandardMaterial({color:0x76543a,roughness:.88}),
  dark:new THREE.MeshStandardMaterial({color:0x343d37,metalness:.35,roughness:.6}),
  fabric:new THREE.MeshStandardMaterial({color:0x496b55,roughness:1}),
  cushion:new THREE.MeshStandardMaterial({color:0xb8aa88,roughness:1}),
  wall:new THREE.MeshStandardMaterial({color:0xc9c6b5,roughness:1}),
  gold:new THREE.MeshStandardMaterial({color:0xc6a66b,metalness:.25,roughness:.55}),
  screen:new THREE.MeshStandardMaterial({color:0x101d20,emissive:0x183d43,emissiveIntensity:.65}),
  book1:new THREE.MeshStandardMaterial({color:0x8a5539,roughness:.9}),
  book2:new THREE.MeshStandardMaterial({color:0x405f78,roughness:.9}),
  book3:new THREE.MeshStandardMaterial({color:0x8a7544,roughness:.9})
 };
 const box=(w,h,d,m,x,z,yy=y,cast=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,yy,z);o.castShadow=cast;o.receiveShadow=true;root.add(o);return o;};
 const addObs=(x,z,w,d)=>obstacles.push({x,z,halfW:w/2+.12,halfD:d/2+.12});
 const notice=(title,msg)=>{let el=document.querySelector('#world-notice');if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.94)',color:'#f2efdf',font:'12px/1.45 system-ui',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}el.innerHTML='<strong></strong><br><span></span>';el.querySelector('strong').textContent=title;el.querySelector('span').textContent=msg;el.style.display='block';clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',3000);};
 const interact=(mesh,title,msg)=>{mesh.userData.communityAction=()=>notice(title,msg);targets.push(mesh);};
 // Open-sided covered pavilion with raised, accessible floor and a broad roof.
 box(20,.24,14,M.floor,x0,z0,y+.12);
 for(const dx of [-9.5,9.5])for(const dz of [-6.5,6.5]){
  const p=box(.34,4.5,.34,M.dark,x0+dx,z0+dz,y+2.37);addObs(x0+dx,z0+dz,.42,.42);
  box(.68,.12,.68,M.gold,x0+dx,z0+dz,y+.3,false);
 }
 box(20.8,.32,14.8,M.roof,x0,z0,y+4.75);
 box(20.4,.16,.28,M.gold,x0,z0-7.35,y+4.48,false);
 box(20.4,.16,.28,M.gold,x0,z0+7.35,y+4.48,false);
 // Sign facing the main pedestrian approach.
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=180;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#1b3829';ctx.fillRect(0,0,900,180);ctx.strokeStyle='#c6ad72';ctx.lineWidth=8;ctx.strokeRect(5,5,890,170);ctx.fillStyle='#f4ecd9';ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CENTRO DE CONVIVÊNCIA',450,90);
 const signTex=new THREE.CanvasTexture(canvas);signTex.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(12,2.4),new THREE.MeshBasicMaterial({map:signTex,toneMapped:false}));sign.position.set(x0,y+3.1,z0-7.12);root.add(sign);
 // Lounge sofas: seats, backs and arms are separate meshes for a richer silhouette.
 function sofa(x,z,rotation=0){
  const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotation;root.add(g);
  const part=(w,h,d,m,px,py,pz)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);o.castShadow=true;o.receiveShadow=true;g.add(o);};
  part(4.1,.35,1.35,M.fabric,0,.55,0);part(4.1,1.1,.28,M.fabric,0,1.15,.54);
  part(.28,.75,1.35,M.fabric,-1.9,.82,0);part(.28,.75,1.35,M.fabric,1.9,.82,0);
  part(3.55,.18,1.05,M.cushion,0,.78,-.08);
  addObs(x,z,4.2,1.45);
 }
 sofa(x0-5,z0-2.4,0);sofa(x0+5,z0-2.4,0);sofa(x0,z0+4.6,Math.PI);
 // Central coffee table and two small side tables.
 box(3.2,.18,1.5,M.wood,x0,z0+1.2,y+.58);for(const dx of [-1.35,1.35])box(.12,.55,.12,M.dark,x0+dx,z0+1.2,y+.28,false);addObs(x0,z0+1.2,3.2,1.5);
 for(const dx of [-8,8]){box(1.25,.14,1.05,M.wood,x0+dx,z0+1.4,y+.58);addObs(x0+dx,z0+1.4,1.25,1.05);}
 // Television and presentation wall.
 box(8,2.9,.24,M.wall,x0,z0+6.55,y+2.0);
 box(5.2,2.75,.22,M.dark,x0,z0+5.95,y+2.55);
 const tv=box(4.85,2.4,.08,M.screen,x0,z0+5.8,y+2.58,false);
 interact(tv,'TELA DE CONVIVÊNCIA','Painel para avisos comunitários, programação cultural e conteúdos informativos.');
 box(5.7,.18,.55,M.wood,x0,z0+5.25,y+1.15);
 // Reading corner: low shelves, colored spines and an interactive catalogue panel.
 box(3.2,1.9,.72,M.wood,x0-7.8,z0+5.35,y+1.0);
 for(let level=0;level<3;level++){
  box(3.08,.08,.66,M.gold,x0-7.8,z0+4.72+level*.61,y+.5+level*.61,false);
  for(let i=0;i<6;i++){
   const mats=[M.book1,M.book2,M.book3],bw=.24+(i%2)*.07;
   box(bw,.42,.34,mats[(i+level)%3],x0-8.95+i*.46,z0+5.28,y+.77+level*.61,false);
  }
 }
 const books=box(.42,.35,.12,M.gold,x0-7.8,z0+4.88,y+2.08,false);
 interact(books,'ESPAÇO DE LEITURA','Acervo de consulta, leitura livre e materiais culturais.');
 // Recreational table games: board surface and four seats.
 box(3.1,.16,2.15,M.wood,x0+7.1,z0-3.3,y+1.0);
 box(2.5,.045,1.65,M.fabric,x0+7.1,z0-3.3,y+1.11,false);
 for(const dx of [-1.1,1.1])for(const dz of [-.85,.85])box(.12,.9,.12,M.dark,x0+7.1+dx,z0-3.3+dz,y+.5,false);
 for(const [dx,dz] of [[-2.5,0],[2.5,0],[0,-2],[0,2]]){box(.9,.16,.85,M.fabric,x0+7.1+dx,z0-3.3+dz,y+.52);addObs(x0+7.1+dx,z0-3.3+dz,.9,.85);}
 addObs(x0+7.1,z0-3.3,3.1,2.15);
 const game=box(.5,.12,.12,M.gold,x0+7.1,z0-4.48,y+1.2,false);
 interact(game,'MESA DE JOGOS','Espaço para jogos de tabuleiro e atividades recreativas.');
 // Community information stand and notice board.
 box(2.7,1.8,.18,M.wood,x0-3.5,z0-6.25,y+1.35);
 const board=box(2.25,1.35,.08,M.screen,x0-3.5,z0-6.15,y+1.45,false);
 interact(board,'MURAL COMUNITÁRIO','Consulte avisos, calendário de atividades e programação do centro.');
 // Four warm ceiling fixtures; use emissive surfaces rather than many dynamic lights.
 for(const dx of [-6,0,6])for(const dz of [-3.5,3.5])box(1.2,.08,.32,M.gold,x0+dx,z0+dz,y+4.5,false);
 // Short paved access from the existing pedestrian spine, with low planters.
 const pathMat=new THREE.MeshStandardMaterial({color:0x91866f,roughness:1});
 for(let i=0;i<7;i++){const z=80+i*2.0;const px=x0+Math.sin(i*.25)*.6;const p=new THREE.Mesh(new THREE.BoxGeometry(3.6,.1,1.7),pathMat);p.position.set(px,heightAt(px,z)+.06,z);root.add(p);}
 for(const dx of [-11.5,11.5]){const planter=box(1.2,.45,4,M.floor,x0+dx,z0,y+.28);addObs(x0+dx,z0,1.2,4);for(let i=0;i<3;i++){const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.65,1),M.fabric);shrub.position.set(x0+dx,y+.9,z0-1.2+i*1.2);shrub.scale.y=.7;root.add(shrub);}}
 // Ceiling and open plan keep the pavilion bright and easy to navigate.
 const lamps=[[-7,-4],[7,-4],[-7,4],[7,4]];
 for(const [dx,dz] of lamps){const glow=new THREE.Mesh(new THREE.BoxGeometry(1.1,.09,.35),new THREE.MeshBasicMaterial({color:0xffdfaa}));glow.position.set(x0+dx,y+4.47,z0+dz);root.add(glow);}
 return {obstacles,interact(raycaster,pointer,camera){raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(targets,true);if(!hits.length)return false;let o=hits[0].object;while(o&&!o.userData.communityAction)o=o.parent;if(!o)return false;o.userData.communityAction();return true;}};
}
