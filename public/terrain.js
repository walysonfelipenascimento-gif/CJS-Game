import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { createMilitaryBase } from './military-base.js';
import { createCigsForest } from './jungle-forest.js';
import { createCigsCampus } from './cigs-campus.js';
import { createCigsWorldExpansion } from './cigs-world-expansion.js';
import { createCigsDormitories } from './cigs-dormitories.js';
import { createCigsActivityCourse } from './cigs-activity-course.js';
import { createCigsSupportComplex } from './cigs-support-complex.js';
import { createCigsDiningInterior } from './cigs-dining-interior.js';
import { createCigsCommunityCenter } from './cigs-community-center.js';
import { createCigsSportsLeisure } from './cigs-sports-leisure.js';
import { createRecruitmentCampus } from './recruitment-campus.js';

const root=document.querySelector('#game');
const rotateButton=document.querySelector('#rotate-button');
if(rotateButton){rotateButton.addEventListener('click',async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.();if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch(e){/* Some mobile browsers only allow landscape after rotating the device. */}});}
const loading=document.querySelector('#loading');
const lowPowerDevice=matchMedia('(pointer: coarse)').matches||(navigator.hardwareConcurrency||8)<=6;
const welcome=document.querySelector('#welcome');
const renderer=new THREE.WebGLRenderer({antialias:!lowPowerDevice,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,lowPowerDevice?.72:1.25));
renderer.setSize(root.clientWidth||innerWidth,root.clientHeight||innerHeight,false);
renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
renderer.shadowMap.enabled=!lowPowerDevice;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
root.prepend(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9aabb0);
scene.fog=new THREE.FogExp2(0x71877b,0.0031);
const camera=new THREE.PerspectiveCamera(64,(root.clientWidth||innerWidth)/(root.clientHeight||innerHeight),.1,900);
camera.position.set(0,2.2,12);
const hemi=new THREE.HemisphereLight(0xd9e9ef,0x263a20,1.65);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe6b5,3.1);sun.position.set(-55,85,-35);sun.castShadow=!lowPowerDevice;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-260;sun.shadow.camera.right=260;sun.shadow.camera.top=260;sun.shadow.camera.bottom=-260;scene.add(sun);
const fill=new THREE.DirectionalLight(0xb5c9a1,.82);fill.position.set(45,28,35);scene.add(fill);
const canopyGlow=new THREE.HemisphereLight(0xc9dfce,0x283d27,.48);scene.add(canopyGlow);

function heightAt(x,z){
 const natural=Math.sin(x*.075)*1.5+Math.cos(z*.065)*1.15+Math.sin((x+z)*.035)*2.2+Math.cos(x*.018-z*.027)*2.4;
 // A level town plateau with a gradual transition into the surrounding hills.
 const cityEdge=Math.min(x-1,79-x,z+84,10-z);
 const baseEdge=Math.min(x+105,16-x,z+76,6-z);
 const t=Math.max(THREE.MathUtils.smoothstep(cityEdge,-10,7),THREE.MathUtils.smoothstep(baseEdge,-10,7));
 const developed=THREE.MathUtils.lerp(natural,0,t);
 const campusEdge=Math.min(x+84,-31-x,z-47,88-z);
 const campusBlend=THREE.MathUtils.smoothstep(campusEdge,-8,4);
 const dormEdge=Math.min(x+145,-48-x,z-90,145-z);
 const dormBlend=THREE.MathUtils.smoothstep(dormEdge,-8,4);
 const activityEdge=Math.min(x+292,-178-x,z-125,265-z);
 const activityBlend=THREE.MathUtils.smoothstep(activityEdge,-12,6);
 const supportEdge=Math.min(x+220,-128-x,z-43,111-z);
 const supportBlend=THREE.MathUtils.smoothstep(supportEdge,-10,5);
 const sportsEdge=Math.min(x+168,-42-x,z-145,258-z);
 const sportsBlend=THREE.MathUtils.smoothstep(sportsEdge,-12,6);
 const recruitmentEdge=Math.min(x+236,-124-x,z+80,10-z);
 const recruitmentBlend=THREE.MathUtils.smoothstep(recruitmentEdge,-12,7);
 return THREE.MathUtils.lerp(developed,-1.5,Math.max(campusBlend,dormBlend,activityBlend,supportBlend,sportsBlend,recruitmentBlend));
}
const terrainGeo=new THREE.PlaneGeometry(700,700,lowPowerDevice?132:220,lowPowerDevice?132:220);terrainGeo.rotateX(-Math.PI/2);
const pos=terrainGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,heightAt(x,z));}
terrainGeo.computeVertexNormals();
const terrainMat=new THREE.MeshStandardMaterial({color:0x536b38,roughness:1,metalness:0});
const ground=new THREE.Mesh(terrainGeo,terrainMat);ground.receiveShadow=true;scene.add(ground);

// Layered forest floor: thousands of instanced blades keep the scene lightweight.
const bladeGeo=new THREE.ConeGeometry(.075,.62,3);bladeGeo.translate(0,.31,0);
const grassMat=new THREE.MeshStandardMaterial({color:0x789343,roughness:1,side:THREE.DoubleSide});
const grassCount=lowPowerDevice?2600:7600;const grass=new THREE.InstancedMesh(bladeGeo,grassMat,grassCount);grass.receiveShadow=true;
const dummy=new THREE.Object3D();let seed=7341;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<grassCount;i++){const x=(rand()-.5)*175,z=(rand()-.5)*175;if((x>4&&x<76&&z>-76&&z<6)||(x>-106&&x<17&&z>-77&&z<7)||(x>-84&&x<-31&&z>47&&z<88)||(x>-225&&x<-128&&z>43&&z<111)||(x>-300&&x<-170&&z>120&&z<275)||(x>-145&&x<-48&&z>90&&z<145)||(x>-168&&x<-42&&z>145&&z<258))continue;const s=.45+rand()*.9;dummy.position.set(x,heightAt(x,z)+.02,z);dummy.rotation.set((rand()-.5)*.12,rand()*Math.PI*2,(rand()-.5)*.12);dummy.scale.set(s,s,s);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);}scene.add(grass);

