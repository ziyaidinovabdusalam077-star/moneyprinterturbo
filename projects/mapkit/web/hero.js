// 3D character drawn as a flat cartoon on top of the map. Files come from hero.sh; a film calls HERO.load() before boot (FILM setup) and HERO.draw() in a shot's fn.
const HERO=(()=>{
  const SZ=900,FIT=1.62; // render canvas; FIT = canvas height in character heights
  let T3,ren,sc,cam3,root,mix,act={},bones={},hgt=1,stride=1,sil,sx,shd,hx;
  async function load(name='Rogue',o={}){
    T3=await import('three');const{GLTFLoader}=await import('/data/three/examples/jsm/loaders/GLTFLoader.js');
    ren=new T3.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});ren.setSize(SZ,SZ,false);ren.setClearColor(0,0);
    const gm=new T3.DataTexture(new Uint8Array([120,120,120,255,205,205,205,255,255,255,255,255]),3,1);gm.minFilter=gm.magFilter=T3.NearestFilter;gm.needsUpdate=true;
    const toon=(m)=>new T3.MeshToonMaterial({map:m.map||null,color:m.color,gradientMap:gm});
    const gl_=await new GLTFLoader().loadAsync(`/data/hero/${name}.glb`);root=gl_.scene;sc=new T3.Scene();sc.add(root);
    const keep=new RegExp(`^${name.split('_')[0]}_`),hide=o.hide||/Cape/;
    root.traverse(n=>{if(n.isBone||n.type=='Bone')bones[n.name]=n;if(!n.isMesh)return;n.frustumCulled=false;const id=n.name+' '+(n.parent?.name||'');if(!keep.test(n.name)&&!keep.test(n.parent?.name||'')||hide.test(id)){n.visible=false;return}n.material=toon(n.material)});
    sc.add(new T3.HemisphereLight(0xffffff,0x9fb4c8,1.5));const d=new T3.DirectionalLight(0xfff4e0,2.4);d.position.set(-3,5,4);sc.add(d);
    mix=new T3.AnimationMixer(root);for(const c of gl_.animations)act[c.name]=c;
    pose([['Idle',0,1]]);const b=new T3.Box3;root.traverseVisible(n=>{if(n.isMesh){n.isSkinnedMesh&&n.computeBoundingBox();b.expandByObject(n,true)}});hgt=b.max.y;
    if(o.pack!==false)backpack(toon);
    const h=hgt*FIT/2;cam3=new T3.OrthographicCamera(-h,h,h,-h,.1,60);
    sil=document.createElement('canvas');sil.width=sil.height=SZ;sx=sil.getContext('2d');shd=document.createElement('canvas');shd.width=shd.height=SZ;hx=shd.getContext('2d');
    // step length of a walk or run clip, so that the feet do not slide
    for(const c of['Walking_A','Running_A']){let lo=9,hi=-9;for(let i=0;i<24;i++){pose([[c,i/24*act[c].duration,1]]);const p=(bones.footl||bones.footr).getWorldPosition(new T3.Vector3);lo=Math.min(lo,p.z);hi=Math.max(hi,p.z)}act[c].stride=(hi-lo)*2*(c[0]=='R'?1.35:1)/hgt}
  }
  function backpack(toon){const g3=new T3.Group,box=(w,h,d,c,x,y,z)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d,2,2,2),toon({color:new T3.Color(c)}));m.position.set(x,y,z);g3.add(m)};const u=hgt/10;
    box(3*u,3.1*u,1.5*u,'#d9552f',0,0,0);box(2.2*u,1.3*u,.6*u,'#f2a33c',0,-.6*u,-1*u);box(3.1*u,.5*u,1.6*u,'#a83c20',0,1.2*u,0);
    const r=new T3.Mesh(new T3.CylinderGeometry(.55*u,.55*u,3.6*u,14),toon({color:new T3.Color('#4f8fa8')}));r.rotation.z=Math.PI/2;r.position.set(0,2.05*u,0);g3.add(r);
    const c=bones.chest||bones.spine;sc.add(g3);root.updateMatrixWorld(true);const p=c.getWorldPosition(new T3.Vector3);g3.position.set(0,p.y+.55*u,p.z-2.3*u);g3.updateMatrixWorld(true);c.attach(g3)}
  // list of [clip, clip time, weight]
  function pose(L){mix.stopAllAction();for(const[n,t,w]of L){if(w<=0)continue;const a=mix.clipAction(act[n]);a.reset();a.setEffectiveWeight(w);a.play();a.time=0;const d=act[n].duration;a.time=/^(Walk|Run|Idle|Cheer|Unarmed_Idle)/.test(n)?((t%d)+d)%d:Math.min(Math.max(t,0),d-1e-3)}mix.update(0);root.updateMatrixWorld(true)}
  const phase=(clip,px,h)=>px/(h*act[clip].stride)*act[clip].duration;
  function aim(b,child,dir,w){if(w<=0||!b||!child)return;const a=b.getWorldPosition(new T3.Vector3),c=child.getWorldPosition(new T3.Vector3).sub(a).normalize(),q=new T3.Quaternion().setFromUnitVectors(c,dir);q.slerp(new T3.Quaternion,1-w);
    const wq=b.getWorldQuaternion(new T3.Quaternion).premultiply(q),pq=b.parent.getWorldQuaternion(new T3.Quaternion).invert();b.quaternion.copy(pq.multiply(wq));b.updateMatrixWorld(true)}
  // feet at (x,y), h px tall. o: clips, yaw (deg, 0 = to the viewer, 90 = to the right), tilt, point {x,y,w} in screen px, a
  function draw(x,y,h,o){const a=o.a??1;if(a<=0)return;
    root.rotation.y=(o.yaw||0)*Math.PI/180;pose(o.clips);
    const el=(o.tilt??14)*Math.PI/180,mid=hgt*.62;cam3.position.set(0,mid+20*Math.sin(el),20*Math.cos(el));cam3.lookAt(0,mid,0);cam3.updateMatrixWorld(true);
    const k=h*FIT/SZ,fy=SZ/2+mid*Math.cos(el)/(hgt*FIT)*SZ; // canvas y of the ground point
    if(o.point&&o.point.w>0){const s=o.point.arm||'r',sh=bones['upperarm'+s].getWorldPosition(new T3.Vector3).project(cam3),px=x+sh.x*SZ/2*k,py=y+(SZ/2-sh.y*SZ/2-fy)*k,d=new T3.Vector3(o.point.x-px,-(o.point.y-py),0).normalize().multiplyScalar(1).add(new T3.Vector3(0,0,.25)).normalize();
      aim(bones['upperarm'+s],bones['lowerarm'+s],d,o.point.w);aim(bones['lowerarm'+s],bones['wrist'+s]||bones['hand'+s],d,o.point.w)}
    if(o.sq){root.scale.set(1/Math.sqrt(o.sq),o.sq,1/Math.sqrt(o.sq))}else root.scale.set(1,1,1);root.updateMatrixWorld(true);
    ren.render(sc,cam3);const src=ren.domElement;
    sx.globalCompositeOperation='source-over';sx.clearRect(0,0,SZ,SZ);sx.drawImage(src,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle=C.ink;sx.fillRect(0,0,SZ,SZ);
    hx.clearRect(0,0,SZ,SZ);hx.filter='blur(9px)';hx.drawImage(sil,0,0);hx.filter='none';
    const lift=o.lift||0,D=SZ*k;
    g.save();g.globalAlpha*=.6*a*(1-clamp(lift/(h*2.5)));g.transform(1,0,-.75,-.30,x,y);g.drawImage(shd,-D/2,-fy*k,D,D);g.restore(); // cast shadow, light from the upper left like the relief
    g.save();g.globalAlpha*=a;const X=x-D/2,Y=y-lift-fy*k,ow=Math.max(3,h*.014);
    for(let i=0;i<16;i++){const q=i/16*Math.PI*2;g.drawImage(sil,X+Math.cos(q)*ow,Y+Math.sin(q)*ow,D,D)}
    g.drawImage(src,X,Y,D,D);g.restore()}
  return{load,draw,phase,act,bones:()=>Object.keys(bones),info:()=>({hgt,w:act.Walking_A.stride,r:act.Running_A.stride})}})();
