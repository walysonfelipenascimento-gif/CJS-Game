// E.B. Game Experience System (GES) — single source of truth for runtime feel and rendering.
export function createGameExperienceSystem({THREE,renderer,camera,root,mobile,sun}) {
  const state={mode:'auto',renderScale:mobile?.99:1,fps:0,gait:0,qualityLabel:'AUTOMÁTICA'};
  const cameraLook=new THREE.Vector3();
  let frames=0,windowStart=performance.now(),lastAdjust=windowStart;
  const maxScale=mobile?.99:1;
  const minScale=mobile?.68:.78;
  const maxDpr=mobile?1.25:1.6;
  const qualityButton=document.querySelector('#quality');

  function applyResolution(force=false) {
    const width=Math.max(1,root.clientWidth||innerWidth);
    const height=Math.max(1,root.clientHeight||innerHeight);
    const dpr=Math.min(window.devicePixelRatio||1,maxDpr)*state.renderScale;
    if(force||Math.abs(renderer.getPixelRatio()-dpr)>.012) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(width,height,false);
    }
    renderer.domElement.style.width='100%';
    renderer.domElement.style.height='100%';
    renderer.domElement.style.imageRendering='auto';
    renderer.domElement.style.filter='none';
  }
  function setMode(mode) {
    state.mode=mode;
    if(mode==='high') state.renderScale=maxScale;
    else if(mode==='economy') state.renderScale=minScale;
    else state.renderScale=mobile?.94:1;
    const shadows=mode==='high'&&!mobile;
    renderer.shadowMap.enabled=shadows;
    if(sun) sun.castShadow=shadows;
    state.qualityLabel=getLabel();
    applyResolution(true);
    if(qualityButton)qualityButton.textContent=state.qualityLabel;
    return state.qualityLabel;
  }
  function getLabel() {
    return state.mode==='auto'?'QUALIDADE: AUTO':state.mode==='high'?'QUALIDADE: ALTA':'QUALIDADE: ECONÔMICA';
  }
  function cycleMode() {
    setMode(state.mode==='auto'?'high':state.mode==='high'?'economy':'auto');
    return state.qualityLabel;
  }
  function resize() { applyResolution(true); }
  function recordFrame(now=performance.now()) {
    frames++;
    const elapsed=now-windowStart;
    if(elapsed<1200)return null;
    const fps=frames*1000/elapsed;
    state.fps=fps;
    frames=0;
    windowStart=now;
    if(state.mode==='auto'&&now-lastAdjust>2200) {
      let next=state.renderScale;
      if(fps<24)next=Math.max(minScale,next-.09);
      else if(fps<34)next=Math.max(minScale,next-.045);
      else if(fps>52)next=Math.min(maxScale,next+.025);
      if(Math.abs(next-state.renderScale)>.005) {
        state.renderScale=next;
        applyResolution(true);
        lastAdjust=now;
      }
    }
    return Math.round(fps);
  }
  function movementResponse(moving,grounded,sprinting=false) {
    if(!grounded)return moving?5.5:2.1;
    return moving?(sprinting?11.5:14.5):19;
  }
  function gaitStep(dt,speed,sprinting,moving,grounded) {
    if(!moving||!grounded)return 0;
    const reference=sprinting?30.5:21.25;
    const cadence=THREE.MathUtils.clamp(speed/reference,.12,1.15);
    state.gait+=dt*(sprinting?10.8:8.4)*cadence;
    return Math.sin(state.gait)*(sprinting?.68:.46);
  }
  function animateCharacter({dt,speed,sprinting,moving,grounded,mode,joints,side=0}) {
    const active=mode==='idle';
    const stride=active?gaitStep(dt,speed,sprinting,moving,grounded):0;
    const idle=grounded&&!moving&&mode==='idle'?Math.sin(performance.now()*.0018)*.018:0;
    const resting=mode==='rest',saluting=mode==='salute',handsup=mode==='handsup',holdingTablet=mode==='tablet';
    const airborne=!grounded;
    const leftArmX=holdingTablet?-.92:saluting?.08:handsup?-2.8:resting?.12:airborne?-.22:-stride*.72+idle;
    const rightArmX=holdingTablet?-.92:saluting?-2.45:handsup?-2.8:resting?.12:airborne?-.22:stride*.72-idle;
    joints.leftLeg.rotation.x=THREE.MathUtils.damp(joints.leftLeg.rotation.x,airborne?-.12:stride,14,dt);
    joints.rightLeg.rotation.x=THREE.MathUtils.damp(joints.rightLeg.rotation.x,airborne?-.12:-stride,14,dt);
    joints.leftArm.rotation.x=THREE.MathUtils.damp(joints.leftArm.rotation.x,leftArmX,12,dt);
    joints.rightArm.rotation.x=THREE.MathUtils.damp(joints.rightArm.rotation.x,rightArmX,12,dt);
    joints.leftForearm.rotation.x=THREE.MathUtils.damp(joints.leftForearm.rotation.x,holdingTablet?-.72:saluting?-.1:handsup?-.12:resting?-.08:airborne?-.3:moving?-.12:0,10,dt);
    joints.rightForearm.rotation.x=THREE.MathUtils.damp(joints.rightForearm.rotation.x,holdingTablet?-.72:saluting?-.25:handsup?-.12:resting?-.08:airborne?-.3:moving?-.12:0,10,dt);
    joints.body.position.y=THREE.MathUtils.damp(joints.body.position.y,grounded&&moving?Math.abs(Math.sin(state.gait*2))*.035:0,12,dt);
    joints.body.rotation.z=THREE.MathUtils.damp(joints.body.rotation.z,moving?-side*.055:0,8,dt);
    state.animation=airborne?'jump':moving?(sprinting?'run':'walk'):mode;
    return stride;
  }
  function followCamera(dt,position,target) {
    camera.position.lerp(position,1-Math.exp(-dt*7.2));
    cameraLook.copy(target);
    camera.lookAt(cameraLook);
  }
  function dispose() {
    renderer.domElement.style.filter='none';
    renderer.domElement.style.imageRendering='auto';
  }
  renderer.domElement.style.filter='none';
  renderer.domElement.style.imageRendering='auto';
  setMode('auto');
  return {state,applyResolution,setMode,cycleMode,getLabel,resize,recordFrame,movementResponse,gaitStep,animateCharacter,followCamera,dispose};
}
