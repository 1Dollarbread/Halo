const U='http://127.0.0.1:9300';
const call=async(p,b)=>{const r=await fetch(U+p,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});const j=await r.json();if(!r.ok){const e=new Error(j.err);e.code=j.err;throw e}return j};
const snap=g=>({exists:()=>g.exists,data:()=>g.exists?JSON.parse(JSON.stringify(g.data)):undefined});
export function getFirestore(){return{}}
export function doc(db,col,id){return{path:col+'/'+id}}
export async function getDoc(ref){return snap(await call('/get',{path:ref.path}))}
export async function setDoc(ref,data){await call('/write',{ops:[{path:ref.path,kind:'set',data}]})}
export async function updateDoc(ref,data){await call('/write',{ops:[{path:ref.path,kind:'update',data}]})}
export function onSnapshot(ref,cb,err){let ver=-1,stop=false;const poll=async()=>{if(stop)return;try{const g=await call('/get',{path:ref.path});if(g.ver!==ver){ver=g.ver;cb(snap(g))}}catch(e){err&&err(e)}setTimeout(poll,500)};poll();return()=>{stop=true}}
export async function runTransaction(db,fn){for(let i=0;i<8;i++){const vers={},ops=[];const tx={async get(ref){const g=await call('/get',{path:ref.path});vers[ref.path]=g.ver;return snap(g)},update(ref,d){ops.push({path:ref.path,kind:'update',data:d})},set(ref,d){ops.push({path:ref.path,kind:'set',data:d})}};
  const out=await fn(tx);if(!ops.length)return out;try{await call('/write',{ops,vers});return out}catch(e){if(e.code!=='conflict')throw e;await new Promise(r=>setTimeout(r,50+Math.random()*150))}}throw new Error('transaction failed')}
