// E.B. Game Experience System — shared Three.js runtime services.
export function createGameExperienceSystem({THREE,renderer,camera,root,mobile}) {
  const state={mode:'auto',renderScale:mobile?.96:1,qualityLabel:'AUTOMÁTICA',fps:0};
  const lookTarget=new THREE.Vector3();
  const desiredCamera=new THREE.Vector3();
  let sampleFrames=0,sampleStart=performance.now(),lastFps=60;
  const maxScale=mobile?.98:1;
  const minScale=mobile?.72:.78;
  const maxDpr=mobile?1.2:1.5;

  function applyResolution(force=false) {
    const width=Math.max(1,root.clientWidth||innerWidth);
    const height=Math.max(1,root.clientHeight||innerHeight);
    const dpr=Math.min(window.devicePixelRatio||1,maxDpr)*state.renderScale;
    if(force||Math.abs(renderer.getPixelRatio()-dpr)>.015) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(width,height,false);
      renderer.domElement.style.width='100%';
      renderer.domElement.style.height='100%';
    }
  }
  function setMode(mode) {
    state.mode=mode;
    if(mode==='high') {
      state.renderScale=maxScale;
      renderer.shadowMap.enabled=!mobile;
    } else if(mode==='economy') {
      state.renderScale=minScale;
      renderer.shadowMap.enabled=false;
    } else {
      state.renderScale=mobile?.96:1;
      renderer.shadowMap.enabled=!mobile;
    }
    applyResolution(true);
    return getLabel();
  }
  function getLabel() {
    if(state.mode==='auto')return 'QUALIDADE: AUTO';
    return state.mode==='high'?'QUALIDADE: ALTA':'QUALIDADE: ECONÔMICA';
  }
  function cycleMode() {
    const next=state.mode==='auto'?'high':state.mode==='high'?'economy':'auto';
    setMode(next);
    return getLabel();
  }
  function resize() { applyResolution(true); }
  function recordFrame(now=performance.now()) {
    sampleFrames++;
    const elapsed=now-sampleStart;
    if(elapsed<1500)return null;
    const fps=sampleFrames*1000/elapsed;
    state.fps=fps;
    lastFps=fps;
    sampleFrames=0;
    sampleStart=now;
    if(state.mode==='auto') {
      if(fps<27&&state.renderScale>minScale) {
        state.renderScale=Math.max(minScale,state.renderScale-.07);
        applyResolution(true);
      } else if(fps>49&&state.renderScale<maxScale) {
        state.renderScale=Math.min(maxScale,state.renderScale+.035);
        applyResolution(true);
      }
    }
    return Math.round(fps);
  }
  function followCamera(dt,position,target) {
    desiredCamera.copy(position);
    camera.position.lerp(desiredCamera,1-Math.exp(-dt*7.5));
    lookTarget.copy(target);
    camera.lookAt(lookTarget);
  }
  function movementResponse(moving,grounded) {
    if(!grounded)return moving?6.5:2.4;
    return moving?18:22;
  }
  function gaitStep(dt,speed,sprinting,moving,grounded) {
    if(!moving||!grounded)return 0;
    const cadence=THREE.MathUtils.clamp(speed/(sprinting?30.5:21.25),.18,1.25);
    state.gait=(state.gait||0)+dt*(sprinting?10.5:8.2)*cadence;
    return Math.sin(state.gait)*(sprinting?.66:.46);
  }
  function dispose() {
    renderer.domElement.style.imageRendering='auto';
  }

  renderer.domElement.style.imageRendering='auto';
  renderer.domElement.style.filter='none';
  setMode('auto');
  return {state,applyResolution,setMode,cycleMode,getLabel,resize,recordFrame,followCamera,movementResponse,gaitStep,dispose};
}