// Tropical trees: layered trunks, crowns and fern-like canopy silhouettes.
const trunkGeo=new THREE.CylinderGeometry(.22,.48,7,7);
const trunkMat=new THREE.MeshStandardMaterial({color:0x493a29,roughness:1});
const crownGeo=new THREE.SphereGeometry(1,7,6);
const leafMats=[0x24442b,0x315735,0x3d6137,0x1b3828].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const trees=new THREE.Group();scene.add(trees);
const treeObstacles=[];
const treeCount=lowPowerDevice?58:125;
const trunkInstances=new THREE.InstancedMesh(trunkGeo,trunkMat,treeCount);
const crownInstances=leafMats.map(material=>new THREE.InstancedMesh(crownGeo,material,treeCount*4));
let trunkIndex=0;const crownIndices=leafMats.map(()=>0);
for(let i=0;i<treeCount;i++){
 let x=(rand()-.5)*175,z=(rand()-.5)*175;if((x>4&&x<76&&z>-76&&z<6)||(x>-106&&x<17&&z>-77&&z<7)||(x>-84&&x<-31&&z>47&&z<88)||(x>-225&&x<-128&&z>43&&z<111)||(x>-300&&x<-170&&z>120&&z<275)||(x>-145&&x<-48&&z>90&&z<145)||(x>-168&&x<-42&&z>145&&z<258))continue;if(Math.hypot(x,z)<13){x+=x<0?-18:18;z+=z<0?-15:15;}
 const y=heightAt(x,z),h=5+rand()*8;
 treeObstacles.push({x,z,radius:1.05});
 const trunkDummy=new THREE.Object3D();trunkDummy.position.set(x,y+h/2,z);trunkDummy.scale.set(.65+rand()*.7,h/7,.65+rand()*.7);trunkDummy.updateMatrix();trunkInstances.setMatrixAt(trunkIndex++,trunkDummy.matrix);
 for(let j=0;j<4;j++){const materialIndex=Math.floor(rand()*leafMats.length),crownDummy=new THREE.Object3D();const r=2.4+rand()*3.4;crownDummy.position.set(x+(rand()-.5)*4,y+h*.72+(rand()-.5)*3,z+(rand()-.5)*4);crownDummy.scale.set(r*.95,r*.62,r);crownDummy.updateMatrix();const batch=crownInstances[materialIndex];batch.setMatrixAt(crownIndices[materialIndex]++,crownDummy.matrix);}
}
trunkInstances.count=trunkIndex;trunkInstances.castShadow=false;trees.add(trunkInstances);
for(let i=0;i<crownInstances.length;i++){crownInstances[i].count=crownIndices[i];crownInstances[i].castShadow=false;trees.add(crownInstances[i]);}
// Fern clusters around the forest floor.
const fernGeo=new THREE.BufferGeometry();const fernVerts=[];
for(let j=0;j<7;j++){const a=j/7*Math.PI*2;fernVerts.push(0,0,0,Math.cos(a)*1.15,.75+rand()*.5,Math.sin(a)*1.15);}
fernGeo.setAttribute('position',new THREE.Float32BufferAttribute(fernVerts,3));fernGeo.setIndex([0,1,2,0,3,4,0,5,6,0,7,8,0,9,10,0,11,12,0,13,14]);fernGeo.computeVertexNormals();
const fernMat=new THREE.MeshStandardMaterial({color:0x38633b,side:THREE.DoubleSide,roughness:1});
const fernCount=lowPowerDevice?55:130;const fernInstances=new THREE.InstancedMesh(fernGeo,fernMat,fernCount);let fernIndex=0;
for(let i=0;i<fernCount;i++){const x=(rand()-.5)*170,z=(rand()-.5)*170;if((x>4&&x<76&&z>-76&&z<6)||(x>-106&&x<17&&z>-77&&z<7)||(x>-84&&x<-31&&z>47&&z<88)||(x>-168&&x<-42&&z>145&&z<258))continue;const f=new THREE.Object3D();f.position.set(x,heightAt(x,z),z);f.rotation.y=rand()*6.28;f.scale.setScalar(.6+rand()*.9);f.updateMatrix();fernInstances.setMatrixAt(fernIndex++,f.matrix);}fernInstances.count=fernIndex;fernInstances.castShadow=false;scene.add(fernInstances);


