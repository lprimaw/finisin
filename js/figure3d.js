/* Finisin — figur 3D (three.js r128 + model Xbot dari contoh three.js) */
const FRONT=new Set(['side','adduct','copen']);
const G3={ready:false,loading:false};
const THREE_URLS=['https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'];
const MODEL_URL=(window.FINISIN_CONFIG&&FINISIN_CONFIG.modelUrl)||'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Xbot.glb';
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
G3.load=async function(){if(G3.loading||G3.ready)return;G3.loading=true;try{if(!window.THREE)await loadScript(THREE_URLS[0]);if(!THREE.GLTFLoader)await loadScript(THREE_URLS[1]);initG3()}catch(e){console.log('3d off',e)}};
function initG3(){if(!window.THREE||!THREE.GLTFLoader)return;try{
 const T=THREE,W=360,H=264;
 const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(26,W/H,.05,200);
 S.add(new T.HemisphereLight(0xfff6ee,0x6b5a50,.75));
 const key=new T.DirectionalLight(0xffffff,1.25);key.position.set(2.5,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0005;
 Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-1.5,near:.5,far:20});S.add(key);
 const rim=new T.DirectionalLight(0xffd9c4,.7);rim.position.set(-3,2.5,-3);S.add(rim);
 const fill=new T.DirectionalLight(0xdfe8ff,.25);fill.position.set(-2,1,4);S.add(fill);
 const floor=new T.Mesh(new T.CircleGeometry(6,48),new T.ShadowMaterial({opacity:.2}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
 const WOOD=new T.MeshStandardMaterial({color:0xc8b49a,roughness:.7}),WALLM=new T.MeshStandardMaterial({color:0xe7e2d9,roughness:.9}),DARK=new T.MeshStandardMaterial({color:0x2f3238,roughness:.5});
 const props=new T.Group();S.add(props);
 let model,B={},rest=new Map(),K=1;
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 new T.GLTFLoader().load(MODEL_URL,g=>{
  model=g.scene;S.add(model);
  const SK=new T.Color(0xb98058).convertSRGBToLinear(),SH=new T.Color(0x24272e).convertSRGBToLinear();
  model.updateMatrixWorld(true);const bones={};model.traverse(o=>{if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o});
  const hy=bones.Hips.getWorldPosition(V()).y,ky=bones.LeftLeg.getWorldPosition(V()).y,top=hy+(hy-ky)*.12,bot=hy-(hy-ky)*.58;
  model.traverse(o=>{
   if(o.isBone){const n=o.name.replace(/^mixamorig:?/,'');B[n]=o;rest.set(o,o.quaternion.clone())}
   if(o.isSkinnedMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
    const g2=o.geometry,pos=g2.attributes.position,vv=V();
    const col=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){vv.fromBufferAttribute(pos,i);
     const c=(vv.y<top&&vv.y>bot)?SH:SK;col.set([c.r,c.g,c.b],i*3)}
    g2.setAttribute('color',new T.BufferAttribute(col,3));
    o.material=new T.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.55,metalness:0})}});
  model.updateMatrixWorld(true);
  const wp=b=>b.getWorldPosition(V());
  K=(wp(B.LeftUpLeg).distanceTo(wp(B.LeftLeg))+wp(B.LeftLeg).distanceTo(wp(B.LeftFoot)))/49;
  G3.ready=true},undefined,e=>console.log('model',e));
 const up=V(0,1,0),q=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4(),m2=new T.Matrix4();
 const d2=(qq,a,b)=>V(qq[b][0]-qq[a][0],-(qq[b][1]-qq[a][1]),0).normalize();
 const P3=p=>V((p[0]-100)*K,(123-p[1])*K,0);
 function setWorldQuat(bone,wq){bone.parent.getWorldQuaternion(q2);bone.quaternion.copy(q2.invert().multiply(wq));bone.updateMatrixWorld(true)}
 function aim(bone,child,dir){const a=bone.getWorldPosition(V()),c=child.getWorldPosition(V());const cur=c.sub(a).normalize();
  q.setFromUnitVectors(cur,dir);bone.getWorldQuaternion(q2);setWorldQuat(bone,q.clone().multiply(q2))}
 let propKey=null;const ANCH={incline:['RightHand','wL'],trow:['RightHand','wL'],trowL:['RightHand','wL'],towel:['RightHand','wL'],calf:['RightHand','wL'],calf1:['RightHand','wL'],rdlwall:['LeftHand','wR'],bulg:['LeftFoot','aR'],stepup:['RightFoot','aL'],stepknee:['RightFoot','aL'],copen:['LeftFoot','aR'],thrust:['Spine2','s']};
 function setProps(k){if(propKey===k)return;propKey=k;while(props.children.length){props.children.pop().geometry.dispose()}
  for(const m of (ANIM[k].x||'').matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*fill="var\(--(\w+)\)"/g)){
   const [ ,X,Y,Wd,Hd]=m.map(Number);const tall=Hd>60,d=tall?70:m[5]==='mute'?6:(Wd>60?48:36);
   const b=new T.Mesh(new T.BoxGeometry(Wd*K,Hd*K,d*K),m[5]==='mute'?DARK:tall?WALLM:WOOD);
   b.position.set((X+Wd/2-100)*K,(123-Y-Hd/2)*K,(tall?-10:m[5]==='mute'?14:0)*K);b.castShadow=b.receiveShadow=true;props.add(b)}
  props.position.set(0,0,0);const an=ANCH[k];if(an){pose(k,ANIM[k].f[0]);const bp=B[an[0]].getWorldPosition(V()),dp=P3(ANIM[k].f[0][an[1]]);
   const tall=/height="117"/.test(ANIM[k].x||'');props.position.set(bp.x-dp.x,tall?0:Math.max(-dp.y,bp.y-dp.y-(an[0].includes('Foot')?.06:an[0]==='Spine2'?.09:.03)),0)}}
 function pose(k,qq){
  for(const [b,r] of rest)b.quaternion.copy(r);
  model.position.set(0,0,0);model.updateMatrixWorld(true);
  const fr=FRONT.has(k);const U=d2(qq,'p','s');const F=fr?V(0,0,1):V(U.y,-U.x,0);const Rr=V().crossVectors(F,U).normalize();F.crossVectors(U,Rr);
  m1.makeBasis(Rr,U,F);m2.makeBasis(V(-1,0,0),V(0,1,0),V(0,0,1));const hq=new T.Quaternion().setFromRotationMatrix(m1.multiply(m2.transpose()));
  setWorldQuat(B.Hips,hq);
  const hp=B.Hips.getWorldPosition(V()),tp=P3(qq.p);model.position.add(tp.sub(hp));model.updateMatrixWorld(true);
  aim(B.Neck,B.Head,d2(qq,'s','h'));
  const side=fr?{Right:'L',Left:'R'}:{Right:'L',Left:'R'};
  for(const S0 of ['Left','Right']){const sd=side[S0];
   aim(B[S0+'Arm'],B[S0+'ForeArm'],d2(qq,'s','e'+sd));aim(B[S0+'ForeArm'],B[S0+'Hand'],d2(qq,'e'+sd,'w'+sd));
   aim(B[S0+'UpLeg'],B[S0+'Leg'],d2(qq,'p','k'+sd));aim(B[S0+'Leg'],B[S0+'Foot'],d2(qq,'k'+sd,'a'+sd));
   aim(B[S0+'Foot'],B[S0+'ToeBase'],d2(qq,'a'+sd,'t'+sd))}
  let lo=1e9;const pads={LeftHand:.03,RightHand:.03,LeftToeBase:.025,RightToeBase:.025,LeftFoot:.07,RightFoot:.07,LeftLeg:.055,RightLeg:.055,Hips:.09,Spine2:.11,Head:.1,LeftForeArm:.04,RightForeArm:.04};
  for(const n in pads)lo=Math.min(lo,B[n].getWorldPosition(V()).y-pads[n]);
  let my=0;for(const j in qq)my=Math.max(my,qq[j][1]);
  model.position.y+=(123-Math.min(my,123))*K-lo;model.updateMatrixWorld(true);
 }
 const LEN=new Map();const len=(a,b)=>{if(!LEN.has(a))LEN.set(a,a.getWorldPosition(V()).distanceTo(b.getWorldPosition(V())));return LEN.get(a)};
 function ik(up_,mid,end,tgt2,pole2,root2,lift){
  const A=up_.getWorldPosition(V());const L1=len(up_,mid),L2=len(mid,end);
  const T3=P3(tgt2);T3.y+=lift;T3.z=A.z;const Pl=P3(pole2).sub(P3(root2));
  const v=T3.clone().sub(A);let d=v.length();const dir=v.normalize();d=Math.min(Math.max(d,Math.abs(L1-L2)+1e-3),L1+L2-1e-4);
  const a=(L1*L1-L2*L2+d*d)/(2*d),hh=Math.sqrt(Math.max(0,L1*L1-a*a));
  const n=Pl.sub(dir.clone().multiplyScalar(Pl.dot(dir)));if(n.lengthSq()<1e-8)n.set(dir.y,-dir.x,0);n.normalize();
  const E=A.clone().addScaledVector(dir,a).addScaledVector(n,hh);const Tt=A.clone().addScaledVector(dir,d);
  aim(up_,mid,E.clone().sub(A).normalize());aim(mid,end,Tt.sub(mid.getWorldPosition(V())).normalize())}
 function frame(k){const f=ANIM[k].f;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const qq of f)for(const j in qq){x0=Math.min(x0,qq[j][0]);x1=Math.max(x1,qq[j][0]);y0=Math.min(y0,qq[j][1]);y1=Math.max(y1,qq[j][1])}
  const x=ANIM[k].x||'';for(const m of x.matchAll(/x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)){const [ ,a,b,c]=m.map(Number);x0=Math.min(x0,a);x1=Math.max(x1,a+c);y0=Math.min(y0,Math.max(b,0))}
  const cx=((x0+x1)/2-100)*K,cy=(123-(y0+y1)/2)*K,span=Math.max(x1-x0+34,(y1-y0+34)*W/H)*K;const dist=span/2/Math.tan(13*Math.PI/180)/(W/H)*.92;
  const tall=/height="117"/.test(x);cam.position.set(cx+(tall?-.5:.5)*dist,cy+dist*.18,dist*.85);cam.lookAt(cx,cy-2*K,0)}
 G3.render=(k,qq,canvas)=>{if(!G3.ready)return;setProps(k);pose(k,qq);frame(k);R.render(S,cam);const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(R.domElement,0,0,canvas.width,canvas.height)};
}catch(e){console.log('3d off',e)}}
