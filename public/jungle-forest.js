import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/**
 * Floresta tropical cenográfica + portal fictício de entrada do CIGS.
 * Área: quadrante noroeste do mapa, preservando cidade e complexo principal.
 */
export function createCigsForest(scene, heightAt) {
  const group = new THREE.Group();
  group.name = 'Floresta tropical — entrada cenográfica CIGS';
  scene.add(group);

  const obstacles = [];
  let seed = 918273;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const mat = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness });
  const bark = mat(0x493727), barkLight = mat(0x705039);
  const leaf = [0x173d2b,0x205334,0x2b6339,0x397343,0x16432f,0x4b7840].map(c=>mat(c));
  const fernMat = [0x28613a,0x397b43,0x4c884b].map(c=>mat(c, .95));
  const stoneMat = mat(0x626b58), mossMat = mat(0x3e6940);
  const pathMat = mat(0x88775a), pathEdge = mat(0x4c5d3a);

  // Trilha de terra batida com pequenas curvas e bordas orgânicas.
  const isCampusClear = (x, z) => x > -84 && x < -31 && z > 53 && z < 88;\n\n  const pathPoints = [
    [-48,12],[-48,20],[-46.8,27],[-48.5,34],[-48,42],[-48,50]
  ];
  for (let i=0;i<pathPoints.length-1;i++) {
    const [x1,z1]=pathPoints[i], [x2,z2]=pathPoints[i+1];
    const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);
    const slab=new THREE.Mesh(new THREE.BoxGeometry(5.6,.13,len+1.1),pathMat);
    slab.position.set((x1+x2)/2,heightAt((x1+x2)/2,(z1+z2)/2)+.045,(z1+z2)/2);
    slab.rotation.y=Math.atan2(dx,dz); slab.receiveShadow=true; group.add(slab);
  }
  // Folhas secas e pequenas pedras nas margens da trilha.
  for(let i=0;i<90;i++){
    const z=14+random()*37, side=random()<.5?-1:1;
    const x=-48+side*(3.5+random()*2.6)+(random()-.5)*1.5;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.18+random()*.34,0),stoneMat);
    rock.position.set(x,heightAt(x,z)+.13,z); rock.scale.y=.55+random()*.45;
    rock.rotation.set(random(),random()*6.28,random()); rock.castShadow=true; group.add(rock);
  }

  // Portal de recepção cenográfico: madeira, pedra, telhado e placa institucional.
  const stone = mat(0x777b65), darkWood = mat(0x3a3023), roof = mat(0x263b2c);
  const gold = mat(0xc7ae72), cream = mat(0xe9e1c9);
  function box(w,h,d,material,x,y,z,cast=true){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;group.add(m);return m;
  }
  const gateZ=49, gateX=-48, floor=heightAt(gateX,gateZ);
  for(const x of [gateX-6.2,gateX+6.2]){
    box(1.65,4.5,1.8,stone,x,floor+2.25,gateZ);
    box(1.82,.18,1.95,gold,x,floor+4.55,gateZ);
    box(.16,3.6,.12,mossMat,x,floor+2.3,gateZ+.96);
    obstacles.push({x,z:gateZ,halfW:.9,halfD:1});
  }
  box(13.2,.72,1.35,darkWood,gateX,floor+4.18,gateZ);
  box(13.5,.12,1.5,gold,gateX,floor+4.62,gateZ);
  // Telhado de duas águas estilizado em placas inclinadas.
  const roofA=box(7.6,.22,2.35,roof,gateX-2.15,floor+5.05,gateZ);
  roofA.rotation.z=-.22;
  const roofB=box(7.6,.22,2.35,roof,gateX+2.15,floor+5.05,gateZ);
  roofB.rotation.z=.22;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  const grad=ctx.createLinearGradient(0,0,1024,256);grad.addColorStop(0,'#314c36');grad.addColorStop(1,'#152a20');
  ctx.fillStyle=grad;ctx.fillRect(0,0,1024,256);
  ctx.strokeStyle='#d2b879';ctx.lineWidth=10;ctx.strokeRect(9,9,1006,238);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f2ead5';
  ctx.font='bold 76px Georgia';ctx.fillText('CIGS',512,100);
  ctx.font='bold 31px Arial';ctx.fillStyle='#e0d2ad';ctx.fillText('CENTRO DE INSTRUÇÃO DE GUERRA NA SELVA',512,177);
  const signTex=new THREE.CanvasTexture(canvas);signTex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(11.8,.9),new THREE.MeshBasicMaterial({map:signTex,toneMapped:false}));
  sign.position.set(gateX,floor+4.18,gateZ+.69);group.add(sign);
  box(.16,2.9,.16,darkWood,gateX-8,floor+1.45,gateZ-.1);
  box(2.4,.95,.18,roof,gateX-8,floor+2.95,gateZ-.1);
  // Banco de madeira e marcos de pedra para dar escala humana à clareira.
  box(3.2,.18,.55,darkWood,gateX+9,floor+.65,gateZ+4);
  for(const x of [gateX+7.7,gateX+10.3])box(.18,.65,.18,darkWood,x,floor+.34,gateZ+4);

  // Floresta densa em camadas, mantendo um corredor natural livre até o portal.
  const trunkGeo=new THREE.CylinderGeometry(.22,.48,1,7);
  const crownGeo=new THREE.SphereGeometry(1,8,7);
  const trunkMesh=new THREE.InstancedMesh(trunkGeo,bark,260);
  const crownMeshes=leaf.map(m=>new THREE.InstancedMesh(crownGeo,m,260));
  const dummy=new THREE.Object3D(); let count=0;
  for(let i=0;i<260;i++){
    let x=-89+random()*78,z=15+random()*75;\n    if (isCampusClear(x,z)) continue;
    // Não cobrir a trilha, a praça de chegada nem o vão do portal.
    if(Math.abs(x+48)<6.4 && z>12 && z<54) x += x<-48?-8:8;
    if(x>-56&&x<-40&&z>44&&z<58) continue;
    const y=heightAt(x,z),h=7+random()*10,scale=.75+random()*.8;
    dummy.position.set(x,y+h/2,z);dummy.scale.set(scale,h,scale);dummy.rotation.set(0,random()*6.28,0);dummy.updateMatrix();
    trunkMesh.setMatrixAt(count,dummy.matrix);
    dummy.position.set(x+(random()-.5)*2,y+h*.78,z+(random()-.5)*2);
    const r=2.7+random()*2.7;
    // Three overlapping canopy layers create a richer silhouette without extra draw calls.
    for(let layer=0;layer<crownMeshes.length;layer++){
      dummy.scale.set(r*(1.12-layer*.12),r*(.76-layer*.08),r*(1.08-layer*.1));
      dummy.rotation.set(0,random()*6.28,0);dummy.updateMatrix();
      crownMeshes[layer].setMatrixAt(count,dummy.matrix);
    }
    obstacles.push({x,z,halfW:scale*.62,halfD:scale*.62});
    count++;
  }
  trunkMesh.count=count;trunkMesh.castShadow=true;trunkMesh.receiveShadow=true;group.add(trunkMesh);
  for(const mesh of crownMeshes){mesh.count=count;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}

  // Palmeiras: troncos inclinados e coroas radiais, distribuídas entre árvores altas.
  const palmTrunkGeo=new THREE.CylinderGeometry(.16,.32,8,7);
  const palmTrunks=new THREE.InstancedMesh(palmTrunkGeo,barkLight,34);
  const frondGeo=new THREE.ConeGeometry(.22,4.8,5);frondGeo.rotateX(Math.PI/2);
  const fronds=new THREE.InstancedMesh(frondGeo,fernMat[1],34*7);
  let palmCount=0,frondCount=0;
  for(let i=0;i<34;i++){
    const x=-88+random()*74,z=18+random()*70;\n    if (isCampusClear(x,z)) continue;
    if(Math.abs(x+48)<7&&z>14&&z<55)continue;
    const y=heightAt(x,z),lean=(random()-.5)*.7;
    dummy.position.set(x,y+4,z);dummy.rotation.set(0,0,lean);dummy.scale.set(1,1,1);dummy.updateMatrix();palmTrunks.setMatrixAt(palmCount++,dummy.matrix);
    for(let j=0;j<7;j++){
      const a=j/7*Math.PI*2;
      dummy.position.set(x+Math.cos(a)*1.6,y+8.1,z+Math.sin(a)*1.6);
      dummy.rotation.set(Math.cos(a)*.9,a,Math.sin(a)*.9);
      dummy.scale.set(.75,1.1,.75);dummy.updateMatrix();fronds.setMatrixAt(frondCount++,dummy.matrix);
    }
    obstacles.push({x,z,halfW:.7,halfD:.7});
  }
  palmTrunks.count=palmCount;fronds.count=frondCount;
  palmTrunks.castShadow=true;fronds.castShadow=true;group.add(palmTrunks,fronds);

  // Samambaias, arbustos e rosetas no sub-bosque.
  const shrubGeo=new THREE.SphereGeometry(1,7,5);
  const shrubs=fernMat.map(m=>new THREE.InstancedMesh(shrubGeo,m,420));
  const shrubCounts=[0,0,0];
  for(let i=0;i<420;i++){
    const x=-90+random()*80,z=14+random()*78;\n    if (isCampusClear(x,z)) continue;
    if(Math.abs(x+48)<4.5&&z>12&&z<55)continue;
    const y=heightAt(x,z),r=.35+random()*.75,idx=i%3;
    dummy.position.set(x,y+r*.45,z);dummy.scale.set(r*1.5,r*.7,r*1.2);dummy.rotation.set(0,random()*6.28,0);dummy.updateMatrix();
    shrubs[idx].setMatrixAt(shrubCounts[idx]++,dummy.matrix);
  }
  shrubs.forEach((m,i)=>{m.count=shrubCounts[i];m.castShadow=true;group.add(m);});

  // Pedras musgosas e troncos caídos em pontos de composição.
  for(let i=0;i<48;i++){
    const x=-88+random()*76,z=18+random()*72;\n    if (isCampusClear(x,z)) continue;
    if(Math.abs(x+48)<6&&z>12&&z<55)continue;
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.55+random()*.9,1),i%2?stoneMat:mossMat);
    rock.position.set(x,heightAt(x,z)+.28,z);rock.scale.set(1.2,.7,1);rock.rotation.set(random(),random()*6.28,random());rock.castShadow=true;group.add(rock);
  }

  // Iluminação de ambientação: pequenas lanternas quentes na chegada.
  const lanternMat=new THREE.MeshStandardMaterial({color:0xffd58a,emissive:0xffa944,emissiveIntensity:.75});
  for(const x of [gateX-8,gateX+8]){
    const lamp=new THREE.PointLight(0xffc77a,.65,11,2);lamp.position.set(x,floor+3,gateZ+2);group.add(lamp);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),lanternMat);bulb.position.copy(lamp.position);group.add(bulb);
  }

  return { obstacles };
}
