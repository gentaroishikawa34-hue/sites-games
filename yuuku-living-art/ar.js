import * as THREE from './vendor/three.module.js';
import {Controller} from './vendor/mindar-image.prod.js';

async function openCamera(){
  if(!isSecureContext)throw Error('HTTPSの公開URLから開いてください。');
  if(!navigator.mediaDevices?.getUserMedia)throw Error('このブラウザではカメラを起動できません。');
  try{return await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}}})}
  catch(e){if(!['OverconstrainedError','NotFoundError'].includes(e.name))throw e}
  return navigator.mediaDevices.getUserMedia({audio:false,video:true});
}
export async function startAR(stage,work,target,painting,signal,found,draw){
  let renderer,controller,stream,texture,mesh;
  const video=document.createElement('video');video.playsInline=true;video.autoplay=true;video.muted=true;
  const scene=new THREE.Scene(),camera=new THREE.Camera();
  function stop(){
    stream?.getTracks().forEach(t=>t.stop());video.pause();video.srcObject=null;
    controller?.dispose();controller?.worker.terminate();renderer?.setAnimationLoop(null);
    texture?.dispose();mesh?.geometry.dispose();mesh?.material.dispose();renderer?.dispose();renderer?.forceContextLoss();
    stage.replaceChildren();
  }
  signal.addEventListener('abort',stop,{once:true});
  const assertOpen=()=>{if(signal.aborted)throw new DOMException('終了しました','AbortError')};
  assertOpen();
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'})}
  catch{throw Error('WebGLを利用できません。ブラウザの設定を確認してください。')}
  stream=await openCamera();
  if(signal.aborted){stream.getTracks().forEach(t=>t.stop());assertOpen()}
  stage.append(video,renderer.domElement);video.srcObject=stream;await video.play();assertOpen();
  const buffer=await fetch(target,{signal}).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).catch(()=>{throw Error('絵画の認識データを読み込めませんでした。')});
  assertOpen();
  const width=video.videoWidth,height=video.videoHeight;
  const matrix=new THREE.Matrix4(),offset=new THREE.Matrix4();
  controller=new Controller({inputWidth:width,inputHeight:height,maxTrack:1,filterMinCF:.001,filterBeta:4,warmupTolerance:2,missTolerance:6,onUpdate(data){
    if(signal.aborted||data.type!=='updateMatrix'||data.targetIndex!==work.targetIndex||!mesh)return;
    const visible=!!data.worldMatrix;if(mesh.visible!==visible)found(visible);
    mesh.visible=visible;if(visible){mesh.matrix.multiplyMatrices(matrix.fromArray(data.worldMatrix),offset);mesh.matrixWorldNeedsUpdate=true}
  }});
  let dims;try{dims=controller.addImageTargetsFromBuffer(buffer).dimensions[work.targetIndex];if(!dims)throw Error()}
  catch{throw Error('認識データを開けません。作品データを確認してください。')}
  controller.interestedTargetIndex=work.targetIndex;
  const [mw,mh]=dims;offset.makeTranslation(mw/2,mh/2,0);
  texture=new THREE.CanvasTexture(painting.canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=THREE.LinearFilter;
  mesh=new THREE.Mesh(new THREE.PlaneGeometry(mw,mh),new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.DoubleSide}));
  mesh.visible=false;mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;scene.add(mesh);

  // Both video and transparent canvas share one intrinsic rectangle and one cover transform.
  function fit(){
    video.width=video.videoWidth;video.height=video.videoHeight;
    const turned=width!==height&&video.width===height&&video.height===width;
    camera.projectionMatrix.fromArray(controller.getProjectionMatrix());
    if(turned){const a=camera.projectionMatrix.elements;[a[0],a[5]]=[a[5],a[0]]}
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const scale=Math.max(stage.clientWidth/video.width,stage.clientHeight/video.height);
    const w=video.width*scale,h=video.height*scale;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.35,1500/Math.max(w,h)));
    renderer.setSize(w,h,false);
    for(const el of [video,renderer.domElement])Object.assign(el.style,{position:'absolute',width:w+'px',height:h+'px',left:(stage.clientWidth-w)/2+'px',top:(stage.clientHeight-h)/2+'px'});
  }
  fit();window.addEventListener('resize',fit,{signal});video.addEventListener('resize',fit,{signal});
  controller.dummyRun(video);controller.processVideo(video);
  let last=0;renderer.setAnimationLoop(now=>{
    if(now-last<30)return;
    if(mesh.visible){draw(Math.min(.09,(now-last)/1000));texture.needsUpdate=true}
    renderer.render(scene,camera);last=now;
  });
}