// Structured town district: one street grid, four blocks, consistent lots and a central civic square.
const city=new THREE.Group();scene.add(city);
const asphalt=new THREE.MeshStandardMaterial({color:0x343a3b,roughness:.96});
const sidewalk=new THREE.MeshStandardMaterial({color:0xb9b7aa,roughness:1});
const curbMat=new THREE.MeshStandardMaterial({color:0x777b75,roughness:1});
const concrete=new THREE.MeshStandardMaterial({color:0xc6c0ad,roughness:.95});
const glass=new THREE.MeshStandardMaterial({color:0x263f4b,metalness:.2,roughness:.2});
const litGlass=new THREE.MeshStandardMaterial({color:0xc6b58b,emissive:0x6a4c25,emissiveIntensity:.18});
const roofMat=new THREE.MeshStandardMaterial({color:0x343a3b,roughness:1});
const trim=new THREE.MeshStandardMaterial({color:0xe8e0ce,roughness:.9});
const signMat=new THREE.MeshStandardMaterial({color:0x285746,roughness:.8});
const whiteLine=new THREE.MeshStandardMaterial({color:0xe8e2cf,roughness:1});
const cityGround=new THREE.MeshStandardMaterial({color:0x777b68,roughness:1});
function cityBox(w,h,d,mat,x,y,z,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;city.add(m);return m;}
function flatBox(w,h,d,mat,x,y,z,cast=false){return cityBox(w,h,d,mat,x,y,z,cast);}
// Four clearly bounded urban blocks around a connected 3-by-3 street grid.
flatBox(76,.12,84,cityGround,40,-.09,-35,false);
const roadY=.015,walkY=.12;
for(const x of [8,40,72])flatBox(8,.16,86,asphalt,x,roadY,-35,false);
for(const z of [-7,-35,-63])flatBox(78,.16,8,asphalt,40,roadY,z,false);
// Continuous sidewalks and raised curbs follow every street edge.
for(const x of [2.8,13.2,34.8,45.2,66.8,77.2])flatBox(2.4,.22,86,sidewalk,x,walkY,-35,false);
for(const z of [-12.2,-1.8,-40.2,-29.8,-68.2,-57.8])flatBox(78,.22,2.4,sidewalk,40,walkY,z,false);
for(const x of [3.8,12.2,35.8,44.2,67.8,76.2])flatBox(.22,.28,86,curbMat,x,.14,-35,false);
for(const z of [-11.2,-2.8,-39.2,-30.8,-67.2,-58.8])flatBox(78,.28,.22,curbMat,40,.14,z,false);
// Lane markings and zebra crossings make intersections readable.
for(const z of [-78,-70,-54,-46,-26,-18,-2])flatBox(.16,.025,3.2,whiteLine,40,.105,z,false);
for(const x of [5,17,29,51,63,75])for(const z of [-7,-35,-63])flatBox(3.4,.025,.16,whiteLine,x,.105,z,false);
for(const cross of [-7,-35,-63]){
 for(let i=0;i<6;i++){flatBox(1.05,.035,5.6,whiteLine,3.2+i*1.45,.12,cross-6,false);flatBox(1.05,.035,5.6,whiteLine,68.5+i*1.45,.12,cross+6,false);}
}
// Lot plan: each block has a front building, a second building and a green courtyard.
const facadeColors=[0xb7a58b,0xc6c0ae,0x9eaa9b,0xb9b2a1,0x8d9a9a,0xc4a78a,0xb6a0a0,0x9caaad];
const buildingObstacles=[];
function makeBuilding(x,z,w,d,floors,index,kind="residencial"){
 const h=floors*3.15,wall=new THREE.MeshStandardMaterial({color:facadeColors[index%facadeColors.length],roughness:.93});
 buildingObstacles.push({x,z,halfW:w/2+.65,halfD:d/2+.65});
 const front=z+d/2+.08,base=.12;
 cityBox(w,h,d,wall,x,base+h/2,z);
 // Base plinth, cornice and a roof with a raised parapet.
 cityBox(w+.18,.38,d+.18,concrete,x,base+.19,z);
 cityBox(w+.35,.24,d+.35,trim,x,base+h+.12,z);
 cityBox(w+.65,.32,d+.65,roofMat,x,base+h+.39,z);
 cityBox(w+.2,.16,.22,roofMat,x,base+h+.62,z-d/2-.12);
 // Regular window bays: each floor aligns vertically and has frames, glass and sills.
 const bays=Math.max(2,Math.floor(w/2.8));
 for(let floor=0;floor<floors;floor++){
  const wy=base+1.05+floor*3.15;
  for(let col=0;col<bays;col++){
   const wx=x-w/2+1.45+col*((w-2.5)/(bays-1));
   cityBox(1.28,1.48,.10,trim,wx,wy,front,false);
   cityBox(1.04,1.22,.12,(index+floor+col)%5===0?litGlass:glass,wx,wy,front+.07,false);
   cityBox(1.38,.12,.22,concrete,wx,wy-.81,front+.08,false);
   cityBox(.08,1.42,.16,trim,wx,wy,front+.09,false);
  }
 }
 // Entrance and shopfronts are visibly different from upper-floor windows.
 if(kind==="comercio"){
  cityBox(2.1,2.35,.18,glass,x,base+1.35,front+.16,false);
  cityBox(w*.72,.52,.28,signMat,x,base+2.9,front+.18,false);
  cityBox(w*.78,.16,.62,trim,x,base+2.58,front+.2,false);
 }else{
  cityBox(1.15,2.25,.2,signMat,x-w*.28,base+1.28,front+.16,false);
  cityBox(1.34,.14,.22,trim,x-w*.28,base+2.45,front+.18,false);
 }
 // Side elevation windows provide depth from the side streets.
 for(let floor=0;floor<floors;floor++)for(let k=0;k<Math.max(1,Math.floor(d/4));k++){
  const wz=z-d/2+2.1+k*4.1,wy=base+1.1+floor*3.15;
  cityBox(.1,1.35,1.5,trim,x+w/2+.04,wy,wz,false);
  cityBox(.12,1.1,1.22,glass,x+w/2+.11,wy,wz,false);
 }
 // Small entrance steps and a path to the sidewalk.
 cityBox(2.3,.16,1.2,concrete,x,base+.08,front+.62,false);
 cityBox(1.4,.08,1.2,sidewalk,x,base+.04,front+1.65,false);
}
// Two organized rows of buildings inside each of the four blocks.
const lots=[
 [24,-20,10,9,2,"comercio"],[24,-28,8,7,2,"residencial"],[56,-20,11,9,3,"comercio"],[56,-28,8,7,2,"residencial"],
 [24,-48,11,9,3,"residencial"],[24,-56,8,7,2,"comercio"],[56,-48,10,9,2,"residencial"],[56,-56,8,7,3,"comercio"]
];
lots.forEach((b,i)=>makeBuilding(...b,i));
// Courtyards, planted borders and small parking bays make blocks feel intentional.
for(const [x,z] of [[16,-22],[32,-22],[48,-22],[64,-22],[16,-50],[32,-50],[48,-50],[64,-50]]){
 flatBox(5,.12,5,cityGround,x,.13,z,false);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.14,.2,2.2,7),trunkMat);trunk.position.set(x,1.25,z);trunk.castShadow=true;city.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1,9,7),new THREE.MeshStandardMaterial({color:0x3d6940,roughness:1}));crown.position.set(x,2.9,z);crown.scale.set(1.35,1.2,1.35);crown.castShadow=true;city.add(crown);
}
// Civic square at the centre of town, offset from the traffic lanes.
flatBox(15,.18,13,sidewalk,40,.16,-22,false);
flatBox(7,.24,6,concrete,40,.34,-22,false);
const fountainWater=new THREE.MeshStandardMaterial({color:0x548d9a,metalness:.22,roughness:.2});
cityBox(4,.16,3.6,fountainWater,40,.55,-22,false);
cityBox(1.1,.8,1.1,concrete,40,.98,-22,false);
cityBox(2.1,.12,2.1,fountainWater,40,1.43,-22,false);
// Street lamps placed in repeating positions along sidewalks.
const lampMetal=new THREE.MeshStandardMaterial({color:0x343b38,metalness:.5,roughness:.55});
const lampGlow=new THREE.MeshStandardMaterial({color:0xffe2a1,emissive:0xffbd63,emissiveIntensity:.8});
for(const z of [-76,-58,-40,-22,-4])for(const x of [14,66]){
 cityBox(.16,4.5,.16,lampMetal,x,2.37,z);
 cityBox(1.2,.14,.14,lampMetal,x+.5,4.55,z);
 cityBox(.42,.28,.38,lampGlow,x+.96,4.48,z);
}
// A flared avenue joins the town's 8 m street to the full-width military checkpoint.
function taperedRoadStrip(xNear,xFar,zNearCenter,zFarCenter,widthNear,widthFar,material,y){
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([
  xNear,y,zNearCenter-widthNear/2, xNear,y,zNearCenter+widthNear/2,
  xFar,y,zFarCenter-widthFar/2, xFar,y,zFarCenter+widthFar/2
 ],3));
 geometry.setIndex([0,2,1,1,2,3]);geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);mesh.receiveShadow=true;city.add(mesh);return mesh;
}
taperedRoadStrip(8.5,-13.5,-35,-35,8,56,asphalt,.13);
taperedRoadStrip(8.5,-13.5,-40.2,-64.2,2.4,2.4,sidewalk,.12);
taperedRoadStrip(8.5,-13.5,-29.8,-5.8,2.4,2.4,sidewalk,.12);
taperedRoadStrip(8.5,-13.5,-41.4,-65.4,.22,.22,curbMat,.17);
taperedRoadStrip(8.5,-13.5,-28.6,-4.6,.22,.22,curbMat,.17);
// A broken centre guide leads the eye from the town toward the gate.
for(let i=0;i<6;i++){
 const x=5-i*3.1;
 const width=8+(8.5-x)/(22)*48;
 flatBox(1.45,.035,.18,whiteLine,x,.19,-35,false);
}
// Roadside signs and marked bus-stop bays give the avenue scale.
for(const z of [-18,-52]){
 cityBox(.14,2.1,.14,lampMetal,5,1.15,z);
 cityBox(1.15,.72,.12,signMat,5,2.25,z);
 flatBox(3,.035,7,whiteLine,16,.12,z,false);
}
// Separate military installation west of town, with a monumental gate and open forecourt.
const militaryBase=createMilitaryBase(scene);
const cigsForest=createCigsForest(scene,heightAt);
const cigsCampus=createCigsCampus(scene,heightAt);
const cigsExpansion=createCigsWorldExpansion(scene,heightAt);
const cigsDormitories=createCigsDormitories(scene,heightAt);
const cigsActivityCourse=createCigsActivityCourse(scene,heightAt);
const cigsSupportComplex=createCigsSupportComplex(scene,heightAt);
const cigsDiningInterior=createCigsDiningInterior(scene,heightAt);
const cigsCommunityCenter=createCigsCommunityCenter(scene,heightAt);
const cigsSportsLeisure=createCigsSportsLeisure(scene,heightAt);
const cigsRecruitment=createRecruitmentCampus(scene,heightAt);
const worldRaycaster=new THREE.Raycaster();
const worldPointer=new THREE.Vector2();

