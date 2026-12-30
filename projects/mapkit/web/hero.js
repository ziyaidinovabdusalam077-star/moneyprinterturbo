// 3D characters drawn as flat cartoons on top of the map. Files come from hero.sh. A film sets window.HERO_USE:
//   ['Rogue']  one character, drawn with HERO.draw(...)
//   {G:{model:'Rogue',hue:[90,190,0],hat:'mountie'},J:{model:'Barbarian',hat:'horns'}}  a cast, drawn with HERO.cast.G.draw(...)
const HERO=(()=>{
  const SZ=900,FIT=1.62; // render canvas; FIT = canvas height in character heights
  const cv_=()=>{const c=document.createElement('canvas');c.width=c.height=SZ;return[c,c.getContext('2d')]};
  let T3,GL_,ren,gm;const[sil,sx]=cv_(),[shd,hx]=cv_(),me={cast:{}};
  const toon=m=>new T3.MeshToonMaterial({map:m.map||null,color:m.color,gradientMap:gm});
  async function base(){if(T3)return;T3=await import('three');GL_=(await import('/data/three/examples/jsm/loaders/GLTFLoader.js')).GLTFLoader;
    ren=new T3.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});ren.setSize(SZ,SZ,false);ren.setClearColor(0,0);
    gm=new T3.DataTexture(new Uint8Array([120,120,120,255,205,205,205,255,255,255,255,255]),3,1);gm.minFilter=gm.magFilter=T3.NearestFilter;gm.needsUpdate=true}
  // o: hue [from,to,new] recolours part of the texture, hat 'mountie' | 'horns', pack (false = no backpack), tache (moustache colour), hide (regexp of parts), mouth
  async function make(name,o={}){await base();
    const act={},bones={},sc=new T3.Scene();let hgt=1,head,mouth;
    const gl_=await new GL_().loadAsync(`/data/hero/${name}.glb`),root=gl_.scene;sc.add(root);
    const keep=new RegExp(`^${name.split('_')[0]}_`),hide=o.hide||/Cape/;
    if(o.hue){let m0;root.traverse(n=>{if(n.isMesh&&n.material.map)m0??=n.material.map});const im=m0.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),q=d.data,[a,b,h]=o.hue,k=new T3.Color,s={};
      for(let i=0;i<q.length;i+=4){k.setRGB(q[i]/255,q[i+1]/255,q[i+2]/255);k.getHSL(s,T3.LinearSRGBColorSpace);const H_=s.h*360;if(H_>a&&H_<b&&s.s>.15){k.setHSL(h/360,Math.min(1,s.s*(o.sat||1)),s.l*(o.lum||1),T3.LinearSRGBColorSpace);q[i]=k.r*255;q[i+1]=k.g*255;q[i+2]=k.b*255}}
      x.putImageData(d,0,0);const t=new T3.CanvasTexture(c);t.flipY=m0.flipY;t.colorSpace=m0.colorSpace;t.wrapS=m0.wrapS;t.wrapT=m0.wrapT;root.traverse(n=>{if(n.isMesh)n.material=Object.assign(n.material.clone(),{map:t})})}
    root.traverse(n=>{if(n.isBone)bones[n.name]=n;if(!n.isMesh)return;n.frustumCulled=false;const id=n.name+' '+(n.parent?.name||'');if(!keep.test(n.name)&&!keep.test(n.parent?.name||'')||hide.test(id)){n.visible=false;return}if(/_Head/.test(id))head=n;n.material=toon(n.material)});
    sc.add(new T3.HemisphereLight(0xffffff,0x9fb4c8,1.5));const d=new T3.DirectionalLight(0xfff4e0,2.4);d.position.set(-3,5,4);sc.add(d);
    const mix=new T3.AnimationMixer(root);for(const c of gl_.animations)act[c.name]=c;
    // list of [clip, clip time, weight]
    function pose(L){mix.stopAllAction();for(const[n,t,w]of L){if(w<=0)continue;const a=mix.clipAction(act[n]);a.reset();a.setEffectiveWeight(w);a.play();const d=act[n].duration;a.time=/^(Walk|Run|Idle|Cheer|Unarmed_Idle|Sit_Floor_Idle|Jump_Idle|Lie_Idle)/.test(n)?((t%d)+d)%d:Math.min(Math.max(t,0),d-1e-3)}mix.update(0);root.updateMatrixWorld(true)}
    pose([['Idle',0,1]]);const b=new T3.Box3;root.traverseVisible(n=>{if(n.isMesh){n.isSkinnedMesh&&n.computeBoundingBox();b.expandByObject(n,true)}});hgt=b.max.y;
    const u=hgt/10,mesh=(geo,c,x,y,z)=>{const m=new T3.Mesh(geo,toon({color:new T3.Color(c)}));m.position.set(x,y,z);return m},on=(bone,grp)=>{sc.add(grp);grp.updateMatrixWorld(true);bone.attach(grp)};
    if(o.pack!==false){const g3=new T3.Group,box=(w,h,d,c,x,y,z)=>g3.add(mesh(new T3.BoxGeometry(w,h,d,2,2,2),c,x,y,z));box(3*u,3.1*u,1.5*u,'#d9552f',0,0,0);box(2.2*u,1.3*u,.6*u,'#f2a33c',0,-.6*u,-1*u);box(3.1*u,.5*u,1.6*u,'#a83c20',0,1.2*u,0);
      const r=mesh(new T3.CylinderGeometry(.55*u,.55*u,3.6*u,14),'#4f8fa8',0,2.05*u,0);r.rotation.z=Math.PI/2;g3.add(r);const p=bones.chest.getWorldPosition(new T3.Vector3);g3.position.set(0,p.y+.55*u,p.z-2.3*u);on(bones.chest,g3)}
    const hb=new T3.Box3().setFromObject(head,true),hc=hb.getCenter(new T3.Vector3),hw=(hb.max.x-hb.min.x)/2;
    if(o.hat=='mountie'){const g3=new T3.Group,c='#b98a52';g3.add(mesh(new T3.CylinderGeometry(hw*1.62,hw*1.66,.22*u,28),c,0,0,0));const crown=mesh(new T3.CylinderGeometry(hw*.52,hw*.95,1.75*u,18,3),c,0,.95*u,0);g3.add(crown);g3.add(mesh(new T3.CylinderGeometry(hw*.95,hw*.98,.42*u,20),'#5a3218',0,.3*u,0));
      for(const a of[0,1.57,3.14,4.71])g3.add(mesh(new T3.SphereGeometry(hw*.3,8,6),c,Math.cos(a+.78)*hw*.36,1.72*u,Math.sin(a+.78)*hw*.36));g3.position.set(hc.x,hb.max.y-1.05*u,hc.z);g3.rotation.x=-.06;on(bones.head,g3)}
    if(o.hat=='horns'){const g3=new T3.Group;const dome=mesh(new T3.SphereGeometry(hw*1.06,20,12,0,Math.PI*2,0,Math.PI*.5),'#9aa7ae',0,0,0);dome.scale.y=.86;g3.add(dome);g3.add(mesh(new T3.CylinderGeometry(hw*1.1,hw*1.1,.45*u,24),'#c79a3e',0,.1*u,0));
      for(const s of[-1,1]){let x=s*hw*1.0,y=.55*u,a=s*1.15;for(let i=0;i<6;i++){const r0=.52*u*(1-i*.15),m=mesh(new T3.CylinderGeometry(r0*.82,r0,.62*u,10),i>4?'#e9dcc0':'#f6edd8',x,y,0);m.rotation.z=-a;g3.add(m);x+=Math.sin(a)*.5*u;y+=Math.cos(a)*.5*u;a-=s*.26}}g3.position.set(hc.x,hb.max.y-1.75*u,hc.z);on(bones.head,g3)}
    {const y=hb.min.y+(hb.max.y-hb.min.y)*(o.mouth??.22),ray=new T3.Raycaster(new T3.Vector3(hc.x,y,9),new T3.Vector3(0,0,-1)),h=ray.intersectObject(head,true)[0];mouth=mesh(new T3.SphereGeometry(.5*u,14,10),'#4a1216',hc.x,y,(h?h.point.z:hb.max.z)-.02*u);mouth.scale.set(.95,.01,.25);const g3=new T3.Group;if(o.tache)for(const q of[-1,1]){const m=mesh(new T3.SphereGeometry(.62*u,14,10),o.tache,hc.x+q*.55*u,y+.5*u,mouth.position.z+.1*u);m.scale.set(1.15,.42,.45);m.rotation.z=-q*.32;g3.add(m)}g3.add(mouth);on(bones.head,g3)}
    const h_=hgt*FIT/2,cam3=new T3.OrthographicCamera(-h_,h_,h_,-h_,.1,60);
    // step length of a walk or run clip, so that the feet do not slide
    for(const c of['Walking_A','Running_A']){let lo=9,hi=-9;for(let i=0;i<24;i++){pose([[c,i/24*act[c].duration,1]]);const p=bones.footl.getWorldPosition(new T3.Vector3);lo=Math.min(lo,p.z);hi=Math.max(hi,p.z)}act[c].stride=(hi-lo)*2*(c[0]=='R'?1.35:1)/hgt}
    const phase=(clip,px,h)=>px/(h*act[clip].stride)*act[clip].duration;
    function aim(b,child,dir,w){if(w<=0||!b||!child)return;const a=b.getWorldPosition(new T3.Vector3),c=child.getWorldPosition(new T3.Vector3).sub(a).normalize(),q=new T3.Quaternion().setFromUnitVectors(c,dir);q.slerp(new T3.Quaternion,1-Math.min(1,w));
      const wq=b.getWorldQuaternion(new T3.Quaternion).premultiply(q),pq=b.parent.getWorldQuaternion(new T3.Quaternion).invert();b.quaternion.copy(pq.multiply(wq));b.updateMatrixWorld(true)}
    const arm=(s,d,w)=>{aim(bones['upperarm'+s],bones['lowerarm'+s],d,w);aim(bones['lowerarm'+s],bones['wrist'+s],d,w)};
    // feet at (x,y), h px tall. o: clips, yaw (deg, 0 = to the viewer, 90 = to the right), tilt, lift, sq (squash), rot (roll), a, point {x,y,w,arm} in screen px,
    // ar/al [dx,dy,w] arm direction on screen, mouth 0..1, nod, shadow. Returns screen positions of the hands and the top of the head.
    function draw(x,y,h,o){const a=o.a??1;if(a<=0)return null;
      root.rotation.y=(o.yaw||0)*Math.PI/180;pose(o.clips||[['Idle',o.t||0,1]]);
      const el=(o.tilt??14)*Math.PI/180,mid=hgt*.62;cam3.position.set(0,mid+20*Math.sin(el),20*Math.cos(el));cam3.lookAt(0,mid,0);cam3.updateMatrixWorld(true);
      const k=h*FIT/SZ,fy=SZ/2+mid*Math.cos(el)/(hgt*FIT)*SZ,lift=o.lift||0; // fy: canvas y of the ground point
      const scr=v=>{const p=v.clone().project(cam3);return[x+p.x*SZ/2*k,y-lift+(SZ/2-p.y*SZ/2-fy)*k]};
      if(o.nod){bones.head.rotation.x+=o.nod;bones.head.updateMatrixWorld(true)}
      if(o.point&&o.point.w>0){const s=o.point.arm||'r',p=scr(bones['upperarm'+s].getWorldPosition(new T3.Vector3));arm(s,new T3.Vector3(o.point.x-p[0],-(o.point.y-p[1]),0).normalize().add(new T3.Vector3(0,0,.25)).normalize(),o.point.w)}
      if(o.ar)arm('r',new T3.Vector3(o.ar[0],-o.ar[1],.35).normalize(),o.ar[2]??1);if(o.al)arm('l',new T3.Vector3(o.al[0],-o.al[1],.35).normalize(),o.al[2]??1);
      const m_=clamp(o.mouth||0);mouth.scale.y=.02+.78*m_;mouth.visible=m_>.03;
      const q=o.sq||1;root.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));root.updateMatrixWorld(true);ren.render(sc,cam3);const src=ren.domElement;
      sx.globalCompositeOperation='source-over';sx.clearRect(0,0,SZ,SZ);sx.drawImage(src,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle=C.ink;sx.fillRect(0,0,SZ,SZ);
      const D=SZ*k;
      if(o.shadow!==0){hx.clearRect(0,0,SZ,SZ);hx.filter='blur(9px)';hx.drawImage(sil,0,0);hx.filter='none';g.save();g.globalAlpha*=.6*a*(o.shadow??1)*(1-clamp(lift/(h*2.5)));g.transform(1,0,-.75,-.30,x,y);g.drawImage(shd,-D/2,-fy*k,D,D);g.restore()} // light from the upper left like the relief
      g.save();g.globalAlpha*=a;if(o.rot){g.translate(x,y-lift-h*.45);g.rotate(o.rot);g.translate(-x,-(y-lift-h*.45))}const X=x-D/2,Y=y-lift-fy*k,ow=Math.max(3,h*.014);
      for(let i=0;i<16;i++){const q=i/16*Math.PI*2;g.drawImage(sil,X+Math.cos(q)*ow,Y+Math.sin(q)*ow,D,D)}g.drawImage(src,X,Y,D,D);g.restore();
      const W_=n=>scr(bones[n].getWorldPosition(new T3.Vector3)),top=bones.head.getWorldPosition(new T3.Vector3);top.y+=hgt*.42;return{r:W_('handslotr'),l:W_('handslotl'),head:scr(top)}}
    return{draw,phase,act,hgt}}
  me.make=make;me.load=async function(n,o){if(typeof n=='string')Object.assign(me,await make(n,o));else for(const k in n)me.cast[k]=await make(n[k].model,n[k])};return me})();
