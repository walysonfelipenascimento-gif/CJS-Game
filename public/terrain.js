import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const loading=document.querySelector('#loading');
const welcome=document.querySelector('#welcome');
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
root.prepend(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9aabb0);
scene.fog=new THREE.FogExp2(0x9aabb0,0.009);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,420);
camera.position.set(0,2.2,12);
const hemi=new THREE.HemisphereLight(0xd9e9ef,0x263a20,1.65);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe6b5,3.1);sun.position.set(-55,85,-35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-75;sun.shadow.camera.right=75;sun.shadow.camera.top=75;sun.shadow.camera.bottom=-75;scene.add(sun);
const fill=new THREE.DirectionalLight(0x9fc4d0,.65);fill.position.set(45,28,35);scene.add(fill);

function heightAt(x,z){return Math.sin(x*.075)*1.5+Math.cos(z*.065)*1.15+Math.sin((x+z)*.035)*2.2+Math.cos(x*.018-z*.027)*2.4;}
const terrainGeo=new THREE.PlaneGeometry(190,190,150,150);terrainGeo.rotateX(-Math.PI/2);
const pos=terrainGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,heightAt(x,z));}
terrainGeo.computeVertexNormals();
const terrainMat=new THREE.MeshStandardMaterial({color:0x536b38,roughness:1,metalness:0});
const ground=new THREE.Mesh(terrainGeo,terrainMat);ground.receiveShadow=true;scene.add(ground);

// Layered forest floor: thousands of instanced blades keep the scene lightweight.
const bladeGeo=new THREE.ConeGeometry(.075,.62,3);bladeGeo.translate(0,.31,0);
const grassMat=new THREE.MeshStandardMaterial({color:0x789343,roughness:1,side:THREE.DoubleSide});
const grass=new THREE.InstancedMesh(bladeGeo,grassMat,9500);grass.receiveShadow=true;
const dummy=new THREE.Object3D();let seed=7341;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
for(let i=0;i<9500;i++){const x=(rand()-.5)*175,z=(rand()-.5)*175;const s=.45+rand()*.9;dummy.position.set(x,heightAt(x,z)+.02,z);dummy.rotation.set((rand()-.5)*.12,rand()*Math.PI*2,(rand()-.5)*.12);dummy.scale.set(s,s,s);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);}scene.add(grass);

// Tropical trees: layered trunks, crowns and fern-like canopy silhouettes.
const trunkGeo=new THREE.CylinderGeometry(.22,.48,7,7);
const trunkMat=new THREE.MeshStandardMaterial({color:0x493a29,roughness:1});
const crownGeo=new THREE.SphereGeometry(1,7,6);
const leafMats=[0x24442b,0x315735,0x3d6137,0x1b3828].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const trees=new THREE.Group();scene.add(trees);
const treeObstacles=[];
for(let i=0;i<145;i++){
 let x=(rand()-.5)*175,z=(rand()-.5)*175;if(Math.hypot(x,z)<13){x+=x<0?-18:18;z+=z<0?-15:15;}
 const y=heightAt(x,z),h=5+rand()*8;
 treeObstacles.push({x,z,radius:1.05});
 const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.set(x,y+h/2,z);trunk.scale.set(.65+rand()*.7,h/7,.65+rand()*.7);trunk.castShadow=true;trees.add(trunk);
 for(let j=0;j<4;j++){const crown=new THREE.Mesh(crownGeo,leafMats[Math.floor(rand()*leafMats.length)]);crown.position.set(x+(rand()-.5)*4,y+h*.72+(rand()-.5)*3,z+(rand()-.5)*4);const r=2.4+rand()*3.4;crown.scale.set(r*.95,r*.62,r);crown.castShadow=true;trees.add(crown);}
}
// Fern clusters around the forest floor.
const fernGeo=new THREE.BufferGeometry();const fernVerts=[];
for(let j=0;j<7;j++){const a=j/7*Math.PI*2;fernVerts.push(0,0,0,Math.cos(a)*1.15,.75+rand()*.5,Math.sin(a)*1.15);}
fernGeo.setAttribute('position',new THREE.Float32BufferAttribute(fernVerts,3));fernGeo.setIndex([0,1,2,0,3,4,0,5,6,0,7,8,0,9,10,0,11,12,0,13,14]);fernGeo.computeVertexNormals();
const fernMat=new THREE.MeshStandardMaterial({color:0x38633b,side:THREE.DoubleSide,roughness:1});
for(let i=0;i<180;i++){const x=(rand()-.5)*170,z=(rand()-.5)*170;const f=new THREE.Mesh(fernGeo,fernMat);f.position.set(x,heightAt(x,z),z);f.rotation.y=rand()*6.28;f.scale.setScalar(.6+rand()*.9);scene.add(f);}

