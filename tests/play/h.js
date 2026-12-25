// opens a built page from out/ in headless Chrome, with the CDN scripts served from node_modules (no internet needed)
const puppeteer=require('puppeteer-core'),fs=require('fs'),path=require('path'),http=require('http');
const map=u=>{let m=u.match(/cdn\.jsdelivr\.net\/npm\/(@?[^@]+)@[^/]+(\/.*)?$/);if(!m)return null;let p=m[2]||'';
 if(m[1]==='@tailwindcss/browser'&&!p)p='/dist/index.global.js';return path.join(__dirname,'node_modules',m[1],p)};
module.exports=async function(file,{save,w=1280,h=720,touch=false}={}){
 const port=8200+Math.floor(Math.random()*500);
 const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.resolve(__dirname,'out',file)))}).listen(port);
 const b=await puppeteer.launch({executablePath:process.env.CHROME||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f)),headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 const pg=await b.newPage();await pg.setViewport({width:w,height:h,hasTouch:touch,isMobile:touch});
 const errs=[],logs=[];
 pg.on('console',m=>{const t=m.text();if(/toNonIndexed|GL Driver|Tailwind CSS should not/.test(t))return;(m.type()==='error'?errs:logs).push(m.type()+': '+t)});
 pg.on('pageerror',e=>errs.push('PAGEERROR: '+e.message+'\n'+(e.stack||'').split('\n').slice(0,14).join('\n')));
 await pg.setRequestInterception(true);
 pg.on('request',r=>{const u=r.url(),f=map(u);
  if(u.startsWith('https://www.gstatic.com/firebasejs/')){const n=path.join(__dirname,'fakefb',u.split('/').pop());return r.respond({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(n)})}
  if(f&&fs.existsSync(f))return r.respond({status:200,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)});
  if(u.startsWith('http://localhost')||u.startsWith('http://127.0.0.1'))return r.continue();
  if(u.startsWith('data:')||u.startsWith('blob:'))return r.continue();
  logs.push('BLOCKED '+u.slice(0,90));r.abort()});
 if(arguments[1]&&arguments[1].pre)await pg.evaluateOnNewDocument(arguments[1].pre);
 if(save)await pg.evaluateOnNewDocument(s=>localStorage.setItem('hallowed-ward.save.v1',JSON.stringify(s)),save);
 await pg.goto(`http://localhost:${port}/`,{waitUntil:'load'});
 await pg.waitForFunction(()=>window.__T&&document.getElementById('boot').classList.contains('gone'),{timeout:90000});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const ev=(f,...a)=>pg.evaluate(f,...a);
 const shot=async n=>pg.screenshot({path:path.join(__dirname,"shots",n+".png")});
 const done=async()=>{await b.close();srv.close()};
 return {pg,errs,logs,sleep,ev,shot,done};
};
