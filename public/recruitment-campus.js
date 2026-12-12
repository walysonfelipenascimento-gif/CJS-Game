import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Centro de Formação e Recrutamento E.B. — fase 1.
 * Campus educacional e recreativo: atendimento, salas de aula, auditório,
 * praça cerimonial, ginásio e parkour recreativo. Todas as instalações são
 * acessíveis e as estações informativas respondem a toque/clique.
 */
export function createRecruitmentCampus(scene, heightAt) {
  const root = new THREE.Group();
  root.name = 'E.B. — Centro de Formação e Recrutamento';
  scene.add(root);
  const obstacles = [], targets = [], doors = [];
  const C = {
    concrete: new THREE.MeshStandardMaterial({color:0xbab9ad,roughness:.92}),
    stone: new THREE.MeshStandardMaterial({color:0x777e76,roughness:.96}),
    wall: new THREE.MeshStandardMaterial({color:0xd5d2c5,roughness:.94}),
    wallDark: new THREE.MeshStandardMaterial({color:0x53675d,roughness:.92}),
    green: new THREE.MeshStandardMaterial({color:0x263d32,roughness:.9}),
    roof: new THREE.MeshStandardMaterial({color:0x1d3029,roughness:.88}),
    gold: new THREE.MeshStandardMaterial({color:0xc6a96b,metalness:.32,roughness:.5}),
    glass: new THREE.MeshStandardMaterial({color:0x759497,metalness:.12,roughness:.22}),
    glassDark: new THREE.MeshStandardMaterial({color:0x263d43,metalness:.2,roughness:.28}),
    wood: new THREE.MeshStandardMaterial({color:0x79583e,roughness:.88}),
    woodLight: new THREE.MeshStandardMaterial({color:0xb18b61,roughness:.9}),
    metal: new THREE.MeshStandardMaterial({color:0x3c4945,metalness:.48,roughness:.5}),
    fabric: new THREE.MeshStandardMaterial({color:0x405b4a,roughness:.98}),
    paper: new THREE.MeshStandardMaterial({color:0xe6e0ce,roughness:1}),
    turf: new THREE.MeshStandardMaterial({color:0x547844,roughness:1}),
    line: new THREE.MeshStandardMaterial({color:0xf0ead9,roughness:1}),
    screen: new THREE.MeshStandardMaterial({color:0x102528,emissive:0x17464a,emissiveIntensity:.7,roughness:.3}),
    rubber: new THREE.MeshStandardMaterial({color:0x343b39,roughness:.98}),
    blue: new THREE.MeshStandardMaterial({color:0x526c7c,roughness:.86})
  };
  const cx=-180, cz=-35, y=heightAt(cx,cz);
  const box=(w,h,d,mat,x,z,yy=y,cast=true,parent=root)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
    m.position.set(x,yy,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
  };
  const obstacle=(x,z,w,d)=>obstacles.push({x,z,halfW:w/2+.16,halfD:d/2+.16});
  const notice=(title,message)=>{
    let el=document.querySelector('#world-notice');
    if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'35',padding:'13px 17px',maxWidth:'min(88vw,440px)',border:'1px solid #c6a96b99',borderRadius:'12px',background:'rgba(9,22,16,.96)',color:'#f4efdf',font:'13px/1.5 system-ui',textAlign:'center',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}
    el.replaceChildren();const strong=document.createElement('strong');strong.textContent=title;const body=document.createElement('div');body.textContent=message;el.append(strong,body);el.style.display='block';clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',3400);
  };
  const interact=(mesh,title,message,action=()=>notice(title,message))=>{mesh.userData.recruitmentAction=action;targets.push(mesh);};
  function sign(text,x,z,width=10,sub='CENTRO DE FORMAÇÃO E RECRUTAMENTO'){
    const c=document.createElement('canvas');c.width=1200;c.height=260;const g=c.getContext('2d');
    const grad=g.createLinearGradient(0,0,1200,260);grad.addColorStop(0,'#314c3d');grad.addColorStop(1,'#12231c');g.fillStyle=grad;g.fillRect(0,0,1200,260);
    g.strokeStyle='#c8ad70';g.lineWidth=9;g.strokeRect(9,9,1182,242);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4efdf';g.font='bold 68px Georgia';g.fillText(text,600,104,1120);g.fillStyle='#d9c99e';g.font='30px Arial';g.fillText(sub,600,190,1120);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width*.217),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
    mesh.position.set(x,y+4.4,z);root.add(mesh);return mesh;
  }
  function lamp(x,z,height=4.8){
    box(.16,height,.16,C.metal,x,z,y+height/2);
    box(.85,.12,.5,C.gold,x+.3,z,y+height+.02,false);
    const glow=box(.58,.09,.34,C.paper,x+.3,z,y+height-.08,false);
    glow.material=new THREE.MeshBasicMaterial({color:0xffe2ad});
  }
  // Continuous raised campus apron, with tactile-looking paving bands and curbs.
  box(112,.24,88,C.concrete,cx,cz,y+.02,false);
  box(108,.08,84,C.stone,cx,cz,y+.18,false);
  for(let i=0;i<28;i++)box(.045,.018,82,C.gold,cx-52+i*3.85,cz,y+.235,false);
  for(const x of [cx-55,cx+55])box(.35,.32,88,C.green,x,cz,y+.18,false);
  for(const z of [cz-43,cz+43])box(112,.32,.35,C.green,cx,z,y+.18,false);

  // Monumental arrival axis, entrance pylons and central campus identity.
  box(12,.12,35,C.concrete,cx,cz+27,y+.28,false);
  for(const x of [cx-7,cx+7]){
    box(.7,5.4,.7,C.stone,x,cz+40,y+2.9);
    box(.92,.18,.92,C.gold,x,cz+40,y+5.65,false);
    box(.82,.16,.82,C.gold,x,cz+40,y+.18,false);
  }
  const entrySign=sign('E.B. • FORMAÇÃO',cx,cz+39,13);
  interact(entrySign,'CENTRO DE FORMAÇÃO','Bem-vindo ao Centro de Formação e Recrutamento do Exército Brasileiro. Consulte os setores e as atividades disponíveis.');

  // Modular accessible building with real room divisions, doors, glazing and furniture.
  function building({name,x,z,w,d,rooms=3,kind='classroom',color=C.wall}){
    const base=heightAt(x,z),h=4.25,front=z-d/2,back=z+d/2;
    box(w+.8,.34,d+.8,C.stone,x,z,base+.17);
    box(w,.16,d,C.wood,x,z,base+.42,false);
    // Back and side walls; front is split around the double entrance.
    box(w,h,.38,color,x,back,base+2.55);
    box(.38,h,d,color,x-w/2,z,base+2.55);
    box(.38,h,d,color,x+w/2,z,base+2.55);
    box((w-5.2)/2,h,.38,color,x-(w+5.2)/4,front,base+2.55);
    box((w-5.2)/2,h,.38,color,x+(w+5.2)/4,front,base+2.55);
    obstacle(x,back,w,.4);obstacle(x-w/2,z,.4,d);obstacle(x+w/2,z,.4,d);
    obstacle(x-(w+5.2)/4,front,(w-5.2)/2,.4);obstacle(x+(w+5.2)/4,front,(w-5.2)/2,.4);
    // Flat roof canopy with layered fascia and visible support beams.
    box(w+1.4,.28,d+1.4,C.roof,x,z,base+4.92,false);
    box(w+1.6,.12,.28,C.gold,x,front-.35,base+4.72,false);
    box(w+1.6,.12,.28,C.gold,x,back+.35,base+4.72,false);
    for(const px of [-w/2+1,w/2-1])for(const pz of [front+.8,back-.8])box(.18,4.6,.18,C.metal,x+px,z*0+ pz,base+2.55,false);
    // Front glazing, sill, mullions and shaded entrance canopy.
    for(let i=0;i<Math.max(3,Math.floor(w/4));i++){
      const wx=x-w/2+2+i*(w-4)/(Math.max(3,Math.floor(w/4))-1);
      box(1.75,1.55,.12,C.glass,wx,front-.22,base+2.7,false);
      box(1.9,.12,.2,C.concrete,wx,front-.3,base+1.88,false);
      box(.07,1.58,.16,C.gold,wx,front-.31,base+2.7,false);
    }
    box(7,.18,2.5,C.roof,x,front-1.15,base+4.15,false);
    // Interior divider walls stop short of the ceiling and preserve a wide corridor.
    for(let i=1;i<rooms;i++){
      const px=x-w/2+i*w/rooms;
      box(.16,3.15,d-3,C.wallDark,px,z,base+2.0);
      obstacle(px,z,.2,d-3);
      box(.22,.08,d-3,C.gold,px,z,base+3.62,false);
    }
    // Ceiling beams and acoustic panels.
    for(let i=0;i<5;i++)box(.12,.16,d-1.2,C.woodLight,x-w/2+1.5+i*(w-3)/4,z,base+4.45,false);
    for(let i=0;i<rooms;i++){
      const rx=x-w/2+(i+.5)*w/rooms;
      // Room nameplate and interactive wall information station.
      const panel=box(1.25,1.05,.1,C.screen,rx,back-.28,base+2.65,false);
      interact(panel,name+' — setor '+(i+1),roomDescription(kind,i));
      // Built-in desk, drawers, monitor, chair and task light.
      box(Math.min(3.5,w/rooms-1),.14,1.05,C.wood,rx,z+1.1,base+1.18,false);
      box(.12,.62,.86,C.stone,rx-.9,z+1.1,base+.78,false);
      box(.12,.62,.86,C.stone,rx+.9,z+1.1,base+.78,false);
      box(.9,.08,.56,C.screen,rx,z+.85,base+1.3,false);
      box(.68,.48,.09,C.glassDark,rx,z+.7,base+1.58,false);
      box(.65,.12,.65,C.fabric,rx,z+2.4,base+.72,false);
      box(.65,.72,.12,C.fabric,rx,z+2.68,base+1.02,false);
      // Wall-mounted information frame.
      box(1.25,.86,.08,C.gold,rx,front+.4,base+3.15,false);
      box(1.12,.72,.06,C.paper,rx,front+.34,base+3.15,false);
    }
    // Interactive double doors rotate around their hinges, with handles and frames.
    const left=new THREE.Group(),right=new THREE.Group();
    left.position.set(x-2.55,base+.5,front-.12);right.position.set(x+2.55,base+.5,front-.12);root.add(left,right);
    for(const [g,side] of [[left,1],[right,-1]]){
      const leaf=new THREE.Mesh(new THREE.BoxGeometry(2.48,3.15,.16),C.green);leaf.position.set(side*1.24,1.575,0);leaf.castShadow=true;g.add(leaf);
      const glassPane=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.45,.035),C.glass);glassPane.position.set(side*1.24,2.05,.105);g.add(glassPane);
      const handle=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.38,8),C.gold);handle.rotation.z=Math.PI/2;handle.position.set(side*.28,1.5,.14);g.add(handle);
    }
    const state={open:false};
    const toggle=()=>{state.open=!state.open;left.rotation.y=state.open?-.95:0;right.rotation.y=state.open?.95:0;notice(name,state.open?'Portas abertas.':'Portas fechadas.');};
    interact(left,name,'Toque para abrir ou fechar as portas.',toggle);interact(right,name,'Toque para abrir ou fechar as portas.',toggle);
    // Exterior identity panel and accessible entrance ramp.
    const plaque=sign(name.toUpperCase(),x,front-2.15,Math.min(w-1,18),'CENTRO DE FORMAÇÃO E RECRUTAMENTO');
    plaque.position.y=base+4.4;
    box(7,.12,4,C.concrete,x,front-3.7,base+.25,false);
    // Interior light strips use emissive meshes, not many expensive dynamic lights.
    for(let i=0;i<rooms;i++){
      const rx=x-w/2+(i+.5)*w/rooms;
      const strip=box(1.8,.08,.28,C.paper,rx,z,base+4.32,false);
      strip.material=new THREE.MeshBasicMaterial({color:0xffe4b4});
    }
  }
  function roomDescription(kind,i){
    const map={
      recruit:['Recepção, acolhimento e informações gerais.','Orientação e atendimento individual.','Documentação e conferência de cadastro.','Sala reservada para conversas e esclarecimentos.'],
      classroom:['Sala teórica com carteiras e quadro interativo.','Sala multimídia para conteúdos educacionais.','Laboratório de informática e pesquisa.','Sala de professores e apoio pedagógico.'],
      auditorium:['Auditório, apresentações e cerimônias.','Cabine de apoio audiovisual.','Sala de preparação e apoio.'],
      gym:['Ginásio poliesportivo e atividades recreativas.','Sala de alongamento e mobilidade.','Vestiários e apoio aos participantes.']
    };
    return (map[kind]||map.classroom)[Math.min(i,(map[kind]||map.classroom).length-1)];
  }

  // Recruitment and welcome building.
  building({name:'RECRUTAMENTO E ACOLHIMENTO',x:-216,z:-7,w:29,d:20,rooms:4,kind:'recruit',color:C.wall});
  // Teaching wing: classrooms, computer lab and faculty room.
  building({name:'CENTRO EDUCACIONAL',x:-165,z:-7,w:37,d:22,rooms:4,kind:'classroom',color:C.wall});
  // Auditorium with tiered seats and a large presentation screen.
  building({name:'AUDITÓRIO INSTITUCIONAL',x:-216,z:-65,w:31,d:19,rooms:3,kind:'auditorium',color:C.wallDark});
  for(let row=0;row<5;row++)for(let seat=0;seat<9;seat++){
    const sx=-226+seat*2.5,sz=-60+row*2.5;
    box(1.25,.22,.95,C.fabric,sx,sz,y+.78+row*.12,false);
    box(1.25,.78,.16,C.fabric,sx,sz+.42,y+1.15+row*.12,false);
  }
  box(12,.18,2.2,C.wood,-216,-72,y+.48,false);
  const screen=box(13,5,.18,C.screen,-216,-74,y+3.4,false);
  interact(screen,'TELA DO AUDITÓRIO','Painel audiovisual institucional. Toque para consultar a programação de palestras, apresentações e sessões informativas.');

  // Large ceremonial square: non-combat formation, civic events and graduation.
  box(43,.2,27,C.stone,-180,-37,y+.22,false);
  box(39,.035,23,C.concrete,-180,-37,y+.34,false);
  for(let i=0;i<8;i++){
    box(.12,.025,18,C.gold,-198+i*5.15,-37,y+.38,false);
  }
  for(let i=0;i<9;i++)box(34,.025,.1,C.line,-180,-47+i*2.5,y+.39,false);
  // Ceremonial platform, flagpoles and accessible viewing steps.
  box(18,.65,5,C.concrete,-180,-21,y+.68,false);
  box(17,.08,4.7,C.gold,-180,-21,y+1.05,false);
  for(let i=0;i<3;i++)box(20-i*2,.22,1.1,C.stone,-180,-24-i*1.05,y+.52+i*.2,false);
  for(const x of [-190,-180,-170]){
    box(.12,7,.12,C.metal,x,-19,y+4,false);
    box(1.9,1.15,.06,C.green,x+.95,-19,y+6.5,false);
  }
  const plazaBoard=box(4,2.5,.14,C.screen,-157,-38,y+2.4,false);
  interact(plazaBoard,'PÁTIO CERIMONIAL','Espaço para cerimônias, formaturas, encontros institucionais e prática de marcha cerimonial.');
  // Benches and landscape planters frame the plaza without narrowing paths.
  for(const x of [-202,-158])for(const z of [-47,-28]){
    box(4,.18,.8,C.wood,x,z,y+.62,false);box(.14,.55,.14,C.metal,x-1.55,z,y+.28,false);box(.14,.55,.14,C.metal,x+1.55,z,y+.28,false);
  }

  // Recreational gymnasium annex with an open court and accessible changing/support rooms.
  building({name:'GINÁSIO E ATIVIDADES',x:-164,z:-65,w:38,d:21,rooms:3,kind:'gym',color:C.wall});
  box(30,.14,18,C.rubber,-164,-65,y+.28,false);
  for(const z of [-73,-57])box(29,.035,.12,C.line,-164,z,y+.38,false);
  for(const x of [-179,-149])box(.12,.035,15,C.line,x,-65,y+.38,false);
  for(const x of [-178,-150])for(const z of [-70,-60]){
    box(.14,2.4,.14,C.metal,x,z,y+1.4,false);box(2.4,.14,.14,C.metal,x,z,y+2.55,false);
  }
  const courtInfo=box(3.8,2.1,.12,C.screen,-143,-65,y+2.3,false);
  interact(courtInfo,'GINÁSIO','Quadra recreativa para atividades físicas, jogos coletivos e eventos esportivos.');

  // Parkour/play movement park: low recreational structures, padded zones and clear circulation.
  box(32,.18,25,C.turf,-135,-31,y+.22,false);
  box(28,.12,21,C.rubber,-135,-31,y+.36,false);
  for(let i=0;i<4;i++){
    const px=-146+i*7.2;
    box(2.6,.7,1.2,C.woodLight,px,-39,y+.82,false);
    box(2.6,.08,1.3,C.gold,px,-39,y+1.22,false);
    box(2.6,.7,1.2,C.woodLight,px,-23,y+.82,false);
  }
  for(let i=0;i<5;i++){
    const px=-146+i*5.5;
    box(.55,1.55,.55,C.metal,px,-31,y+1.15,false);
    box(2.2,.14,.14,C.metal,px,-31,y+2.02,false);
  }
  // Low balance route and padded landing platforms.
  for(let i=0;i<6;i++){
    const px=-149+i*5.5;
    box(2.1,.32,1.25,C.blue,px,-27,y+.58,false);
    box(2.1,.08,1.25,C.rubber,px,-27,y+.78,false);
  }
  const parkInfo=box(3.6,2,.12,C.screen,-119,-31,y+2.1,false);
  interact(parkInfo,'PARQUE DE PARKOUR RECREATIVO','Percurso recreativo de equilíbrio, coordenação e mobilidade. Use as áreas acolchoadas e respeite os níveis sinalizados.');

  // Landscaped edges, shaded seating, drinking fountains and pedestrian lighting.
  for(const [x,z] of [[-232,-20],[-232,-48],[-127,-18],[-127,-52],[-190,3],[-150,3]]){
    const trunk=box(.38,4.2,.38,C.wood,x,z,y+2.1,false);
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.15,1),C.turf);crown.position.set(x,y+5,z);crown.scale.y=1.15;root.add(crown);
    obstacle(x,z,1,1);
  }
  for(const [x,z] of [[-207,-34],[-184,-54],[-151,-44],[-130,-12]]){
    box(3.5,.18,.8,C.wood,x,z,y+.58,false);box(.14,.55,.14,C.metal,x-1.35,z,y+.28,false);box(.14,.55,.14,C.metal,x+1.35,z,y+.28,false);
  }
  for(const [x,z] of [[-230,-34],[-128,-47],[-180,4],[-180,-78]])lamp(x,z,4.6);
  const hydration=box(.85,1.8,.75,C.metal,-132,-45,y+1.0,false);
  box(.95,.12,.82,C.gold,-132,-45,y+1.95,false);
  interact(hydration,'PONTO DE HIDRATAÇÃO','Ponto de água do campus. Faça pausas e mantenha a hidratação durante as atividades.');

  // Campus orientation kiosk with interactive directory.
  const kiosk=box(2.2,2.7,.5,C.green,-180,1,y+1.55,false);
  box(1.7,1.35,.08,C.screen,-180,.7,y+2.05,false);
  interact(kiosk,'MAPA DO CAMPUS','Setores: Recrutamento e Acolhimento; Centro Educacional; Auditório; Pátio Cerimonial; Ginásio; Parque de Parkour Recreativo.');

  // Perimeter signs and route markers.
  sign('RECRUTAMENTO',-216,-19,9,'ATENDIMENTO E ORIENTAÇÃO').position.y=y+6;
  sign('ENSINO E EDUCAÇÃO',-165,-20,11,'SALAS DE AULA E LABORATÓRIO').position.y=y+6;
  sign('PÁTIO CERIMONIAL',-180,-52,11,'EVENTOS E MARCHA CERIMONIAL').position.y=y+6;
  sign('ESPORTE E PARKOUR',-135,-46,10,'CONDICIONAMENTO RECREATIVO').position.y=y+6;

  return {
    obstacles,
    interact(raycaster,pointer,camera){
      raycaster.setFromCamera(pointer,camera);
      const hits=raycaster.intersectObjects(targets,true);
      if(!hits.length)return false;
      let o=hits[0].object;while(o&&!o.userData.recruitmentAction)o=o.parent;
      if(!o)return false;o.userData.recruitmentAction();return true;
    }
  };
}
