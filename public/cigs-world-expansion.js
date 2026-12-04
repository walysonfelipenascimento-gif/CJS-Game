import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Expansão geográfica da área CIGS.
 * Mantém o núcleo existente e acrescenta floresta de escala regional e um rio navegável
 * para a próxima fase de mecânicas. Vegetação usa instancing para reduzir draw calls.
 */
export function createCigsWorldExpansion(scene, heightAt) {
  const group = new THREE.Group();
  group.name = 'CIGS — expansão amazônica';
  scene.add(group);
  const obstacles = [];
  const randState = { value: 428119 };
  const random = () => {
    randState.value = (randState.value * 1664525 + 1013904223) >>> 0;
    return randState.value / 4294967296;
  };
  const dummy = new THREE.Object3D();
  const reducedDetail = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 6;

  // Floresta periférica: árvores em manchas, preservando corredores de passagem.
  const trunkGeo = new THREE.CylinderGeometry(.24, .52, 1, 7);
  const crownGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x493727, roughness: 1 });
  const crownMats = [0x173d2b, 0x205334, 0x2b6339, 0x315b35, 0x3c6840]
    .map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  const count = reducedDetail ? 620 : 1150;
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const crowns = crownMats.map(mat => new THREE.InstancedMesh(crownGeo, mat, count));
  let used = 0;
  for (let i = 0; i < count; i++) {
    const x = (random() - .5) * 660;
    const z = (random() - .5) * 660;
    // Núcleo construído e clareira de chegada permanecem livres.
    const inTown = x > -5 && x < 82 && z > -88 && z < 12;
    const inOldBase = x > -108 && x < 18 && z > -80 && z < 10;
    const inCampus = x > -86 && x < -29 && z > 45 && z < 90;
    const inDormitoryDistrict = x > -145 && x < -48 && z > 90 && z < 145;
    const inActivityDistrict = x > -300 && x < -170 && z > 120 && z < 275;
    const inSupportDistrict = x > -225 && x < -128 && z > 43 && z < 111;
    const inSportsDistrict = x > -168 && x < -42 && z > 145 && z < 258;
    const inRiverCorridor = Math.abs(x - riverX(z)) < 15;
    if (inTown || inOldBase || inCampus || inDormitoryDistrict || inActivityDistrict || inSupportDistrict || inSportsDistrict || inRiverCorridor) continue;
    // Árvores periféricas mais densas e com tamanhos variados.
    const y = heightAt(x, z);
    const h = 8 + random() * 16;
    const r = 2.8 + random() * 4.4;
    dummy.position.set(x, y + h / 2, z);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.scale.set(.7 + random() * .65, h, .7 + random() * .65);
    dummy.updateMatrix();
    trunks.setMatrixAt(used, dummy.matrix);
    const crownMat = Math.floor(random() * crowns.length);
    dummy.position.set(x + (random() - .5) * 2, y + h * .82, z + (random() - .5) * 2);
    dummy.scale.set(r * 1.15, r * .78, r);
    dummy.rotation.set(0, random() * Math.PI * 2, 0);
    dummy.updateMatrix();
    crowns[crownMat].setMatrixAt(used, dummy.matrix);
    obstacles.push({ x, z, halfW: .7, halfD: .7 });
    used++;
  }
  trunks.count = used;
  trunks.castShadow = true;
  trunks.receiveShadow = true;
  group.add(trunks);
  for (const mesh of crowns) {
    mesh.count = used;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Camadas de biodiversidade: emergentes, palmeiras, árvores de copa larga e sub-bosque.
  const emergentGeo = new THREE.CylinderGeometry(.34,.72,1,8);
  const emergentMat = new THREE.MeshStandardMaterial({color:0x59412d,roughness:1});
  const emergentCrownGeo = new THREE.IcosahedronGeometry(1,2);
  const emergentMats = [0x16402b,0x1d4d31,0x285d38].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
  const emergent = new THREE.InstancedMesh(emergentGeo,emergentMat,reducedDetail?110:210);
  const emergentCrowns = emergentMats.map(m=>new THREE.InstancedMesh(emergentCrownGeo,m,reducedDetail?110:210));
  const palms = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.28,1,7),new THREE.MeshStandardMaterial({color:0x6a5036,roughness:1}),reducedDetail?80:150);
  const palmLeaves = new THREE.InstancedMesh(new THREE.ConeGeometry(.2,4.5,5),new THREE.MeshStandardMaterial({color:0x397448,roughness:1}),reducedDetail?480:900);
  const understoryMats=[0x2b6039,0x3d7542,0x527f43,0x234e35].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
  const understory=understoryMats.map(m=>new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),m,reducedDetail?550:1250));
  const underCounts=[0,0,0,0];let ec=0,pc=0,plc=0;
  for(let i=0;i<(reducedDetail?110:210);i++){
    const x=(random()-.5)*660,z=(random()-.5)*660;
    const clear=(x>-225&&x<-128&&z>43&&z<111)||(x>-300&&x<-170&&z>120&&z<275)||(x>-145&&x<-48&&z>90&&z<145)||(x>-86&&x<-29&&z>45&&z<90)||(x>-5&&x<82&&z>-88&&z<12)||(x>-108&&x<18&&z>-80&&z<10)||(x>-168&&x<-42&&z>145&&z<258)||(x>-168&&x<-42&&z>145&&z<258);
    if(clear||Math.abs(x-riverX(z))<17)continue;
    const y=heightAt(x,z),h=18+random()*15,r=4+random()*4;
    dummy.position.set(x,y+h/2,z);dummy.scale.set(.8+random()*.6,h,.8+random()*.6);dummy.rotation.set(0,random()*6.28,0);dummy.updateMatrix();emergent.setMatrixAt(ec,dummy.matrix);
    for(let k=0;k<emergentCrowns.length;k++){dummy.position.set(x+(random()-.5)*3,y+h*.83,z+(random()-.5)*3);dummy.scale.set(r*(1-k*.1),r*(.8-k*.08),r*(1-k*.08));dummy.rotation.set(0,random()*6.28,0);dummy.updateMatrix();emergentCrowns[k].setMatrixAt(ec,dummy.matrix);}
    ec++;
  }
  emergent.count=ec;group.add(emergent,...emergentCrowns);
  for(let i=0;i<(reducedDetail?80:150);i++){
    const x=(random()-.5)*660,z=(random()-.5)*660;
    const clear=(x>-225&&x<-128&&z>43&&z<111)||(x>-300&&x<-170&&z>120&&z<275)||(x>-145&&x<-48&&z>90&&z<145)||(x>-86&&x<-29&&z>45&&z<90)||(x>-5&&x<82&&z>-88&&z<12)||(x>-108&&x<18&&z>-80&&z<10)||(x>-168&&x<-42&&z>145&&z<258);
    if(clear||Math.abs(x-riverX(z))<18)continue;
    const y=heightAt(x,z),h=9+random()*5,a=random()*6.28;
    dummy.position.set(x,y+h/2,z);dummy.scale.set(1,h,1);dummy.rotation.set(0,0,(random()-.5)*.22);dummy.updateMatrix();palms.setMatrixAt(pc++,dummy.matrix);
    for(let j=0;j<6;j++){const ang=j/6*Math.PI*2+a;dummy.position.set(x+Math.cos(ang)*1.5,y+h,z+Math.sin(ang)*1.5);dummy.rotation.set(Math.cos(ang)*.8,ang,Math.sin(ang)*.8);dummy.scale.set(.8,1.1,.8);dummy.updateMatrix();palmLeaves.setMatrixAt(plc++,dummy.matrix);}
  }
  palms.count=pc;palmLeaves.count=plc;group.add(palms,palmLeaves);
  for(let i=0;i<(reducedDetail?2200:5000);i++){
    const x=(random()-.5)*660,z=(random()-.5)*660;
    const clear=(x>-225&&x<-128&&z>43&&z<111)||(x>-300&&x<-170&&z>120&&z<275)||(x>-145&&x<-48&&z>90&&z<145)||(x>-86&&x<-29&&z>45&&z<90)||(x>-5&&x<82&&z>-88&&z<12)||(x>-108&&x<18&&z>-80&&z<10)||(x>-168&&x<-42&&z>145&&z<258);
    if(clear||Math.abs(x-riverX(z))<18)continue;
    const y=heightAt(x,z),r=.45+random()*1.1,k=i%4;
    dummy.position.set(x,y+r*.45,z);dummy.scale.set(r*1.5,r*.8,r*1.3);dummy.rotation.set(0,random()*6.28,0);dummy.updateMatrix();understory[k].setMatrixAt(underCounts[k]++,dummy.matrix);
  }
  understory.forEach((m,i)=>{m.count=underCounts[i];group.add(m);});

  // Rio amplo com curvas suaves, margens elevadas e superfície animada.
  function riverX(z) { return 150 + Math.sin(z * .012) * 24 + Math.sin(z * .027) * 8; }
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x397f83, roughness: .22, metalness: .08,
    transparent: true, opacity: .9
  });
  const waterGeo = new THREE.BufferGeometry();
  const segments = 180;
  const vertices = [];
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    const z = -320 + (640 * i / segments);
    const x = riverX(z);
    vertices.push(x - 8, heightAt(x - 8, z) - .15, z, x + 8, heightAt(x + 8, z) - .15, z);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  waterGeo.setIndex(indices);
  waterGeo.computeVertexNormals();
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.name = 'Rio amazônico';
  water.receiveShadow = true;
  group.add(water);

  const bankMat = new THREE.MeshStandardMaterial({ color: 0x5c6140, roughness: 1 });
  const bankGeo = new THREE.BoxGeometry(3.8, .8, 3.7);
  const banks = new THREE.InstancedMesh(bankGeo, bankMat, (segments + 1) * 2);
  let bankIndex = 0;
  for (let i = 0; i <= segments; i += 2) {
    const z = -320 + (640 * i / segments);
    const x = riverX(z);
    for (const side of [-1, 1]) {
      dummy.position.set(x + side * 10.1, heightAt(x + side * 10.1, z) + .12, z);
      dummy.rotation.set(0, Math.sin(z * .012) * .2, 0);
      dummy.scale.set(.8 + random() * .7, .7 + random() * .8, 1.1);
      dummy.updateMatrix();
      banks.setMatrixAt(bankIndex++, dummy.matrix);
    }
  }
  banks.count = bankIndex;
  banks.castShadow = true;
  banks.receiveShadow = true;
  group.add(banks);

  // Cais principal: passarela longa da margem até a água, com postes e iluminação.
  const pier = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x765337, roughness: .92 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x493322, roughness: 1 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x303c35, metalness: .35, roughness: .65 });
  const px = riverX(42) - 20;
  const shoreY = heightAt(px, 42);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(25, .38, 7), wood);
  deck.position.set(0, shoreY + .45, 0); pier.add(deck);
  for (let x = -11; x <= 11; x += 5.5) {
    for (const z of [-2.8, 2.8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, 2.8, 7), darkWood);
      post.position.set(x, -.9, z); pier.add(post);
    }
  }
  for (const x of [-10, 10]) {
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,3.2,7),metal);
    pole.position.y=1.6;lamp.add(pole);
    const light = new THREE.PointLight(0xffdca1,.65,12,2);light.position.y=3.1;lamp.add(light);
    lamp.position.set(x,shoreY+.65,-2.4);pier.add(lamp);
  }
  pier.position.set(px, 0, 42);
  group.add(pier);
  obstacles.push({x:px,z:42-3.5,halfW:12.5,halfD:.18},{x:px,z:42+3.5,halfW:12.5,halfD:.18});

  // Pequeno barco de passeio com interação de embarque e direção pelo teclado/joystick.
  const boat = new THREE.Group(); boat.name='Embarcação do rio';
  const hullMat = new THREE.MeshStandardMaterial({color:0x35483e,roughness:.72,metalness:.08});
  const trimMat = new THREE.MeshStandardMaterial({color:0xb58c53,roughness:.7});
  const seatMat = new THREE.MeshStandardMaterial({color:0x76583b,roughness:.9});
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.1,.7,6.8),hullMat);
  hull.position.y=.05;boat.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.55,2.4,4),hullMat);
  bow.rotation.x=Math.PI/2;bow.position.set(0,.03,-4.1);boat.add(bow);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(2.55,.12,4.7),trimMat);
  inner.position.set(0,.43,.15);boat.add(inner);
  for(const z of [-1.25,1.25]){
    const seat=new THREE.Mesh(new THREE.BoxGeometry(2.2,.28,.55),seatMat);
    seat.position.set(0,.78,z);boat.add(seat);
  }
  const console=new THREE.Mesh(new THREE.BoxGeometry(.65,.65,.55,1),metal);
  console.position.set(0,.85,-2.25);boat.add(console);
  boat.position.set(riverX(42),heightAt(riverX(42),42)+.3,42);
  group.add(boat);
  let piloting=false,boatZ=42,boatOffset=0;
  const notice=(title,message)=>{
    let el=document.querySelector('#world-notice');
    if(!el){el=document.createElement('div');el.id='world-notice';Object.assign(el.style,{position:'absolute',left:'50%',bottom:'110px',transform:'translateX(-50%)',zIndex:'25',padding:'12px 16px',border:'1px solid #d2bb7b88',borderRadius:'12px',background:'rgba(8,20,14,.92)',color:'#f2efdf',font:'12px system-ui',pointerEvents:'none'});document.querySelector('#game').appendChild(el);}
    el.textContent=title+' · '+message;el.style.display='block';
    clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',2600);
  };
  const boatButton=document.createElement('button');
  boatButton.type='button';boatButton.textContent='SAIR DO BARCO';
  Object.assign(boatButton.style,{position:'absolute',left:'50%',top:'18%',transform:'translateX(-50%)',zIndex:'30',display:'none',padding:'12px 18px',border:'1px solid #d2bb7b',borderRadius:'12px',background:'rgba(8,24,16,.92)',color:'#f5edda',font:'bold 12px system-ui',letterSpacing:'1px'});
  document.querySelector('#game').appendChild(boatButton);
  boatButton.addEventListener('click',()=>{if(piloting){piloting=false;boatButton.style.display='none';notice('PÍER','Você desembarcou.');}});
  return {
    obstacles,
    interact(raycaster,pointer,camera,player){
      raycaster.setFromCamera(pointer,camera);
      const hits=raycaster.intersectObject(boat,true);
      if(!hits.length)return false;
      if(!piloting){piloting=true;player.position.set(boat.position.x,boat.position.y+.65,boat.position.z);boatButton.style.display='block';notice('EMBARCAÇÃO','Use WASD ou o joystick para navegar.');}
      else {piloting=false;boatButton.style.display='none';notice('PÍER','Você desembarcou.');}
      return true;
    },
    drive(dt,keys,stickVector,player){
      if(!piloting)return false;
      const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stickVector.y;
      const steer=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stickVector.x;
      boatZ=THREE.MathUtils.clamp(boatZ-forward*8*dt,-315,315);
      boatOffset=THREE.MathUtils.clamp(boatOffset+steer*5*dt,-5.5,5.5);
      const center=riverX(boatZ);
      boat.position.set(center+boatOffset,heightAt(center+boatOffset,boatZ)+.3,boatZ);
      boat.rotation.y=steer*.28;
      player.position.set(boat.position.x,boat.position.y+.65,boat.position.z);
      player.rotation.y=boat.rotation.y;
      return true;
    }
  };
  return {
    obstacles,
    update(time) {
      const p = waterGeo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        p.setY(i, heightAt(x, z) - .15 + Math.sin(z * .11 + time * 1.2 + x * .07) * .12);
      }
      p.needsUpdate = true;
      waterGeo.computeVertexNormals();
    }
  };
}
