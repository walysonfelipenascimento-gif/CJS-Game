import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Dormitórios CIGS — reconstrução arquitetônica.
 * Modelagem procedural detalhada em Three.js; interações locais, sem persistência online.
 */
export function createCigsDormitories(scene, heightAt) {
  const root = new THREE.Group();
  root.name = 'CIGS — alojamentos reconstruídos';
  scene.add(root);
  const obstacles = [], interactables = [];
  const boxGeometryCache = new Map();
  const mat = (color, roughness=.86, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
  const M = {
    concrete:mat(0x77796f), foundation:mat(0x454b45), wall:mat(0x89928a), wallDark:mat(0x53635d),
    panel:mat(0x68776e), trim:mat(0xc2c2b2), white:mat(0xd8d8cb), roof:mat(0x29332f,.92,.12),
    roofRib:mat(0x46514b), wood:mat(0x79583e), woodLight:mat(0x98704b), woodDark:mat(0x493729),
    metal:mat(0x38433e,.62,.58), metalEdge:mat(0x778078,.48,.65), mattress:mat(0xc8c9bd),
    sheet:mat(0xdddccf), blanket:mat(0x485d50), blanketFold:mat(0x657969),
    pillow:mat(0xe3e1d5), crate:mat(0x40584b), crateEdge:mat(0x829080,.78,.22),
    glass:mat(0x718b8c,.22,.18), mirror:mat(0x9eb8b8,.16,.72), ceramic:mat(0xd9ddd5,.3),
    tile:mat(0x9ba49a,.8), lamp:mat(0xffdfa3,.35), dark:mat(0x202a26)
  };
  function box(parent,w,h,d,material,x,y,z,opts={}) {
    const key=w+'|'+h+'|'+d;\n    let geometry=boxGeometryCache.get(key);\n    if(!geometry){geometry=new THREE.BoxGeometry(w,h,d);boxGeometryCache.set(key,geometry);}\n    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z); mesh.castShadow=opts.castShadow!==false; mesh.receiveShadow=true;
    if(opts.name) mesh.name=opts.name;
    parent.add(mesh); return mesh;
  }
  function obstacle(x,z,w,d){obstacles.push({x,z,halfW:w/2+.12,halfD:d/2+.12});}
  function target(object,title,detail,action){object.userData.cigsInteraction={title,detail,action};interactables.push(object);}
  function sign(parent,label,x,y,z,w=6.5,h=.72){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=180;
    const c=canvas.getContext('2d');c.fillStyle='#1b3529';c.fillRect(0,0,1024,180);
    c.strokeStyle='#c6ad72';c.lineWidth=9;c.strokeRect(7,7,1010,166);
    c.fillStyle='#f0eadb';c.font='bold 66px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(label,512,91);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function notice(title,message){
    let el=document.querySelector('#world-notice');
    if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',maxWidth:'min(88vw,420px)',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.94)',color:'#f2efdf',font:'12px/1.45 system-ui,sans-serif',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}
    el.innerHTML='<strong></strong><br><span></span>';el.querySelector('strong').textContent=title;el.querySelector('span').textContent=message;
    el.style.display='block';clearTimeout(el._hideTimer);el._hideTimer=setTimeout(()=>el.style.display='none',2600);
  }
  function buildBunk(parent,x,z,baseY,index,side){
    const bunk=new THREE.Group();bunk.position.set(x,baseY,z);parent.add(bunk);
    // Estrutura tubular com quatro montantes, travessas e guarda-corpos superiores.
    for(const px of [-1.02,1.02])for(const pz of [-1.43,1.43]){
      box(bunk,.105,2.42,.105,M.metal,px,1.19,pz);
      box(bunk,.17,.1,.17,M.metalEdge,px,.08,pz);
      box(bunk,.16,.12,.16,M.metalEdge,px,2.35,pz);
    }
    for(const level of [0,1.13]){
      const y=.58+level;
      box(bunk,2.12,.105,3.02,M.metal,-0,y,-0);
      box(bunk,1.98,.13,2.88,M.mattress,0,y+.115,0);
      box(bunk,1.94,.055,2.5,M.sheet,0,y+.205,.16);
      box(bunk,1.9,.13,1.02,M.blanket,0,y+.28,.76);
      box(bunk,1.9,.055,.16,M.blanketFold,0,y+.36,.22);
      box(bunk,.82,.16,.52,M.pillow,0,y+.29,-1.02);
      // Sarrafos aparentes sob cada estrado.
      for(let k=0;k<6;k++)box(bunk,1.88,.045,.075,M.woodDark,0,y-.105,-1.18+k*.46,{castShadow:false});
      // Longarinas e guarda-corpo de proteção do leito superior.
      box(bunk,.085,.28,2.92,M.metalEdge,-1.03,y+.28,0);
      box(bunk,.085,.28,2.92,M.metalEdge,1.03,y+.28,0);
    }
    box(bunk,2.14,.12,.18,M.woodDark,0,.55,-1.48);
    box(bunk,2.14,.12,.18,M.woodDark,0,1.68,-1.48);
    // Escada frontal com degraus metálicos.
    for(const px of [-.76,.76])box(bunk,.075,1.12,.075,M.metal,px,.62,1.58);
    for(let k=0;k<4;k++)box(bunk,1.5,.065,.12,M.metalEdge,0,.22+k*.29,1.58);
    // Etiqueta de identificação e baú individual aos pés.
    box(bunk,.44,.22,.035,M.trim,0,1.91,1.49,{castShadow:false});
    const chest=new THREE.Group();chest.position.set(x+(side<0?1.25:-1.25),baseY,z+1.9);parent.add(chest);
    box(chest,1.15,.68,.86,M.crate,0,.34,0);
    box(chest,1.19,.09,.9,M.crateEdge,0,.7,0);
    box(chest,.72,.045,.035,M.metalEdge,0,.39,.45);
    box(chest,.16,.12,.045,M.metal,0,.39,.49);
    box(chest,.12,.12,.045,M.metalEdge,-.43,.39,.49);
    box(chest,.12,.12,.045,M.metalEdge,.43,.39,.49);
    box(chest,.055,.38,.035,M.metalEdge,-.48,.34,.46);
    box(chest,.055,.38,.035,M.metalEdge,.48,.34,.46);
    const state={reserved:false};
    target(bunk,'Beliche '+index,'Toque para marcar ou liberar os dois leitos deste conjunto',()=>{
      state.reserved=!state.reserved;
      const blanket=bunk.children.find(o=>o.material===M.blanket);
      if(blanket)blanket.material=state.reserved?M.dark:M.blanket;
      notice('ALOJAMENTO',state.reserved?'Beliche marcado neste dispositivo.':'Beliche liberado neste dispositivo.');
    });
  }
  function buildDorm(name,cx,cz){
    const gy=heightAt(cx,cz),base=gy+.05,w=25,d=18,wallH=3.8;
    const building=new THREE.Group();building.name=name+' — arquitetura detalhada';building.position.set(cx,0,cz);root.add(building);
    // Base elevada, rodapé perimetral e piso de madeira em réguas individuais.
    box(building,w+.7,.38,d+.7,M.foundation,0,base-.18,0);
    box(building,w,.16,d,M.concrete,0,base+.08,0);
    box(building,w-.42,.1,d-.42,M.woodDark,0,base+.19,0);
    for(let i=0;i<58;i++){
      const x=-12.05+i*.42;
      box(building,.395,.055,d-.55,(i%4===0?M.woodLight:M.wood),x,base+.27,0,{castShadow:false});
      for(const z of [-7.9,7.9])box(building,.018,.012,.035,M.woodDark,x,base+.302,z,{castShadow:false});
    }
    // Paredes externas com painéis inferiores, faixa superior e acabamento de quinas.
    box(building,.34,wallH,d,M.wall,-12.33,base+wallH/2,0);
    box(building,.34,wallH,d,M.wall,12.33,base+wallH/2,0);
    box(building,w,wallH,.34,M.wall,0,base+wallH/2,8.83);
    // Fachada de entrada com vão largo e duas folhas de porta.
    box(building,10.6,wallH,.34,M.wall,-7.2,base+wallH/2,-8.83);
    box(building,10.6,wallH,.34,M.wall,7.2,base+wallH/2,-8.83);
    box(building,4.2,.72,.34,M.wall,0,base+3.44,-8.83);
    for(const x of [-12.12,12.12])box(building,.15,wallH+.08,.48,M.trim,x,base+wallH/2,0);
    for(const z of [-8.62,8.62])box(building,w,.16,.18,M.trim,0,base+.43,z);
    for(const z of [-8.62,8.62])box(building,w,.12,.18,M.wallDark,0,base+3.62,z);
    obstacle(cx-12.33,cz,.34,d);obstacle(cx+12.33,cz,.34,d);obstacle(cx,cz+8.83,w,.34);
    obstacle(cx-7.2,cz-8.83,10.6,.34);obstacle(cx+7.2,cz-8.83,10.6,.34);
    // Painéis internos horizontais, frisos e montantes.
    for(const x of [-12.1,12.1]){
      box(building,.055,1.05,d-.7,M.panel,x,base+.98,0,{castShadow:false});
      box(building,.07,.09,d-.4,M.trim,x,base+1.53,0,{castShadow:false});
      box(building,.07,.08,d-.4,M.trim,x,base+3.12,0,{castShadow:false});
      for(let z=-7;z<=7;z+=3.5)box(building,.12,wallH-.35,.12,M.wallDark,x+(x<0?.08:-.08),base+wallH/2,z);
    }
    // Janelas laterais com caixilho, peitoril, travessa central e vidro dividido.
    for(const side of [-1,1])for(const z of [-5.7,0,5.7]){
      const x=side*12.12;
      box(building,.12,1.35,2.1,M.dark,x,base+2.55,z);
      box(building,.08,1.18,1.92,M.glass,x+side*.075,base+2.55,z);
      box(building,.2,.12,2.25,M.trim,x,base+1.86,z);
      box(building,.2,.12,2.25,M.trim,x,base+3.24,z);
      box(building,.2,1.38,.12,M.trim,x,base+2.55,z-1.05);
      box(building,.2,1.38,.12,M.trim,x,base+2.55,z+1.05);
      box(building,.22,.07,2.0,M.metalEdge,x+side*.13,base+2.55,z);
    }
    // Cobertura de duas águas com telhas metálicas, cumeeira e terças aparentes.
    const angle=Math.atan2(2.55,12.5),slope=Math.sqrt(12.5*12.5+2.55*2.55);
    for(const side of [-1,1]){
      const roof=box(building,slope,.24,d+1.2,M.roof,side*6.2,base+5.08,0);
      roof.rotation.z=side<0?angle:-angle;
      for(let z=-8.4;z<=8.4;z+=1.4){
        const rib=box(building,slope,.055,.075,M.roofRib,side*6.2,base+5.22,z,{castShadow:false});
        rib.rotation.z=side<0?angle:-angle;
      }
    }
    box(building,.38,.28,d+1.25,M.roofRib,0,base+6.38,0);
    // Tesouras e vigas transversais visíveis no teto interno.
    for(const z of [-7.2,-3.6,0,3.6,7.2]){
      for(const side of [-1,1]){
        const beam=box(building,slope,.16,.18,M.woodDark,side*6.2,base+5.0,z);
        beam.rotation.z=side<0?angle:-angle;
      }
      box(building,.2,.18,.2,M.woodDark,0,base+6.25,z);
      box(building,.18,.16,12.4,M.woodDark,0,base+4.15,z);
    }
    // Front and rear gable triangles, with layered fascia.
    for(const z of [-8.67,8.67]){
      const shape=new THREE.Shape();shape.moveTo(-12.45,0);shape.lineTo(12.45,0);shape.lineTo(0,2.55);shape.closePath();
      const gable=new THREE.Mesh(new THREE.ShapeGeometry(shape),M.wallDark);gable.position.set(0,base+3.8,z);building.add(gable);
      box(building,25,.13,.2,M.trim,0,base+3.84,z);
      const fascia=box(building,slope,.16,.18,M.trim,6.2,base+5.08,z);fascia.rotation.z=-angle;
      const fascia2=box(building,slope,.16,.18,M.trim,-6.2,base+5.08,z);fascia2.rotation.z=angle;
    }
    // Porta dupla articulada, com visor, puxadores e batentes.
    box(building,.16,2.75,.22,M.woodDark,-2.1,base+1.55,-8.95);
    box(building,.16,2.75,.22,M.woodDark,2.1,base+1.55,-8.95);
    const doors=[];
    for(const side of [-1,1]){
      const pivot=new THREE.Group();pivot.position.set(side*.08,base+.18,-8.98);building.add(pivot);
      const leaf=box(pivot,1.95,2.55,.13,M.wood,side*.94,1.28,0);
      box(pivot,1.72,.09,.045,M.woodLight,side*.94,.55,.09);
      box(pivot,1.72,.09,.045,M.woodLight,side*.94,2.0,.09);
      box(pivot,.08,2.25,.045,M.woodDark,side*.94,1.28,.09);
      box(pivot,.08,2.25,.045,M.woodDark,side*.94,1.28,.09);
      box(pivot,.12,.32,.12,M.metalEdge,side*.94+(side<0?-.55:.55),1.35,.16);
      doors.push({pivot,side});
    }
    const doorTarget=new THREE.Group();doorTarget.position.set(0,base+1.3,-9.05);building.add(doorTarget);\n    const doorHitbox=new THREE.Mesh(new THREE.BoxGeometry(4.1,2.65,.24),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));doorTarget.add(doorHitbox);
    const doorState={open:false};
    target(doorTarget,'Entrada do alojamento','Toque para abrir ou fechar as portas',()=>{
      doorState.open=!doorState.open;doors.forEach(({pivot,side})=>{pivot.rotation.y=doorState.open?side*.95:0;});
      notice(name,doorState.open?'Entrada aberta.':'Entrada fechada.');
    });
    // Oito beliches duplos, quatro de cada lado, com baús individuais.
    let number=1;
    for(const side of [-1,1])for(const z of [-5.65,-1.9,1.9,5.65]){
      buildBunk(building,side*9.55,z,base+.28,number++,side);
    }
    // Armários altos no fundo, cada um com dobradiça, puxador e grelhas de ventilação.
    for(let i=0;i<6;i++){
      const x=-7.5+i*3,z=8.35;
      box(building,1.65,2.55,.62,M.metal,x,base+1.57,z);
      box(building,1.48,2.34,.08,M.panel,x,base+1.57,z-.35);
      box(building,.055,2.25,.045,M.metalEdge,x-.68,base+1.57,z-.405);
      box(building,.055,2.25,.045,M.metalEdge,x+.68,base+1.57,z-.405);
      box(building,.13,.13,.07,M.trim,x+.52,base+1.55,z-.43);
      for(let k=0;k<4;k++)box(building,.58,.035,.035,M.dark,x,base+2.35-k*.12,z-.42,{castShadow:false});
      const door=box(building,1.42,2.25,.055,M.metalEdge,x,base+1.57,z-.43);
      const state={open:false};
      target(door,'Armário individual','Toque para abrir ou fechar o armário',()=>{
        state.open=!state.open;door.rotation.y=state.open?-.72:0;notice('ARMÁRIO',state.open?'Armário aberto.':'Armário fechado.');
      });
    }
    // Iluminação linear e luminárias industriais no eixo central.
    for(const z of [-6,-2,2,6]){
      box(building,.22,.08,1.65,M.dark,0,base+5.65,z);
      box(building,.15,.055,1.48,M.lamp,0,base+5.59,z,{castShadow:false});
      const light=new THREE.PointLight(0xffdfb2,.55,10,2);light.position.set(0,base+5.35,z);building.add(light);
    }
    sign(building,name,0,base+3.05,-9.02,6.8,.72);
    // Placa de orientação e mesa de apoio ao fundo.
    box(building,2.8,.95,.12,M.woodDark,0,base+1.95,8.18);
    box(building,2.58,.72,.035,M.panel,0,base+1.95,8.1);
    sign(building,'QUADRO DE AVISOS',0,base+2.0,8.04,2.45,.48);
    box(building,2.4,.12,.8,M.wood,0,base+.95,7.55);
    for(const x of [-1,1])box(building,.09,.9,.09,M.metal,x,base+.48,7.55);
    // Área de banho lateral mantida separada, com acabamento cerâmico e divisórias.
    buildWashroom(name,cx+17,cz+1,base);
    // Beiral, calçada de contorno, degraus e iluminação externa.
    box(building,w+1.3,.16,d+1.2,M.concrete,0,base-.03,0);
    for(const side of [-1,1]){
      for(const z of [-7,7]){
        const post=box(building,.22,2.9,.22,M.trim,side*12.9,base+1.45,z);
        box(building,.38,.12,.38,M.foundation,side*12.9,base+.12,z);
      }
    }
    box(building,4.8,.16,2.6,M.concrete,0,base+.02,-10.1);
    for(let i=0;i<3;i++)box(building,4.2,.08,.45,M.trim,0,base+.06+i*.015,-10.5-i*.42);
    const exteriorSign=sign(root,name.replace('ALOJAMENTO','BLOCO'),cx,base+4.1,cz-10.4,7.5,.9);
    const wallLamp=new THREE.PointLight(0xffd7a1,.45,9,2);wallLamp.position.set(cx,base+3.4,cz-9.6);root.add(wallLamp);
  }
  function buildWashroom(label,cx,cz,base){
    const room=new THREE.Group();room.name=label+' — sanitários';room.position.set(cx,0,cz);root.add(room);
    box(room,7.4,.22,12.4,M.foundation,0,base+.03,0);
    box(room,7,.07,12,M.tile,0,base+.18,0);
    box(room,7,2.9,.22,M.wall,0,base+1.62,6);
    box(room,.22,2.9,12,M.wall,-3.5,base+1.62,0);
    box(room,.22,2.9,12,M.wall,3.5,base+1.62,0);
    obstacle(cx,cz+6,7,.22);obstacle(cx-3.5,cz,.22,12);obstacle(cx+3.5,cz,.22,12);
    // Três duchas com divisórias, misturadores, chuveiros e ralos.
    for(let i=0;i<3;i++){
      const x=-2.25+i*2.25;
      box(room,1.95,2.05,.12,M.glass,x,base+1.2,5.05);
      box(room,.1,2.15,2.2,M.trim,x-.96,base+1.22,3.95);
      box(room,.1,2.15,2.2,M.trim,x+.96,base+1.22,3.95);
      box(room,.08,1.35,.08,M.metal,x+.55,base+1.62,4.55);
      const head=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.08,12),M.metal);head.rotation.x=Math.PI/2;head.position.set(x,base+2.45,4.65);room.add(head);
      const drain=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.025,12),M.metal);drain.position.set(x,base+.23,3.8);room.add(drain);
    }
    // Bancada com duas cubas e espelhos individuais.
    box(room,5.8,.2,1.1,M.wood,0,base+.94,-3.9);
    for(const x of [-1.35,1.35]){
      const basin=new THREE.Mesh(new THREE.CylinderGeometry(.45,.38,.14,20),M.ceramic);basin.scale.z=.72;basin.position.set(x,base+1.08,-3.9);room.add(basin);
      box(room,.06,.35,.06,M.metal,x,base+1.23,-4.2);
      const mirror=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1),M.mirror);mirror.position.set(x,base+2.12,-5.88);room.add(mirror);
      box(room,1.38,.07,.07,M.trim,x,base+2.67,-5.88);
    }
    // Cabines sanitárias com portas interativas e louças completas.
    for(let i=0;i<3;i++){
      const x=-2.2+i*2.2,z=.35;
      box(room,.1,2.05,2.25,M.trim,x-.98,base+1.18,z);
      box(room,.1,2.05,2.25,M.trim,x+.98,base+1.18,z);
      box(room,1.9,.1,.12,M.trim,x,base+2.18,z+1.12);
      const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.34,.4,.42,16),M.ceramic);pedestal.position.set(x,base+.48,z+.55);room.add(pedestal);
      const bowl=new THREE.Mesh(new THREE.TorusGeometry(.27,.085,8,18),M.ceramic);bowl.rotation.x=Math.PI/2;bowl.position.set(x,base+.7,z+.55);room.add(bowl);
      box(room,.62,.72,.22,M.ceramic,x,base+1.05,z+1.02);
      const door=box(room,1.55,1.85,.09,M.wood,x,base+1.12,z-.55);
      const state={open:false};
      target(door,'Cabine sanitária','Toque para abrir ou fechar a porta',()=>{state.open=!state.open;door.rotation.y=state.open?-.95:0;notice('SANITÁRIO',state.open?'Cabine aberta.':'Cabine fechada.');});
    }
    box(room,3.5,.2,.62,M.wood,0,base+.55,-1.9);
    const light=new THREE.PointLight(0xffe2b5,.42,10,2);light.position.set(0,base+2.5,0);room.add(light);
  }
  // Dois blocos separados, preservando posições e ligações do mapa existente.
  buildDorm('ALOJAMENTO A',-112,112);
  buildDorm('ALOJAMENTO B',-76,112);
  const pathMat=mat(0x8b8063,1);
  for(let i=0;i<13;i++){
    const z=91+i*1.7,x=-94+Math.sin(i*.32)*2.2;
    const p=new THREE.Mesh(new THREE.BoxGeometry(4.2,.1,2),pathMat);p.position.set(x,heightAt(x,z)+.05,z);p.receiveShadow=true;root.add(p);
  }
  const treeMat=mat(0x31583a,1),trunkMat=mat(0x493727,1);
  for(const [x,z] of [[-132,96],[-132,128],[-56,96],[-56,128],[-94,145]]){
    const y=heightAt(x,z),trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.35,5,7),trunkMat);
    trunk.position.set(x,y+2.5,z);root.add(trunk);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.8,1),treeMat);
    crown.position.set(x,y+5.2,z);crown.scale.y=.75;root.add(crown);obstacle(x,z,1.4,1.4);
  }
  // Junta malhas estáticas por material dentro de cada grupo, preservando alvos clicáveis.
  function mergeLocalGeometries(geometries){
    const first=geometries[0],merged=new THREE.BufferGeometry();
    for(const [name,attribute] of Object.entries(first.attributes)){
      const total=geometries.reduce((sum,g)=>sum+g.attributes[name].array.length,0);
      const values=new Float32Array(total);let offset=0;
      for(const geometry of geometries){const array=geometry.attributes[name].array;values.set(array,offset);offset+=array.length;}
      merged.setAttribute(name,new THREE.BufferAttribute(values,attribute.itemSize,attribute.normalized));
    }
    const totalVertices=geometries.reduce((sum,g)=>sum+g.attributes.position.count,0);
    const indices=new Uint32Array(geometries.reduce((sum,g)=>sum+(g.index?g.index.count:g.attributes.position.count),0));
    let vertexOffset=0,indexOffset=0;
    for(const geometry of geometries){
      if(geometry.index){for(let i=0;i<geometry.index.count;i++)indices[indexOffset++]=geometry.index.getX(i)+vertexOffset;}
      else{for(let i=0;i<geometry.attributes.position.count;i++)indices[indexOffset++]=i+vertexOffset;}
      vertexOffset+=geometry.attributes.position.count;
    }
    merged.setIndex(new THREE.BufferAttribute(indices,1));
    return merged;
  }
  // A geometria resultante mantém os detalhes, mas reduz centenas de draw calls para poucos lotes.
  function batchStaticMeshes(container){
    for(const child of [...container.children]) if(child.isGroup) batchStaticMeshes(child);
    const buckets=new Map();
    for(const child of [...container.children]){
      if(!child.isMesh || child.userData.cigsInteraction || Array.isArray(child.material)) continue;
      child.updateMatrix();
      const attrs=Object.entries(child.geometry.attributes)
        .map(([key,a])=>key+':'+a.itemSize+':'+a.normalized).sort().join('|');
      const key=child.material.uuid+'|'+attrs+'|'+!!child.geometry.index;
      if(!buckets.has(key))buckets.set(key,{material:child.material,meshes:[]});
      buckets.get(key).meshes.push(child);
    }
    for(const {material,meshes} of buckets.values()){
      if(meshes.length<2)continue;
      let merged=null;
      try{
        const geometries=meshes.map(mesh=>mesh.geometry.clone().applyMatrix4(mesh.matrix));
        merged=mergeLocalGeometries(geometries);
        geometries.forEach(g=>g.dispose());
      }catch(error){console.warn('Lote geométrico ignorado:',error);continue;}
      if(!merged)continue;
      merged.computeBoundingSphere();
      const combined=new THREE.Mesh(merged,material);
      combined.castShadow=meshes.some(mesh=>mesh.castShadow);
      combined.receiveShadow=meshes.some(mesh=>mesh.receiveShadow);
      combined.name='Lote arquitetônico otimizado';
      container.add(combined);
      for(const mesh of meshes){container.remove(mesh);mesh.geometry.dispose();}
    }
  }
  root.updateMatrixWorld(true);
  batchStaticMeshes(root);

  return {
    obstacles,
    interact(raycaster,pointer,camera){
      raycaster.setFromCamera(pointer,camera);
      const hit=raycaster.intersectObjects(interactables,true).find(h=>{let o=h.object;while(o&&!o.userData.cigsInteraction)o=o.parent;return !!o;});
      if(!hit)return false;
      let targetObject=hit.object;while(targetObject&&!targetObject.userData.cigsInteraction)targetObject=targetObject.parent;
      targetObject.userData.cigsInteraction.action();return true;
    }
  };
}
