// a stand-in for Firestore: documents with versions, conflict-checked commits, and a write counter
const http=require('http');const D=new Map();let writes=0,conflicts=0;
const setPath=(o,k,v)=>{const p=k.split('.');let c=o;for(let i=0;i<p.length-1;i++){c[p[i]]=c[p[i]]&&typeof c[p[i]]==='object'?c[p[i]]:{};c=c[p[i]]}c[p[p.length-1]]=v};
http.createServer((q,r)=>{r.setHeader('access-control-allow-origin','*');r.setHeader('access-control-allow-headers','content-type');if(q.method==='OPTIONS')return r.end();
 let b='';q.on('data',d=>b+=d);q.on('end',()=>{const j=b?JSON.parse(b):{},send=(o,c=200)=>{r.statusCode=c;r.setHeader('content-type','application/json');r.end(JSON.stringify(o))};
  const cur=D.get(j.path);
  if(q.url==='/get')return send(cur?{exists:true,data:cur.data,ver:cur.ver}:{exists:false,ver:0});
  if(q.url==='/stats')return send({writes,conflicts,docs:[...D.keys()]});
  if(q.url==='/dump')return send(cur||null);
  if(q.url==='/write'){// j.ops = [{path,kind:'set'|'update',data}], j.vers = {path:ver} for transactions
    if(j.vers)for(const p in j.vers){const c=D.get(p);if((c?c.ver:0)!==j.vers[p]){conflicts++;return send({err:'conflict'},409)}}
    for(const op of j.ops){const c=D.get(op.path);if(op.kind==='update'&&!c)return send({err:'not-found'},404);
      const data=op.kind==='set'?JSON.parse(JSON.stringify(op.data)):c.data;if(op.kind==='update')for(const k in op.data)setPath(data,k,op.data[k]);D.set(op.path,{data,ver:(c?c.ver:0)+1});writes++}
    return send({ok:1})}
  send({err:'?'},404)})}).listen(9300,'127.0.0.1',()=>console.log('fakefb up'));
