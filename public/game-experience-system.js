// E.B. Game Experience System (GES) — single source of truth for runtime feel and rendering.
export function createGameExperienceSystem({THREE,renderer,camera,root,mobile,sun}) {
  const state={mode:'auto',renderScale:mobile?.94:1,fps:0,gait:0,qualityLabel:'AUTOMÁTICA'};
  const cameraLook=new THREE.Vector3();
  let frames=0,windowStart=performance.now(),lastAdjust=windowStart;
  const maxScale=mobile?1:1;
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
  return {state,applyResolution,setMode,cycleMode,getLabel,resize,recordFrame,movementResponse,gaitStep,followCamera,dispose};
}