// Character model: stylized, detailed field uniform with articulated limbs and equipment.
const player=new THREE.Group();scene.add(player);
// Procedural woodland camouflage texture, inspired by the supplied E.B. character reference.
const camoCanvas=document.createElement('canvas');camoCanvas.width=256;camoCanvas.height=256;
const camoCtx=camoCanvas.getContext('2d');
camoCtx.fillStyle='#596044';camoCtx.fillRect(0,0,256,256);
const camoColors=['#263b2b','#34452d','#77704b','#454b36','#202c25'];
for(let i=0;i<150;i++){
 const x=Math.random()*256,y=Math.random()*256,w=9+Math.random()*42,h=5+Math.random()*24;
 camoCtx.fillStyle=camoColors[Math.floor(Math.random()*camoColors.length)];
 camoCtx.beginPath();camoCtx.moveTo(x,y);camoCtx.lineTo(x+w*.55,y-h*.25);camoCtx.lineTo(x+w,y+h*.25);camoCtx.lineTo(x+w*.55,y+h);camoCtx.lineTo(x-w*.18,y+h*.7);camoCtx.closePath();camoCtx.fill();
}
const camoTexture=new THREE.CanvasTexture(camoCanvas);camoTexture.colorSpace=THREE.SRGBColorSpace;camoTexture.wrapS=camoTexture.wrapT=THREE.RepeatWrapping;camoTexture.repeat.set(1.4,1.4);
const uniform=new THREE.MeshStandardMaterial({map:camoTexture,color:0xffffff,roughness:1});
const uniformLight=new THREE.MeshStandardMaterial({map:camoTexture,color:0xd2d2bd,roughness:1});
const darkUniform=new THREE.MeshStandardMaterial({color:0x263329,roughness:1});
const skin=new THREE.MeshStandardMaterial({color:0xc69b78,roughness:.88});
const helmetMat=new THREE.MeshStandardMaterial({map:camoTexture,color:0xd0d0bd,roughness:1});
const bootMat=new THREE.MeshStandardMaterial({color:0x171c18,roughness:.96});
const trimMat=new THREE.MeshStandardMaterial({color:0x766b4c,roughness:.8});
const patchMat=new THREE.MeshStandardMaterial({color:0x263c2b,roughness:1});
function part(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function capsule(parent,radius,length,mat,x,y,z){return part(parent,new THREE.CapsuleGeometry(radius,length,4,8),mat,x,y,z);}
const body=new THREE.Group();player.add(body);
// Classic blocky Roblox proportions: broad square torso, rectangular hips and limbs.
part(body,new THREE.BoxGeometry(.72,.62,.38),uniform,0,1.51,.015);
part(body,new THREE.BoxGeometry(.68,.22,.39),uniform,0,1.18,.015);
part(body,new THREE.BoxGeometry(.12,.48,.025),darkUniform,-.2,1.52,.215);
part(body,new THREE.BoxGeometry(.12,.48,.025),darkUniform,.2,1.52,.215);
part(body,new THREE.BoxGeometry(.7,.075,.42),trimMat,0,1.25,.018);
part(body,new THREE.BoxGeometry(.68,.11,.405),darkUniform,0,1.18,.018);
for(const x of [-.23,.23]){
 part(body,new THREE.BoxGeometry(.19,.22,.12),uniformLight,x,1.43,.25);
 part(body,new THREE.BoxGeometry(.2,.2,.13),darkUniform,x,1.43,.32);
 part(body,new THREE.BoxGeometry(.19,.13,.1),uniform,x,1.27,.31);
}
part(body,new THREE.BoxGeometry(.36,.48,.25),darkUniform,0,1.48,-.27);
part(body,new THREE.BoxGeometry(.42,.12,.28),uniformLight,0,1.72,-.25);
part(body,new THREE.BoxGeometry(.1,.32,.06),trimMat,0,1.48,.34);
part(body,new THREE.BoxGeometry(.18,.11,.035),trimMat,0,1.18,.245);
part(body,new THREE.CylinderGeometry(.045,.045,.045,12),trimMat,0,1.18,.29);
part(body,new THREE.CylinderGeometry(.12,.14,.16,10),skin,0,1.99,0);
const head=new THREE.Group();head.position.set(0,2.18,0);body.add(head);
// Squared-off head and boonie hat with a wide, flat brim.
part(head,new THREE.BoxGeometry(.43,.48,.39),skin,0,0,0);
part(head,new THREE.BoxGeometry(.46,.16,.43),helmetMat,0,.235,-.005);
part(head,new THREE.CylinderGeometry(.255,.255,.035,24),helmetMat,0,.17,0);
part(head,new THREE.BoxGeometry(.48,.055,.47),helmetMat,0,.155,-.005);
part(head,new THREE.BoxGeometry(.22,.12,.025),darkUniform,0,.23,.222);
// Dark wraparound sunglasses.
part(head,new THREE.BoxGeometry(.205,.105,.035),new THREE.MeshStandardMaterial({color:0x080b0b,roughness:.22,metalness:.15}),-.105,.025,.211);
part(head,new THREE.BoxGeometry(.205,.105,.035),new THREE.MeshStandardMaterial({color:0x080b0b,roughness:.22,metalness:.15}),.105,.025,.211);
part(head,new THREE.BoxGeometry(.045,.025,.035),darkUniform,0,.035,.219);
part(head,new THREE.BoxGeometry(.018,.11,.025),darkUniform,-.218,.02,.19);
part(head,new THREE.BoxGeometry(.018,.11,.025),darkUniform,.218,.02,.19);
// Small serious curved mouth.
const mouth=part(head,new THREE.BoxGeometry(.13,.018,.018),darkUniform,0,-.17,.205);mouth.rotation.z=.12;
for(const x of [-.235,.235])part(head,new THREE.SphereGeometry(.055,10,8),skin,x,-.01,0);
const leftArm=new THREE.Group();leftArm.position.set(-.39,1.78,0);body.add(leftArm);
const shoulderInsignia=part(leftArm,new THREE.BoxGeometry(.12,.13,.025),new THREE.MeshStandardMaterial({color:0xd6d9cf,roughness:.7}),-.13,-.02,.177);
part(leftArm,new THREE.BoxGeometry(.055,.095,.012),new THREE.MeshStandardMaterial({color:0x376ba0,roughness:.65}),-.13,-.02,.194);
part(leftArm,new THREE.BoxGeometry(.34,.34,.34),uniform,0,0,0);
part(leftArm,new THREE.BoxGeometry(.31,.29,.31),uniform,0,-.3,0);
const leftForearm=new THREE.Group();leftForearm.position.set(0,-.43,0);leftArm.add(leftForearm);
part(leftForearm,new THREE.BoxGeometry(.29,.34,.3),uniform,0,-.18,0);
part(leftForearm,new THREE.SphereGeometry(.095,10,8),skin,0,-.39,.025);
const rightArm=new THREE.Group();rightArm.position.set(.39,1.78,0);body.add(rightArm);
part(rightArm,new THREE.BoxGeometry(.34,.34,.34),uniform,0,0,0);
part(rightArm,new THREE.BoxGeometry(.31,.29,.31),uniform,0,-.3,0);
const rightForearm=new THREE.Group();rightForearm.position.set(0,-.43,0);rightArm.add(rightForearm);
part(rightForearm,new THREE.BoxGeometry(.29,.34,.3),uniform,0,-.18,0);
part(rightForearm,new THREE.SphereGeometry(.095,10,8),skin,0,-.39,.025);
const heldRadio=new THREE.Group();rightForearm.add(heldRadio);heldRadio.position.set(.035,-.38,.12);heldRadio.rotation.set(-.18,.08,-.12);heldRadio.visible=false;
part(heldRadio,new THREE.BoxGeometry(.19,.31,.095),new THREE.MeshStandardMaterial({color:0x26332b,roughness:.72}),0,0,0);
part(heldRadio,new THREE.BoxGeometry(.12,.075,.008),new THREE.MeshBasicMaterial({color:0x9bc3a0}),0,.055,.052);
part(heldRadio,new THREE.CylinderGeometry(.009,.012,.13,6),trimMat,-.055,.21,0);
part(heldRadio,new THREE.BoxGeometry(.045,.035,.018),trimMat,.035,-.065,.055);
const leftLeg=new THREE.Group();leftLeg.position.set(-.19,1.03,0);player.add(leftLeg);
part(leftLeg,new THREE.BoxGeometry(.37,.42,.37),uniform,0,-.22,0);
part(leftLeg,new THREE.BoxGeometry(.37,.12,.37),darkUniform,0,-.45,0);
const leftShin=new THREE.Group();leftShin.position.set(0,-.42,0);leftLeg.add(leftShin);
part(leftShin,new THREE.BoxGeometry(.35,.38,.35),uniform,0,-.17,0);
part(leftShin,new THREE.BoxGeometry(.26,.2,.39),bootMat,0,-.39,.065);
part(leftShin,new THREE.BoxGeometry(.27,.055,.4),darkUniform,0,-.47,.065);
const rightLeg=new THREE.Group();rightLeg.position.set(.19,1.03,0);player.add(rightLeg);
part(rightLeg,new THREE.BoxGeometry(.37,.42,.37),uniform,0,-.22,0);
part(rightLeg,new THREE.BoxGeometry(.37,.12,.37),darkUniform,0,-.45,0);
const rightShin=new THREE.Group();rightShin.position.set(0,-.42,0);rightLeg.add(rightShin);
part(rightShin,new THREE.BoxGeometry(.35,.38,.35),uniform,0,-.17,0);
part(rightShin,new THREE.BoxGeometry(.26,.2,.39),bootMat,0,-.39,.065);
part(rightShin,new THREE.BoxGeometry(.27,.055,.4),darkUniform,0,-.47,.065);

player.position.set(militaryBase.spawn.x,heightAt(militaryBase.spawn.x,militaryBase.spawn.z),militaryBase.spawn.z);
const rankOptions=['Recruta','Soldado','Cabo','3º Sargento','2º Sargento','1º Sargento','Subtenente','Aspirante','2º Tenente','1º Tenente','Capitão','Major','Tenente-Coronel','Coronel','General'];
let localRank='Recruta', selectingIndividual=false;
const rankCanvas=document.createElement('canvas');rankCanvas.width=512;rankCanvas.height=128;
const rankCtx=rankCanvas.getContext('2d');
function redrawRank(){rankCtx.clearRect(0,0,512,128);rankCtx.fillStyle='rgba(5,15,9,.88)';rankCtx.fillRect(5,5,502,118);rankCtx.strokeStyle='#c8ad6b';rankCtx.lineWidth=4;rankCtx.strokeRect(5,5,502,118);rankCtx.fillStyle='#f1dfad';rankCtx.font='bold 34px Arial';rankCtx.textAlign='center';rankCtx.fillText(localRank.toUpperCase(),256,55);rankCtx.fillStyle='#d4d0c2';rankCtx.font='22px Arial';rankCtx.fillText('EXÉRCITO BRASILEIRO',256,91);}
redrawRank();

const chatPanel=document.querySelector('#game-chat'),chatToggle=document.querySelector('#chat-toggle');
const chatInput=document.querySelector('#chat-input'),chatMessages=document.querySelector('#chat-messages');
function setChatOpen(open){chatPanel?.classList.toggle('chat-hidden',!open);chatToggle?.classList.toggle('chat-active',open);if(open)chatInput?.focus();}
chatToggle?.addEventListener('click',()=>setChatOpen(chatPanel?.classList.contains('chat-hidden')));
document.querySelector('#chat-close')?.addEventListener('click',()=>setChatOpen(false));
document.querySelector('#chat-form')?.addEventListener('submit',e=>{
 e.preventDefault();const message=chatInput?.value.trim();if(!message)return;
 const row=document.createElement('div');row.className='chat-message';
 const author=document.createElement('b');author.textContent='Você';
 const body=document.createElement('span');body.textContent=message;
 row.append(author,body);chatMessages?.append(row);chatMessages.scrollTop=chatMessages.scrollHeight;chatInput.value='';
});
const settingsToggle=document.querySelector('#settings-toggle'),settingsMenu=document.querySelector('#settings-menu');
settingsToggle?.addEventListener('click',()=>settingsMenu?.classList.toggle('settings-hidden'));
const inventory=document.querySelector('#player-inventory'),inventoryOption=document.querySelector('#inventory-option');
const backpack=document.querySelector('#backpack-panel');
let inventoryOpen=false,selectedInventoryItem='',hotbarItems={1:null,2:null,3:null,4:null,5:null};
const itemInfo={radio:{name:'RÁDIO',icon:'▣'},tablet:{name:'PLANCHETA',icon:'▤'}};
function renderHotbar(){
 document.querySelectorAll('.inventory-slot').forEach(slot=>{
  const item=hotbarItems[Number(slot.dataset.slot)],info=item&&itemInfo[item];
  slot.querySelector('.slot-icon').textContent=info?.icon||'';
  slot.querySelector('small').textContent=info?.name||'';
  slot.classList.toggle('has-item',!!item);
  slot.classList.toggle('selected',!!item&&selectedInventoryItem===item);
  slot.setAttribute('aria-label',info?info.name:'Espaço vazio');
 });
}
function setInventoryOpen(open){
 inventoryOpen=open;backpack?.classList.toggle('backpack-hidden',!open);
 settingsMenu?.classList.add('settings-hidden');inventoryOption?.classList.toggle('option-active',open);
}
inventoryOption?.addEventListener('click',()=>setInventoryOpen(!inventoryOpen));
document.querySelector('#backpack-close')?.addEventListener('click',()=>setInventoryOpen(false));
function equipItem(item){
 selectedInventoryItem=item||'';
 heldRadio.visible=selectedInventoryItem==='radio';
 tabletProp.visible=selectedInventoryItem==='tablet';
 tabletEquipped=selectedInventoryItem==='tablet';
 if(selectedInventoryItem!=='tablet'&&!tablet.classList.contains('tablet-hidden'))closeTablet();
 renderHotbar();
}
document.querySelectorAll('.inventory-slot').forEach(slot=>{
 slot.addEventListener('click',()=>{
  const item=hotbarItems[Number(slot.dataset.slot)];
  if(item)equipItem(item);
 });
 slot.addEventListener('dragover',e=>{e.preventDefault();slot.classList.add('drop-ready');});
 slot.addEventListener('dragleave',()=>slot.classList.remove('drop-ready'));
 slot.addEventListener('drop',e=>{
  e.preventDefault();slot.classList.remove('drop-ready');
  const item=e.dataTransfer.getData('text/item');if(!item||!itemInfo[item])return;
  const target=Number(slot.dataset.slot),existing=hotbarItems[target];
  const source=Object.keys(hotbarItems).find(k=>hotbarItems[k]===item);
  if(source)hotbarItems[source]=existing||null;
  hotbarItems[target]=item;renderHotbar();setInventoryOpen(false);
 });
});
document.querySelectorAll('.backpack-item').forEach(item=>{
 item.addEventListener('dragstart',e=>e.dataTransfer.setData('text/item',item.dataset.item));
 item.addEventListener('click',()=>{
  const empty=Object.keys(hotbarItems).find(k=>!hotbarItems[k]);
  if(empty){hotbarItems[empty]=item.dataset.item;renderHotbar();}
  else equipItem(item.dataset.item);
  setInventoryOpen(false);
 });
});
document.addEventListener('keydown',e=>{
 if(['1','2','3','4','5'].includes(e.key)){const item=hotbarItems[Number(e.key)];if(item)equipItem(item);}
});
renderHotbar();
heldRadio.visible=false;

const rankTag=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.58),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rankCanvas),transparent:true,depthTest:false,side:THREE.DoubleSide}));
rankTag.position.set(0,2.85,0);player.add(rankTag);
const tablet=document.querySelector('#command-tablet');
const tabletProp=new THREE.Group();player.add(tabletProp);tabletProp.position.set(0,1.48,-.48);tabletProp.rotation.x=-.18;tabletProp.visible=false;
const tabletFrame=new THREE.Mesh(new THREE.BoxGeometry(.72,.48,.055),new THREE.MeshStandardMaterial({color:0x252b25,metalness:.65,roughness:.35}));tabletProp.add(tabletFrame);const tabletScreen=new THREE.Mesh(new THREE.PlaneGeometry(.64,.40),new THREE.MeshBasicMaterial({color:0x526b4b}));tabletScreen.position.z=.031;tabletProp.add(tabletScreen);
let tabletEquipped=false;
const openTablet=()=>{if(selectedInventoryItem!=='tablet'||!tabletProp.visible)return;tabletEquipped=true;tablet.classList.remove('tablet-hidden');animationMode='tablet';};
const closeTablet=()=>{tablet.classList.add('tablet-hidden');selectingIndividual=false;animationMode='idle';tabletProp.visible=selectedInventoryItem==='tablet';};
const tabletRaycaster=new THREE.Raycaster(),tabletPointer=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{
 if(selectedInventoryItem!=='tablet'||!tabletProp.visible||!tablet.classList.contains('tablet-hidden'))return;
 const rect=renderer.domElement.getBoundingClientRect();
 tabletPointer.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
 tabletRaycaster.setFromCamera(tabletPointer,camera);
 if(tabletRaycaster.intersectObject(tabletProp,true).length){e.preventDefault();e.stopImmediatePropagation();openTablet();}
},true);
document.querySelector('#tablet-close')?.addEventListener('click',closeTablet);
document.querySelectorAll('.tablet-tabs [data-tab]').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.tablet-tabs button').forEach(x=>x.classList.toggle('tab-active',x===btn));
 document.querySelectorAll('.tablet-page').forEach(x=>x.classList.toggle('page-active',x.id==='page-'+btn.dataset.tab));
 selectingIndividual=false;
}));
const communitySearch=document.querySelector('#community-search'),communityResults=document.querySelector('#community-results');
function renderCommunity(){
 const q=(communitySearch?.value||'').toLocaleLowerCase('pt-BR');
 const match='Você · Jogador local'.toLocaleLowerCase('pt-BR').includes(q)||localRank.toLocaleLowerCase('pt-BR').includes(q);
 communityResults.innerHTML=match?'<article class="member-row"><div><b>Você</b><small id="member-rank">'+localRank+'</small></div><button id="community-edit">ALTERAR PATENTE</button></article>':'<div class="empty-selection">Nenhum militar encontrado nesta sessão.</div>';
 document.querySelector('#community-edit')?.addEventListener('click',()=>openRankEditor(communityResults));
}
function openRankEditor(container){
 const old=container.querySelector('.rank-editor');if(old){old.remove();return;}
 const editor=document.createElement('div');editor.className='rank-editor';
 const select=document.createElement('select');rankOptions.forEach(rank=>{const option=document.createElement('option');option.value=rank;option.textContent=rank;option.selected=rank===localRank;select.append(option);});
 const confirm=document.createElement('button');confirm.className='tablet-primary';confirm.textContent='CONFIRMAR ALTERAÇÃO';
 confirm.addEventListener('click',()=>{localRank=select.value;redrawRank();rankTag.material.map.needsUpdate=true;renderCommunity();renderIndividual();});
 editor.append(select,confirm);container.append(editor);
}
communitySearch?.addEventListener('input',renderCommunity);
document.querySelector('#publish-order')?.addEventListener('click',()=>{const field=document.querySelector('#order-message');const message=field?.value.trim();if(!message)return;const article=document.createElement('article');article.textContent=message;document.querySelector('#order-feed')?.prepend(article);field.value='';});
function renderIndividual(){
 const card=document.querySelector('#individual-card');if(!card)return;
 card.innerHTML='<div class="member-row"><div><b>Você · Jogador local</b><small>'+localRank+'</small></div><button id="individual-rank-edit">ALTERAR PATENTE</button></div>';
 document.querySelector('#individual-rank-edit')?.addEventListener('click',()=>openRankEditor(card));
}
document.querySelector('#select-player')?.addEventListener('click',()=>{selectingIndividual=true;document.querySelector('#individual-card').innerHTML='<div class="empty-selection">Toque no seu personagem no cenário para selecioná-lo.</div>';});
const pickRaycaster=new THREE.Raycaster(),pickPointer=new THREE.Vector2();
let animationMode='idle';
document.querySelectorAll('[data-emote]').forEach(button=>button.addEventListener('click',()=>{
 animationMode=animationMode===button.dataset.emote?'idle':button.dataset.emote;
 document.querySelectorAll('[data-emote]').forEach(b=>b.classList.toggle('emote-active',b===button&&animationMode!=='idle'));
}));
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!selectingIndividual||!tablet||tablet.classList.contains('tablet-hidden'))return;
 const rect=renderer.domElement.getBoundingClientRect();pickPointer.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
 pickRaycaster.setFromCamera(pickPointer,camera);
 if(pickRaycaster.intersectObject(player,true).length){selectingIndividual=false;renderIndividual();}
});
renderCommunity();renderIndividual();