// Third-person player character: a simple, readable field-uniform model.
const player=new THREE.Group();scene.add(player);
const uniform=new THREE.MeshStandardMaterial({color:0x46583b,roughness:.95});
const darkUniform=new THREE.MeshStandardMaterial({color:0x29382a,roughness:1});
const skin=new THREE.MeshStandardMaterial({color:0xb98b68,roughness:.9});
const helmetMat=new THREE.MeshStandardMaterial({color:0x344b34,roughness:.8});
const bootMat=new THREE.MeshStandardMaterial({color:0x252923,roughness:1});
function part(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const torso=part(player,new THREE.BoxGeometry(.78,.9,.38),uniform,0,1.42,0);
part(player,new THREE.BoxGeometry(.82,.16,.4),darkUniform,0,1.04,0);
part(player,new THREE.BoxGeometry(.43,.5,.25),darkUniform,0,1.42,.29,.85,1,.6); // field pack
part(player,new THREE.SphereGeometry(.23,12,10),skin,0,2.08,0,1,.98,.92);
part(player,new THREE.SphereGeometry(.255,12,8),helmetMat,0,2.19,0,1,.58,1);
part(player,new THREE.BoxGeometry(.5,.055,.28),helmetMat,0,2.12,-.015);
const leftArm=new THREE.Group();leftArm.position.set(-.49,1.78,0);player.add(leftArm);
part(leftArm,new THREE.CylinderGeometry(.115,.13,.57,8),uniform,0,-.27,0);
part(leftArm,new THREE.SphereGeometry(.12,8,8),skin,0,-.58,0);
const rightArm=new THREE.Group();rightArm.position.set(.49,1.78,0);player.add(rightArm);
part(rightArm,new THREE.CylinderGeometry(.115,.13,.57,8),uniform,0,-.27,0);
part(rightArm,new THREE.SphereGeometry(.12,8,8),skin,0,-.58,0);
const leftLeg=new THREE.Group();leftLeg.position.set(-.21,1.02,0);player.add(leftLeg);
part(leftLeg,new THREE.CylinderGeometry(.14,.12,.68,8),uniform,0,-.34,0);
part(leftLeg,new THREE.BoxGeometry(.25,.15,.39),bootMat,0,-.72,-.08);
const rightLeg=new THREE.Group();rightLeg.position.set(.21,1.02,0);player.add(rightLeg);
part(rightLeg,new THREE.CylinderGeometry(.14,.12,.68,8),uniform,0,-.34,0);
part(rightLeg,new THREE.BoxGeometry(.25,.15,.39),bootMat,0,-.72,-.08);
player.position.set(0,heightAt(0,12),12);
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
let yaw=0,pitch=-.08,dragging=false,lastX=0,lastY=0,lookMode=false;
const isTouch=matchMedia('(pointer:coarse)').matches;
renderer.domElement.addEventListener('click',()=>{if(!isTouch&&welcome.style.display==='none')renderer.domElement.requestPointerLock?.();});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch-=e.movementY*.0018;pitch=Math.max(-1.05,Math.min(1.05,pitch));}});
renderer.domElement.addEventListener('pointerdown',e=>{if(!isTouch||lookMode){dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.004;pitch-=dy*.003;pitch=Math.max(-1.05,Math.min(1.05,pitch));});
renderer.domElement.addEventListener('pointerup',()=>dragging=false);
document.querySelector('#look-toggle').addEventListener('click',()=>{lookMode=!lookMode;document.querySelector('#look-toggle').textContent=lookMode?'OLHANDO':'OLHAR';});
document.querySelectorAll('[data-move]').forEach(b=>{const k={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}[b.dataset.move];b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;b.setPointerCapture?.(e.pointerId);});['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});
const jumpButton=document.querySelector('#jump');
function jump(){if(grounded){verticalVelocity=jumpSpeed;grounded=false;}}
if(jumpButton)jumpButton.addEventListener('pointerdown',e=>{e.preventDefault();jump();});
const clock=new THREE.Clock();let quality=true,frames=0,stamp=performance.now();
document.querySelector('#quality').addEventListener('click',()=>{quality=!quality;renderer.setPixelRatio(Math.min(devicePixelRatio,quality?1.65:1));sun.castShadow=quality;document.querySelector('#quality').textContent='QUALIDADE: '+(quality?'ALTA':'ECONÔMICA');});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
 const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 const moving=forward!==0||side!==0;
 if(keys.Space)jump();
 let inputX=(-Math.sin(yaw)*forward+Math.cos(yaw)*side);
 let inputZ=(-Math.cos(yaw)*forward-Math.sin(yaw)*side);
 const inputLength=Math.hypot(inputX,inputZ);if(inputLength>1){inputX/=inputLength;inputZ/=inputLength;}
 const maxSpeed=4.6,acceleration=moving?16:21;
 horizontalVelocity.x=THREE.MathUtils.damp(horizontalVelocity.x,inputX*maxSpeed,acceleration,dt);
 horizontalVelocity.y=THREE.MathUtils.damp(horizontalVelocity.y,inputZ*maxSpeed,acceleration,dt);
 let nextX=THREE.MathUtils.clamp(player.position.x+horizontalVelocity.x*dt,-88,88);
 let nextZ=THREE.MathUtils.clamp(player.position.z+horizontalVelocity.y*dt,-88,88);
 for(const obstacle of treeObstacles){const dx=nextX-obstacle.x,dz=nextZ-obstacle.z,min=playerRadius+obstacle.radius,d=Math.hypot(dx,dz);if(d<min&&d>.0001){nextX=obstacle.x+dx/d*min;nextZ=obstacle.z+dz/d*min;}}
 player.position.x=nextX;player.position.z=nextZ;
 const groundY=heightAt(player.position.x,player.position.z);
 verticalVelocity-=gravity*dt;player.position.y+=verticalVelocity*dt;
 if(player.position.y<=groundY){player.position.y=groundY;verticalVelocity=0;grounded=true;}else grounded=false;
 if(moving){player.rotation.y=Math.atan2(inputX,-inputZ);const swing=grounded?Math.sin(performance.now()*.010)*.48:0;leftLeg.rotation.x=swing;rightLeg.rotation.x=-swing;leftArm.rotation.x=-swing*.65;rightArm.rotation.x=swing*.65;}
 else{leftLeg.rotation.x=THREE.MathUtils.damp(leftLeg.rotation.x,0,10,dt);rightLeg.rotation.x=THREE.MathUtils.damp(rightLeg.rotation.x,0,10,dt);leftArm.rotation.x=THREE.MathUtils.damp(leftArm.rotation.x,0,10,dt);rightArm.rotation.x=THREE.MathUtils.damp(rightArm.rotation.x,0,10,dt);}
 cameraOffset.set(Math.sin(yaw)*7,4.1,Math.cos(yaw)*7);
 followTarget.set(player.position.x+cameraOffset.x,player.position.y+cameraOffset.y,player.position.z+cameraOffset.z);
 camera.position.lerp(followTarget,1-Math.pow(.001,dt));
 const target=new THREE.Vector3(player.position.x,player.position.y+1.45,player.position.z);
 camera.lookAt(target);camera.rotateX(pitch*.45);
 renderer.render(scene,camera);frames++;if(performance.now()-stamp>1000){document.querySelector('#fps').textContent=frames+' FPS';frames=0;stamp=performance.now();}}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
if(welcome){const resume=welcome.querySelector('#resume');if(resume)resume.addEventListener('click',()=>{welcome.style.display='none';});}
animate();
setTimeout(()=>loading.classList.add('done'),900);
setTimeout(()=>loading.remove(),1800);
