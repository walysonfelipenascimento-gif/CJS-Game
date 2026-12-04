import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/** Dois alojamentos acessíveis com quartos, camas e armários interativos. */
export function createCigsDormitories(scene, heightAt) {
  const root = new THREE.Group(); root.name = 'CIGS — alojamentos'; scene.add(root);
  const obstacles = [], interactables = [];
  const mats = {
    wall: new THREE.MeshStandardMaterial({color:0xc8c8b8,roughness:.96}),
    inner: new THREE.MeshStandardMaterial({color:0xaeb5a8,roughness:.96}),
    floor: new THREE.MeshStandardMaterial({color:0x77796b,roughness:1}),
    roof: new THREE.MeshStandardMaterial({color:0x293a30,roughness:.9}),
    trim: new THREE.MeshStandardMaterial({color:0xd4cbb5,roughness:.9}),
    wood: new THREE.MeshStandardMaterial({color:0x79583d,roughness:.9}),
    metal: new THREE.MeshStandardMaterial({color:0x39443e,metalness:.35,roughness:.7}),
    mattress: new THREE.MeshStandardMaterial({color:0xc4c8b9,roughness:1}),
    blanket: new THREE.MeshStandardMaterial({color:0x536b51,roughness:1}),
    dark: new THREE.MeshStandardMaterial({color:0x26372d,roughness:1}),
    glass: new THREE.MeshStandardMaterial({color:0x64817f,roughness:.25,metalness:.1})
  };
  function box(parent,w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  function obstacle(x,z,w,d){obstacles.push({x,z,halfW:w/2+.12,halfD:d/2+.12});}
  function sign(text,x,y,z){
    const c=document.createElement('canvas');c.width=768;c.height=180;const ctx=c.getContext('2d');
    ctx.fillStyle='#1c3829';ctx.fillRect(0,0,768,180);ctx.strokeStyle='#c6ad72';ctx.lineWidth=8;ctx.strokeRect(6,6,756,168);
    ctx.fillStyle='#f2ead8';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 58px Arial';ctx.fillText(text,384,90);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(9,.95),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));
    m.position.set(x,y,z);root.add(m);
  }
  function notice(title,msg){
    let el=document.querySelector('#world-notice');
    if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.92)',color:'#f2efdf',font:'12px/1.45 system-ui,sans-serif',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}
    el.innerHTML='<strong></strong><br><span></span>';el.querySelector('strong').textContent=title;el.querySelector('span').textContent=msg;el.style.display='block';
    clearTimeout(el._hideTimer);el._hideTimer=setTimeout(()=>el.style.display='none',2800);
  }
  function addTarget(mesh,title,detail,action){mesh.userData.cigsInteraction={title,detail,action};interactables.push(mesh);}
  function buildDorm(name,cx,cz,variant){
    const gy=heightAt(cx,cz),base=gy+.02,w=25,d=17,h=3.7;
    // Pátio de chegada, passarela e piso interno.
    box(root,31,.16,24,mats.floor,cx,base-.02,cz);
    box(root,4,.12,11,mats.wood,cx,base+.06,cz-14);
    box(root,w,.22,d,mats.floor,cx,base+.1,cz);
    // Fachada em quatro segmentos: abertura central para entrada.
    box(root,w,h,.42,mats.wall,cx,base+h/2,cz+d/2);
    box(root,7.6,h,.42,mats.wall,cx-8.7,base+h/2,cz-d/2);
    box(root,7.6,h,.42,mats.wall,cx+8.7,base+h/2,cz-d/2);
    box(root,.42,h,d,mats.wall,cx-w/2,base+h/2,cz);
    box(root,.42,h,d,mats.wall,cx+w/2,base+h/2,cz);
    obstacle(cx,cz+d/2,w,.42);obstacle(cx-w/2,cz,.42,d);obstacle(cx+w/2,cz,.42,d);
    obstacle(cx-8.7,cz-d/2,7.6,.42);obstacle(cx+8.7,cz-d/2,7.6,.42);
    // Cobertura, beiral, colunas e marquise.
    box(root,w+1,.24,d+1,mats.roof,cx,base+h+.16,cz);
    box(root,10,.2,3,mats.roof,cx,base+3.95,cz-d/2-1.1);
    for(const x of [cx-4.7,cx+4.7])box(root,.32,4,.32,mats.trim,x,base+2,cz-d/2-2.1);
    // Divisória central com vão de circulação.
    box(root,.18,3.1,5.2,mats.inner,cx,base+1.65,cz+2.6);obstacle(cx,cz+2.6,.18,5.2);
    box(root,8,3.1,.18,mats.inner,cx-8.5,base+1.65,cz+1.4);obstacle(cx-8.5,cz+1.4,8,.18);
    box(root,8,3.1,.18,mats.inner,cx+8.5,base+1.65,cz+1.4);obstacle(cx+8.5,cz+1.4,8,.18);
    // Quatro conjuntos de beliches (oito camas) por prédio.
    let bedNo=0;
    for(let side of [-1,1])for(let row=0;row<2;row++)for(let col=0;col<2;col++){
      const x=cx+side*(4.6+col*3.2),z=cz-3.9+row*6.2;
      const bed=new THREE.Group();bed.position.set(x,base,z);root.add(bed);
      box(bed,2.25,.22,3.15,mats.metal,0,.65,0);
      box(bed,2.12,.22,3.02,mats.mattress,0,.9,0);
      box(bed,2.12,.12,1.35,mats.blanket,0,1.07,.75);
      box(bed,2.15,.16,.22,mats.wood,0,1.08,-1.48);
      for(const bx of [-.95,.95])box(bed,.12,.62,.12,mats.metal,bx,.31,-1.25);
      const state={occupied:false};
      addTarget(bed,'Cama do alojamento', 'Toque para reservar ou liberar esta cama',()=>{
        state.occupied=!state.occupied;
        bed.children[2].material=state.occupied?mats.dark:mats.blanket;
        notice(name, state.occupied?'Cama marcada como ocupada neste dispositivo.':'Cama liberada neste dispositivo.');
      });
      bedNo++;
    }
    // Armários individuais na parede do fundo.
    for(let i=0;i<8;i++){
      const x=cx-9.2+i*2.62,z=cz+7.65;
      const locker=box(root,1.05,2.35,.72,mats.metal,x,base+1.25,z);
      box(root,.07,.14,.08,mats.trim,x+.32,base+1.25,z-.4);
      addTarget(locker,'Armário individual','Compartimento do alojamento — interação demonstrativa',()=>notice('Armário individual','Armário selecionado. Inventário pessoal ainda será integrado em uma fase própria.'));
    }
    // Janelas frontais, luminárias e ventilação.
    for(let i=0;i<5;i++){
      const x=cx-9+i*4.5;
      box(root,2.2,1.25,.1,mats.glass,x,base+2.45,cz-d/2-.23);
      box(root,2.4,.12,.35,mats.trim,x,base+3.12,cz-d/2-.3);
    }
    for(const x of [cx-8,cx,cx+8]){
      const lamp=new THREE.PointLight(0xffd9a5,.35,8,2);lamp.position.set(x,base+3.2,cz);root.add(lamp);
    }
    sign(name,cx,base+3.1,cz-d/2-.24);
    // Banheiros e duchas ficam em um anexo lateral separado.
    const sx=cx+17,sz=cz+1;
    box(root,7,.16,12,mats.floor,sx,base+.02,sz);
    box(root,7,2.8,.25,mats.wall,sx,base+1.4,sz+6);
    box(root,.25,2.8,12,mats.wall,sx-3.5,base+1.4,sz);
    box(root,.25,2.8,12,mats.wall,sx+3.5,base+1.4,sz);
    obstacle(sx,sz+6,7,.25);obstacle(sx-3.5,sz,.25,12);obstacle(sx+3.5,sz,.25,12);
    for(let i=0;i<3;i++){
      const shower=box(root,1.35,2.2,.16,mats.glass,sx-2.2+i*2.2,base+1.1,sz+5.7);
      addTarget(shower,'Área de banho','Instalação sanitária do alojamento',()=>notice('Área de banho','Área de banho selecionada.'));
    }
  }
  // Dois blocos separados, com pátio arborizado e ligação pedonal.
  buildDorm('ALOJAMENTO A',-112,112,0);
  buildDorm('ALOJAMENTO B',-76,112,1);
  const pathMat=new THREE.MeshStandardMaterial({color:0x8b8063,roughness:1});
  for(let i=0;i<13;i++){
    const z=91+i*1.7;const x=-94+Math.sin(i*.32)*2.2;
    const p=new THREE.Mesh(new THREE.BoxGeometry(4.2,.1,2),pathMat);p.position.set(x,heightAt(x,z)+.05,z);p.receiveShadow=true;root.add(p);
  }
  const treeMat=new THREE.MeshStandardMaterial({color:0x31583a,roughness:1});
  const trunkMat=new THREE.MeshStandardMaterial({color:0x493727,roughness:1});
  for(const [x,z] of [[-132,96],[-132,128],[-56,96],[-56,128],[-94,145]]){
    const y=heightAt(x,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.35,5,7),trunkMat);trunk.position.set(x,y+2.5,z);root.add(trunk);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.8,1),treeMat);crown.position.set(x,y+5.2,z);crown.scale.y=.75;root.add(crown);obstacles.push({x,z,halfW:.7,halfD:.7});
  }
  return {
    obstacles,
    interact(raycaster,pointer,camera){
      raycaster.setFromCamera(pointer,camera);
      const hit=raycaster.intersectObjects(interactables,true).find(h=>{let o=h.object;while(o&&!o.userData.cigsInteraction)o=o.parent;return !!o;});
      if(!hit)return false;let target=hit.object;while(target&&!target.userData.cigsInteraction)target=target.parent;
      const data=target.userData.cigsInteraction;data.action();return true;
    }
  };
}