let verticalVelocity=0;
let grounded=true;
const gravity=22;
const jumpSpeed=7.2;
const playerRadius=.42;
let horizontalVelocity=new THREE.Vector2();
const followTarget=new THREE.Vector3();
const cameraOffset=new THREE.Vector3();

// Distant layered canopy silhouettes close the horizon.
const farMat=new THREE.MeshStandardMaterial({color:0x1d3426,roughness:1});
for(let i=0;i<90;i++){const x=(rand()-.5)*220,z=-75-rand()*55;const t=new THREE.Mesh(new THREE.ConeGeometry(3+rand()*3,12+rand()*13,7),farMat);t.position.set(x,heightAt(x,z)+6,z);scene.add(t);}

const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
let yaw=Math.PI/2,pitch=-.08,lastX=0,lastY=0,cameraPointer=null,movePointer=null;
const isTouch=matchMedia('(pointer:coarse)').matches;
const stick=document.querySelector('#move-stick'),stickKnob=document.querySelector('#move-stick-knob');
const stickVector={x:0,y:0};
const STICK_RADIUS=43;
function updateStick(e){
 const rect=stick.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
 const dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),scale=len>STICK_RADIUS?STICK_RADIUS/len:1;
 const x=dx*scale,y=dy*scale;stickVector.x=x/STICK_RADIUS;stickVector.y=y/STICK_RADIUS;
 stickKnob.style.left=`calc(50% + ${x}px)`;stickKnob.style.top=`calc(50% + ${y}px)`;
}
function resetStick(){stickVector.x=0;stickVector.y=0;stickKnob.style.left='50%';stickKnob.style.top='50%';}
function endPointer(e){if(e.pointerId===movePointer){movePointer=null;resetStick();}if(e.pointerId===cameraPointer)cameraPointer=null;}
renderer.domElement.addEventListener('click',e=>{
 worldPointer.set((e.clientX/innerWidth)*2-1,-(e.clientY/innerHeight)*2+1);
 const used=cigsCampus.interact(worldRaycaster,worldPointer,camera)||cigsDormitories.interact(worldRaycaster,worldPointer,camera)||cigsExpansion.interact(worldRaycaster,worldPointer,camera,player)||cigsSupportComplex.interact(worldRaycaster,worldPointer,camera)||cigsDiningInterior.interact(worldRaycaster,worldPointer,camera)||cigsCommunityCenter.interact(worldRaycaster,worldPointer,camera)||cigsSportsLeisure.interact(worldRaycaster,worldPointer,camera)||cigsRecruitment.interact(worldRaycaster,worldPointer,camera);
 if(!used&&!isTouch&&welcome?.style.display==='none')renderer.domElement.requestPointerLock?.();
});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch-=e.movementY*.0018;pitch=Math.max(-.9,Math.min(.65,pitch));}});
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!isTouch)return;
 if(e.clientX<innerWidth*.48&&movePointer===null){movePointer=e.pointerId;updateStick(e);}
 else if(e.clientX>=innerWidth*.48&&cameraPointer===null){cameraPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;}
 renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(e.pointerId===movePointer){updateStick(e);return;}
 if(e.pointerId===cameraPointer){const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.0046;pitch-=dy*.0035;pitch=Math.max(-.9,Math.min(.65,pitch));}
});
renderer.domElement.addEventListener('pointerup',endPointer);
renderer.domElement.addEventListener('pointercancel',endPointer);
renderer.domElement.addEventListener('lostpointercapture',endPointer);
const sprintButton=document.querySelector('#sprint');let touchSprinting=false;
if(sprintButton){sprintButton.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();touchSprinting=true;sprintButton.classList.add('active');});}
function stopSprint(){touchSprinting=false;sprintButton?.classList.remove('active');}
['pointerup','pointercancel','lostpointercapture'].forEach(type=>sprintButton?.addEventListener(type,stopSprint));
const jumpButton=document.querySelector('#jump');
function jump(){if(grounded){verticalVelocity=jumpSpeed;grounded=false;}}
if(jumpButton)jumpButton.addEventListener('pointerdown',e=>{e.preventDefault();jump();});
const collisionObstacles=[...buildingObstacles,...militaryBase.obstacles,...cigsForest.obstacles,...cigsCampus.obstacles,...cigsExpansion.obstacles,...cigsDormitories.obstacles,...cigsActivityCourse.obstacles,...cigsSupportComplex.obstacles,...cigsDiningInterior.obstacles,...cigsCommunityCenter.obstacles,...cigsSportsLeisure.obstacles,...cigsRecruitment.obstacles];
// Spatial hash: collision checks inspect only nearby cells, never every tree/building each frame.
const COLLISION_CELL=12,collisionGrid=new Map(),treeGrid=new Map();
const cellKey=(x,z)=>`${Math.floor(x/COLLISION_CELL)},${Math.floor(z/COLLISION_CELL)}`;
function addToGrid(grid,item,minX,maxX,minZ,maxZ){for(let gx=Math.floor(minX/COLLISION_CELL);gx<=Math.floor(maxX/COLLISION_CELL);gx++)for(let gz=Math.floor(minZ/COLLISION_CELL);gz<=Math.floor(maxZ/COLLISION_CELL);gz++){const key=`${gx},${gz}`;let bucket=grid.get(key);if(!bucket){bucket=[];grid.set(key,bucket);}bucket.push(item);}}
for(const o of collisionObstacles)addToGrid(collisionGrid,o,o.x-o.halfW,o.x+o.halfW,o.z-o.halfD,o.z+o.halfD);
for(const o of treeObstacles)addToGrid(treeGrid,o,o.x-o.radius,o.x+o.radius,o.z-o.radius,o.z+o.radius);
function nearby(grid,x,z){const found=new Set();const gx=Math.floor(x/COLLISION_CELL),gz=Math.floor(z/COLLISION_CELL);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const bucket=grid.get(`${gx+dx},${gz+dz}`);if(bucket)for(const item of bucket)found.add(item);}return found;}
const clock=new THREE.Clock();let quality=!lowPowerDevice,frames=0,stamp=performance.now();
function applyQuality(){const ratio=quality?Math.min(devicePixelRatio,lowPowerDevice?.88:1.25):Math.min(devicePixelRatio,lowPowerDevice?.62:.82);renderer.setPixelRatio(ratio);renderer.setSize(root.clientWidth||innerWidth,root.clientHeight||innerHeight,false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';renderer.shadowMap.enabled=quality;sun.castShadow=quality;document.querySelector('#quality').textContent='QUALIDADE: '+(quality?'ALTA':'ECONÔMICA');}
document.querySelector('#quality').addEventListener('click',()=>{quality=!quality;applyQuality();});
applyQuality();

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 cigsCampus.update(dt);
 cigsExpansion.update(clock.elapsedTime);
 cigsActivityCourse.update(dt,player);
 const rawForward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stickVector.y;
 const rawSide=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stickVector.x;
 const forward=Math.abs(rawForward)<.12?0:THREE.MathUtils.clamp(rawForward,-1,1);
 const side=Math.abs(rawSide)<.12?0:THREE.MathUtils.clamp(rawSide,-1,1);
 const moving=(forward!==0||side!==0)&&animationMode==='idle';
 if(keys.Space)jump();
 const sprinting=touchSprinting||keys.ShiftLeft||keys.ShiftRight;
 const sprintButtonEl=document.querySelector('#sprint');if(sprintButtonEl)sprintButtonEl.textContent=sprinting?'CORRENDO':'CORRER';
 let inputX=(-Math.sin(yaw)*forward+Math.cos(yaw)*side);
 let inputZ=(-Math.cos(yaw)*forward-Math.sin(yaw)*side);
 const inputLength=Math.hypot(inputX,inputZ);if(inputLength>1){inputX/=inputLength;inputZ/=inputLength;}
 const maxSpeed=(sprinting?6.1:4.25)*5;
 const response=moving? (grounded?13:4.5):(grounded?18:1.8);
 horizontalVelocity.x=THREE.MathUtils.damp(horizontalVelocity.x,inputX*maxSpeed,response,dt);
 horizontalVelocity.y=THREE.MathUtils.damp(horizontalVelocity.y,inputZ*maxSpeed,response,dt);
 let nextX=THREE.MathUtils.clamp(player.position.x+horizontalVelocity.x*dt,-340,340);
 let nextZ=THREE.MathUtils.clamp(player.position.z+horizontalVelocity.y*dt,-340,340);
 for(const obstacle of nearby(treeGrid,nextX,nextZ)){const dx=nextX-obstacle.x,dz=nextZ-obstacle.z,min=playerRadius+obstacle.radius,d=Math.hypot(dx,dz);if(d<min&&d>.0001){nextX=obstacle.x+dx/d*min;nextZ=obstacle.z+dz/d*min;}}
 for(const obstacle of nearby(collisionGrid,nextX,nextZ)){
  const nearestX=THREE.MathUtils.clamp(nextX,obstacle.x-obstacle.halfW,obstacle.x+obstacle.halfW);
  const nearestZ=THREE.MathUtils.clamp(nextZ,obstacle.z-obstacle.halfD,obstacle.z+obstacle.halfD);
  const dx=nextX-nearestX,dz=nextZ-nearestZ,d=Math.hypot(dx,dz);
  if(d<playerRadius&&d>.0001){nextX=nearestX+dx/d*playerRadius;nextZ=nearestZ+dz/d*playerRadius;}
  else if(d<=.0001){const pushX=playerRadius-Math.abs(nextX-obstacle.x-obstacle.halfW),pushZ=playerRadius-Math.abs(nextZ-obstacle.z-obstacle.halfD);if(pushX<pushZ)nextX+=nextX<obstacle.x?-pushX:pushX;else nextZ+=nextZ<obstacle.z?-pushZ:pushZ;}
 }
 player.position.x=nextX;player.position.z=nextZ;
 const groundY=heightAt(player.position.x,player.position.z);
 verticalVelocity-=gravity*dt;player.position.y+=verticalVelocity*dt;
 if(player.position.y<=groundY){player.position.y=groundY;verticalVelocity=0;grounded=true;}else grounded=false;
 const speedNow=Math.hypot(horizontalVelocity.x,horizontalVelocity.y);
 if(moving&&speedNow>.12){
  const desiredRotation=Math.atan2(inputX,-inputZ);
  const angleDelta=Math.atan2(Math.sin(desiredRotation-player.rotation.y),Math.cos(desiredRotation-player.rotation.y));
  player.rotation.y+=angleDelta*(1-Math.exp(-dt*10));
 }
 const walkCycle=performance.now()*.009*Math.min(1,speedNow/3.2);
 const stride=grounded&&moving&&animationMode==='idle'?Math.sin(walkCycle)*(sprinting?.62:.43):0;
 const idle=grounded&&!moving?Math.sin(performance.now()*.0018)*.018:0;
 const resting=animationMode==='rest',saluting=animationMode==='salute',handsup=animationMode==='handsup',holdingTablet=animationMode==='tablet'||(selectedInventoryItem==='tablet'&&tabletProp.visible);
 const leftArmX=holdingTablet?-.92:saluting?.08:handsup?-2.8:resting?.12:-stride*.72+idle;
 const rightArmX=holdingTablet?-.92:saluting?-2.45:handsup?-2.8:resting?.12:stride*.72-idle;
 leftLeg.rotation.x=THREE.MathUtils.damp(leftLeg.rotation.x,stride,14,dt);
 rightLeg.rotation.x=THREE.MathUtils.damp(rightLeg.rotation.x,-stride,14,dt);
 leftArm.rotation.x=THREE.MathUtils.damp(leftArm.rotation.x,leftArmX,12,dt);
 rightArm.rotation.x=THREE.MathUtils.damp(rightArm.rotation.x,rightArmX,12,dt);
 leftForearm.rotation.x=THREE.MathUtils.damp(leftForearm.rotation.x,holdingTablet?-.72:saluting?-.1:handsup?-.12:resting?-.08:moving?-.12:0,10,dt);
 rightForearm.rotation.x=THREE.MathUtils.damp(rightForearm.rotation.x,holdingTablet?-.72:saluting?-.25:handsup?-.12:resting?-.08:moving?-.12:0,10,dt);
 if(animationMode!=='idle'&&animationMode!=='tablet'){horizontalVelocity.multiplyScalar(Math.exp(-dt*10));}
 body.position.y=THREE.MathUtils.damp(body.position.y,grounded&&moving?Math.abs(Math.sin(walkCycle*2))*.035:0,12,dt);
 body.rotation.z=THREE.MathUtils.damp(body.rotation.z,moving?-side*.055:0,8,dt);
 cigsExpansion.drive(dt,keys,stickVector,player);
 cameraOffset.set(Math.sin(yaw)*5.0,2.85,Math.cos(yaw)*5.0);
 followTarget.set(player.position.x+cameraOffset.x,player.position.y+cameraOffset.y,player.position.z+cameraOffset.z);
 camera.position.lerp(followTarget,1-Math.exp(-dt*5.5));
 const target=new THREE.Vector3(player.position.x-Math.sin(yaw)*2.75,player.position.y+1.42,player.position.z-Math.cos(yaw)*2.75);
 camera.lookAt(target);camera.rotateX(pitch*.32);rankTag.quaternion.copy(camera.quaternion);
 renderer.render(scene,camera);frames++;if(performance.now()-stamp>1000){document.querySelector('#fps').textContent=frames+' FPS';frames=0;stamp=performance.now();}}
function resizeGame(){const width=Math.max(1,root.clientWidth||document.documentElement.clientWidth||innerWidth);const height=Math.max(1,root.clientHeight||document.documentElement.clientHeight||innerHeight);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';}
addEventListener('resize',resizeGame,{passive:true});
addEventListener('orientationchange',()=>setTimeout(resizeGame,120),{passive:true});
screen.orientation?.addEventListener?.('change',()=>setTimeout(resizeGame,120));
window.visualViewport?.addEventListener?.('resize',resizeGame,{passive:true});

if(welcome){const resume=welcome.querySelector('#resume');if(resume)resume.addEventListener('click',()=>{welcome.style.display='none';});}
animate();
setTimeout(()=>loading.classList.add('done'),900);
setTimeout(()=>loading.remove(),1800);
