// node render.js still t1,t2,... | node render.js seg <i> <n>   (env BUILD, DATA, OUT)
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process'),{chromium}=require('playwright');
const B=process.env.BUILD,D=process.env.DATA,FPS=30,VE=process.env.VERT=='1',mode=process.argv[2];
const mt={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};let ff,sink;
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);
  if(q.method=='POST'){const c=[];q.on('data',d=>c.push(d));q.on('end',async()=>{await sink(Buffer.concat(c),p);r.end('ok')});return}
  const f=p.startsWith('/proj/')?process.env.PROJ+p.slice(5):p.startsWith('/build/')?B+p.slice(6):p.startsWith('/data/')?D+p.slice(5):path.join(__dirname,'web',p);
  fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',mt[path.extname(f)]||'application/octet-stream');r.end(b)})});
srv.listen(0,async()=>{const u=`http://127.0.0.1:${srv.address().port}/`;
  const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),pg=await br.newPage({viewport:VE?{width:1080,height:1920}:{width:1920,height:1080}});
  pg.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1)});pg.on('console',m=>m.type()=='error'&&console.log(m.text()));
  await pg.goto(u+'index.html'+(VE?'?v=1':''));await pg.evaluate(()=>window.ready);const dur=await pg.evaluate(()=>DUR);
  if(mode=='cues'){fs.writeFileSync(B+'/events.json',JSON.stringify(await pg.evaluate(()=>events())));console.log('events ok')}
  else if(mode=='still'){sink=async(b,p)=>fs.writeFileSync(`${B}/stills${p}`,b);fs.mkdirSync(B+'/stills',{recursive:true});
    for(const x of process.argv[3].split(',')){const t=+x,ms=await pg.evaluate(async([t])=>{const a=performance.now();const b=await grab(t,.9);const e=performance.now()-a;await fetch(`/${String(Math.round(t*10)).padStart(5,'0')}.jpg`,{method:'POST',body:b});return e},[t]);console.log(t,Math.round(ms)+'ms')}}
  else{const i=+process.argv[3],n=+process.argv[4],N=Math.round(dur*FPS),a=process.argv[5]?+process.argv[5]:Math.floor(N*i/n),b=process.argv[6]?+process.argv[6]:Math.floor(N*(i+1)/n) /* seg i n [first last]: an explicit frame range */,o=`${B}/seg/${String(i).padStart(3,'0')}.mp4`;fs.mkdirSync(B+'/seg',{recursive:true});
    ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','21','-maxrate','9M','-bufsize','18M','-threads','2','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',o+'.part.mp4'],{stdio:['pipe','inherit','inherit']});
    sink=b=>new Promise(r=>ff.stdin.write(b)?r():ff.stdin.once('drain',r));
    await pg.evaluate(async([a,b,f])=>{let p=Promise.resolve();for(let i=a;i<b;i++){const x=await grab(i/f,.95);await p;p=fetch('/f',{method:'POST',body:x})}await p},[a,b,FPS]);
    ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync(o+'.part.mp4',o)}
  await br.close();process.exit()});
