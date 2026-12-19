
/* ===================== world: Kindlewick =====================
   Every building is assembled from the kit: a stone plinth, plaster or stone walls,
   a timber frame, a gable roof (thatch, slate, shingle or tile), a chimney that smokes,
   warm windows, a door and its step. Villagers' work spots are recorded in SPOTS. */
const PAL={stone:'#7c7367',stoneL:'#a2988a',lime:'#b6aa92',plaster:'#dccdab',timber:'#4a3224',timberL:'#6b4b33',wood:'#7d5c3d',woodD:'#56402d',iron:'#36312e',door:'#5e3c27',log:'#6e5239',straw:'#c8a457',lane:'#8f7d5d',road:'#8a7556',
  flowers:['#c44d3a','#e2b043','#b35a8c','#efe6d2','#8a5bc4','#d9773a']};
const ROOF={thatch:['#ad8644',.44,.1],slate:['#4d5561',.13,.07],shingle:['#7a4a33',.13,.08],tile:['#9a5236',.14,.07]};
const AUT=['#c0752c','#d49a3a','#a8542a','#c98a2e','#8f8a3a','#b96a2a','#d6b04a'],PINE=['#3e5a3c','#48613f','#556b3e','#3b5238'],BIRCH=['#d9b23e','#e2c45a','#c9a03a','#b9a440'],SHRUB=['#6f7a36','#8a8a3a','#a4782e','#5f7036'];
const SPOTS={},DOORS={};
const SPIRE={x:170,z:-760},SPARK_DIR=new THREE.Vector3(-.15,.5,.85).normalize();
const _up=new THREE.Vector3(0,1,0),_dv=new THREE.Vector3();
function rodGeo(a,b,r0,r1,seg=6){_dv.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=_dv.length()||1e-3;const g=cyl(r1??r0,r0,L,seg);_q.setFromUnitVectors(_up,_dv.multiplyScalar(1/L));_m.compose(_pv.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),_q,_sv.set(1,1,1));return g.applyMatrix4(_m)}
const winC=s=>HC(1.5,.84,.37).multiplyScalar(.8+hash3(s|0,3,7,1)*.34);
function wallFace(K,w,d,side){return side==='f'?K.sub(0,0,d/2,0):side==='b'?K.sub(0,0,-d/2,Math.PI):side==='r'?K.sub(w/2,0,0,Math.PI/2):K.sub(-w/2,0,0,-Math.PI/2)}

/* ---------- building parts ---------- */
function win(F,x,y,o={}){const ww=o.w||.74,wh=o.h||.9,S=o.seed||1,T=o.frame||PAL.timber;
  F.add(box(ww,wh,.08),winC(S),{p:[x,y,.02],v:.04},BG);
  F.add(box(ww+.22,.12,.16),T,{p:[x,y+wh/2+.05,.07]});
  F.add(box(ww+.34,.1,.26),o.sill||PAL.stoneL,{p:[x,y-wh/2-.05,.1]});
  for(const s of[-1,1])F.add(box(.1,wh+.04,.15),T,{p:[x+s*(ww/2+.04),y,.07]});
  F.add(box(.05,wh,.1),T,{p:[x,y,.07]});F.add(box(ww,.05,.1),T,{p:[x,y+wh*.14,.07]});
  if(o.shut){const a=.5,pw=ww/2+.05;for(const s of[-1,1]){const hx=x+s*(ww/2+.1);F.add(box(pw,wh+.06,.05),o.shut,{p:[hx+s*Math.cos(a)*pw/2,y,.1+Math.sin(a)*pw/2],r:[0,-s*a,0],v:.07,seed:S+s+2})}}
  if(o.fl){F.add(box(ww+.24,.22,.28),PAL.woodD,{p:[x,y-wh/2-.22,.2]});const R=mulberry(S*31+7);
    for(let i=0;i<5;i++){const fx=x-ww/2+.06+i*(ww-.12)/4;F.add(ico(.11,0),'#5d7a33',{p:[fx,y-wh/2-.06,.2],v:.1,seed:S+i});F.add(ico(.07,0),PAL.flowers[Math.floor(R()*PAL.flowers.length)],{p:[fx+(R()-.5)*.08,y-wh/2+.04+R()*.05,.26]})}}
}
function door(F,x,o={}){const y0=o.y0??.3,dw=o.w||1.04,dh=o.h||2.05,T=o.frame||PAL.timber,S=o.seed||1;
  F.add(box(dw,dh,.12),o.col||PAL.door,{p:[x,y0+dh/2,.02],v:.05,seed:S});
  for(const k of[-.27,0,.27])F.add(box(.035,dh-.12,.05),PAL.woodD,{p:[x+k*dw,y0+dh/2,.09]});
  for(const k of[.25,.75])F.add(box(dw-.1,.07,.05),PAL.iron,{p:[x,y0+dh*k,.1]});
  F.add(box(dw+.36,.2,.2),T,{p:[x,y0+dh+.1,.07]});
  for(const s of[-1,1])F.add(box(.17,dh+.06,.18),T,{p:[x+s*(dw/2+.08),y0+dh/2,.06]});
  F.add(ico(.06,0),'#c09a4a',{p:[x+dw*.33,y0+1.0,.13]});
  F.add(box(dw+.7,.6,.95),PAL.stoneL,{p:[x,y0-.35,.55],j:.02,seed:S+3});
  if(o.lamp){const lx=x+dw/2+.42;F.add(box(.05,.05,.42),PAL.iron,{p:[lx,y0+dh+.05,.2]});F.add(box(.17,.24,.17),HC(2.4,1.3,.5),{p:[lx,y0+dh-.2,.38]},BG);F.add(cone(.15,.16,4),PAL.iron,{p:[lx,y0+dh-.01,.38],r:[0,Math.PI/4,0]});F.add(box(.2,.03,.2),PAL.iron,{p:[lx,y0+dh-.34,.38]})}
  return F.wp(x,0,1.35)}
function frame(K,w,d,y0,y1,o={}){const T=o.col||PAL.timber,hw=w/2,hd=d/2,h=y1-y0,m=(y0+y1)/2;
  for(const sx of[-1,1])for(const sz of[-1,1])K.add(box(.22,h,.22),T,{p:[sx*hw,m,sz*hd],v:.07});
  for(const sz of[-1,1]){K.add(box(w+.24,.2,.2),T,{p:[0,y1-.1,sz*hd]});K.add(box(w+.24,.16,.18),T,{p:[0,y0+.08,sz*hd]})}
  for(const sx of[-1,1]){K.add(box(.2,.2,d+.24),T,{p:[sx*hw,y1-.1,0]});K.add(box(.18,.16,d+.24),T,{p:[sx*hw,y0+.08,0]})}
  const bl=Math.hypot(h*.6,d*.28),ba=Math.atan2(d*.28,h*.6);
  for(const sx of[-1,1])for(const sz of[-1,1])K.add(box(.13,bl,.13),T,{p:[sx*(hw+.02),y0+h*.3+.05,sz*(hd-d*.14-.08)],r:[-sz*ba,0,0]});
  if(o.studs)for(const sz of[-1,1])for(const sx of o.studs)K.add(box(.14,h-.3,.13),T,{p:[sx,m,sz*(hd+.02)]});
}
// gable roof whose ridge runs along local x: w ridge length, d span, y0 eave height
function gable(K,w,d,y0,rise,style,o={}){const[c,t,v]=ROOF[style],oh=o.oh??.5,ox=o.ox??.45,a=Math.atan2(rise,d/2),hyp=Math.hypot(d/2,rise),L=hyp+oh,S=o.seed||1,W2=w+ox*2,sa=Math.sin(a),ca=Math.cos(a);
  for(const s of[1,-1]){const P=q=>[y0+rise-sa*q,s*ca*q],ny=ca,nz=s*sa;
    if(style==='thatch'){const[cy,cz]=P(L/2);K.add(new THREE.BoxGeometry(W2,t,L,7,1,5),c,{p:[0,cy+ny*t/2,cz+nz*t/2],r:[s*a,0,0],j:.07,v,seed:S+(s>0?1:2)});
      const[ey,ez]=P(L-.16);K.add(rodGeo([-W2/2,ey+ny*.16,ez+nz*.16],[W2/2,ey+ny*.16,ez+nz*.16],.25,.25,6),col(c).multiplyScalar(.92),{j:.05,v,seed:S+5})}
    else{const n=Math.max(3,Math.round(L/.48)),cl=L/n;for(let i=0;i<n;i++){const[cy,cz]=P((i+.5)*cl),lf=t/2+.03;K.add(box(W2,t,cl*1.22),col(c).multiplyScalar(.86+hash3(i,s+3,S,4)*.28),{p:[0,cy+ny*lf,cz+nz*lf],r:[s*(a-.1),0,0],v,seed:S*7+i*2+(s>0?1:0)})}}
    const[by,bz]=P(L/2);for(const sx of[-1,1])K.add(box(.12,.3,L),o.trim||PAL.timber,{p:[sx*(W2/2-.04),by-ny*.08,bz-nz*.08],r:[s*a,0,0]});
  }
  if(style==='thatch')K.add(rodGeo([-W2/2-.05,y0+rise+t*.75,0],[W2/2+.05,y0+rise+t*.75,0],.34,.34,6),col(c).multiplyScalar(.8),{j:.05,v,seed:S+9});
  else K.add(box(W2+.06,.22,.22),col(c).multiplyScalar(.78),{p:[0,y0+rise+t*.9,0],r:[Math.PI/4,0,0]});
  if(o.fill)K.add(prism(d-.02,rise,w-.04),o.fill,{p:[0,y0,0],r:[0,Math.PI/2,0],v:.03,seed:S+11});
}
function chimney(K,x,z,top,rate=.55,S=1){K.add(new THREE.BoxGeometry(.95,top+.7,1.05,1,4,1),PAL.stone,{p:[x,(top-.7)/2,z],j:.045,v:.07,seed:S});
  K.add(box(1.2,.24,1.3),PAL.stoneL,{p:[x,top,z],j:.02,seed:S+1});K.add(cyl(.17,.2,.5,6),'#8d5a3f',{p:[x,top+.36,z]});
  const p=K.wp(x,top+.65,z);W.chimneys.push({x:p.x,y:p.y,z:p.z,rate})}
function banner(K,p,ry,w,h,main,trim,emb){const g=new THREE.PlaneGeometry(w,h,3,7).toNonIndexed();g.translate(0,-h/2,0);
  const m=col(main),t=col(trim),e=emb?col(emb):null,pos=g.attributes.position,c=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i+=3){const cy=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,cx=(pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3;let C=m;
    if(cy<-h*.87||cy>-h*.07)C=t;else if(e&&Math.abs(cx)<w*.22&&cy<-h*.3&&cy>-h*.6)C=e;const k=.92+hash3(i,7,(w*10)|0,2)*.16;for(let j=0;j<3;j++){c[(i+j)*3]=C.r*k;c[(i+j)*3+1]=C.g*k;c[(i+j)*3+2]=C.b*k}}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));place(g,p,[0,ry,0]);g.computeVertexNormals();g.applyMatrix4(K.M);BC.add(g);
  const dx=Math.cos(ry)*(w/2+.12),dz=-Math.sin(ry)*(w/2+.12);K.add(rodGeo([p[0]-dx,p[1]+.04,p[2]-dz],[p[0]+dx,p[1]+.04,p[2]+dz],.035,.035,5),PAL.timber,{})}
function lancet(F,x,y0,S){const pw=.34,ph=.58,cols=[HC(1.6,.86,.36),HC(.32,1.3,1.12),HC(1.45,.5,.3),HC(1.75,1.3,.55),HC(.9,.55,1.25)],R=mulberry((S|0)+5);
  for(let r=0;r<3;r++)for(let c=0;c<2;c++)F.add(box(pw,ph,.06),cols[Math.floor(R()*cols.length)],{p:[x+(c-.5)*(pw+.04),y0+ph/2+r*(ph+.04),.02]},BG);
  const top=y0+3*(ph+.04);F.add(box(.5,.5,.06),cols[0],{p:[x,top+.02,.02],r:[0,0,Math.PI/4]},BG);
  for(const s of[-1,1]){F.add(box(.2,top-y0+.1,.24),PAL.lime,{p:[x+s*.44,(y0+top)/2,.06]});F.add(box(.2,.64,.24),PAL.lime,{p:[x+s*.22,top+.22,.06],r:[0,0,s*.77]})}
  F.add(box(1.1,.18,.36),PAL.lime,{p:[x,y0-.08,.12]});
  F.add(box(.05,top-y0,.09),'#2a2420',{p:[x,(y0+top)/2,.06]});for(let r=1;r<3;r++)F.add(box(.72,.05,.09),'#2a2420',{p:[x,y0+r*(ph+.04)-.02,.06]});
}

/* ---------- props ---------- */
function barrel(K,x,z,s=1,S=1,y=0){K.add(cyl(.36*s,.33*s,.92*s,10),PAL.wood,{p:[x,y+.46*s,z],v:.06,seed:S});for(const h of[.2,.72])K.add(cyl(.37*s,.37*s,.06*s,10),PAL.iron,{p:[x,y+h*s,z]});K.add(cyl(.3*s,.3*s,.03,10),PAL.woodD,{p:[x,y+.93*s,z]});K.circ(x,z,.38*s)}
function crate(K,x,z,ry=0,s=1,y=0,S=1){K.add(box(.7*s,.7*s,.7*s),'#8a6a45',{p:[x,y+.35*s,z],r:[0,ry,0],v:.1,seed:S});for(const h of[.06,.64])K.add(box(.74*s,.07*s,.74*s),PAL.woodD,{p:[x,y+h*s,z],r:[0,ry,0]});if(!y)K.circ(x,z,.45*s)}
function sack(K,x,z,S=1){K.add(ico(.3,1),'#a89268',{p:[x,.26,z],s:[1,.85,.9],j:.04,v:.06,seed:S});K.add(cyl(.06,.1,.18,5),'#9a8460',{p:[x,.56,z]})}
function hay(K,x,z,ry=0,S=1,y=0){K.add(new THREE.BoxGeometry(1.2,.56,.72,3,1,2),PAL.straw,{p:[x,y+.28,z],r:[0,ry,0],j:.05,v:.1,seed:S});for(const k of[-.3,.3])K.add(box(.04,.58,.74),'#8a6a3a',{p:[x+Math.cos(ry)*k,y+.28,z-Math.sin(ry)*k],r:[0,ry,0]})}
function pumpkin(K,x,z,s=1,S=1){K.add(ico(.26*s,1),'#d8741e',{p:[x,.19*s,z],s:[1,.72,1],j:.02*s,v:.08,seed:S});K.add(cyl(.03,.05,.14*s,5),'#5d5a2a',{p:[x,.4*s,z],r:[.3,0,.2]})}
function woodpile(K,x,z,ry,n=3,S=1){const P=K.sub(x,0,z,ry);for(let r=0;r<n;r++)for(let i=0;i<5-r;i++)P.add(cyl(.14,.14,1.1,6),'#7a5a3a',{p:[(i-(4-r)/2)*.29,.15+r*.26,0],r:[Math.PI/2,0,0],v:.12,seed:S+r*7+i});P.box(0,0,1.6,1.2,1)}
function bench(K,x,z,ry,S=1){const B=K.sub(x,0,z,ry);B.add(box(1.7,.09,.44),PAL.wood,{p:[0,.46,0],v:.06,seed:S});for(const s of[-1,1]){B.add(box(.1,.44,.4),PAL.woodD,{p:[s*.68,.22,0]});B.add(box(.08,.42,.08),PAL.woodD,{p:[s*.68,.62,-.2]})}B.add(box(1.7,.3,.07),PAL.wood,{p:[0,.8,-.21],r:[-.18,0,0],v:.06,seed:S+1});B.box(0,0,1.7,.5,1);return B}
function cart(K,x,z,ry,S=1){const C=K.sub(x,0,z,ry);C.add(box(1.4,.12,2.2),PAL.wood,{p:[0,.72,0],v:.06,seed:S});
  for(const s of[-1,1]){C.add(box(.08,.38,2.2),PAL.wood,{p:[s*.68,.96,0]});C.add(cyl(.5,.5,.1,10),PAL.woodD,{p:[s*.8,.5,.2],r:[0,0,Math.PI/2],v:.05,seed:S+s});C.add(cyl(.12,.12,.16,6),PAL.iron,{p:[s*.86,.5,.2],r:[0,0,Math.PI/2]});C.add(box(.07,.07,1.6),PAL.woodD,{p:[s*.45,.46,1.85],r:[.36,0,0]})}
  C.add(box(1.4,.38,.08),PAL.wood,{p:[0,.96,-1.06]});C.add(cyl(.05,.05,1.5,5),PAL.iron,{p:[0,.5,.2],r:[0,0,Math.PI/2]});C.box(0,.3,1.8,3.3,1.3);return C}
function lampPost(x,z,ry){const K=kit(BW,x,z,ry);K.add(box(.3,.3,.3),PAL.stone,{p:[0,.1,0],j:.02});K.add(cyl(.07,.1,3.3,6),PAL.timber,{p:[0,1.65,0]});
  K.add(box(.06,.06,.78),PAL.iron,{p:[0,3.08,.34]});K.add(box(.04,.5,.04),PAL.iron,{p:[0,2.84,.18],r:[.75,0,0]});
  K.add(box(.2,.28,.2),HC(2.6,1.38,.52),{p:[0,2.78,.66]},BG);K.add(cone(.2,.2,4),PAL.iron,{p:[0,3.02,.66],r:[0,Math.PI/4,0]});K.add(box(.24,.04,.24),PAL.iron,{p:[0,2.62,.66]});
  for(const s of[-1,1])for(const t of[-1,1])K.add(box(.025,.3,.025),PAL.iron,{p:[s*.11,2.78,.66+t*.11]});K.circ(0,0,.28)}
function notice(x,z,ry){const N=kit(BW,x,z,ry);for(const s of[-1,1])N.add(box(.14,2.3,.14),PAL.timber,{p:[s*.85,1.15,0]});N.add(box(1.9,1.1,.08),'#7a5a3c',{p:[0,1.45,0],v:.05});
  for(const s of[1,-1])N.add(box(2.2,.06,.5),ROOF.shingle[0],{p:[0,2.4,s*.18],r:[s*.55,0,0]});const R=mulberry(3);
  for(let i=0;i<6;i++)N.add(box(.32+R()*.15,.36+R()*.15,.02),['#e9dfc6','#d8c9a3','#efe6d2'][i%3],{p:[-.65+(i%3)*.62+(R()-.5)*.1,1.72-Math.floor(i/3)*.5,.06],r:[0,0,(R()-.5)*.2]});N.box(0,0,2,.4,2.4)}
function bush(x,z,s,R,pal=SHRUB){const y=H(x,z),n=2+Math.floor(R()*2);for(let i=0;i<n;i++){const a=R()*TAU,r=i?.42*s:0;BF.add(part(ico((.48+R()*.25)*s,1),col(pal[Math.floor(R()*pal.length)]).multiplyScalar(.9+R()*.2),{p:[x+Math.sin(a)*r,y+.28*s+R()*.15*s,z+Math.cos(a)*r],s:[1,.8,1],j:.08*s,v:.09,seed:(R()*1e4)|0}))}}
function mossTop(g,hex,thr){const n=g.attributes.normal,c=g.attributes.color,m=col(hex);for(let i=0;i<n.count;i+=3)if(n.getY(i)>thr){const k=.88+hash3(i,7,3,1)*.24;for(let j=0;j<3;j++)c.setXYZ(i+j,m.r*k,m.g*k,m.b*k)}return g}
function rock(x,z,s,R){const g=part(dod(s),'#8a8174',{p:[x,H(x,z)+s*.2,z],r:[R()*3,R()*3,R()*3],s:[1+R()*.5,.55+R()*.35,1+R()*.4],j:s*.12,v:.08,seed:(R()*1e4)|0});BW.add(mossTop(g,'#6f7a46',.72));if(s>.55)addObs(x,z,s*1.05)}

/* ---------- trees ---------- */
function oak(x,z,s,R,pal=AUT){const y=H(x,z),tx=x+(R()-.5)*.5*s,tz=z+(R()-.5)*.5*s,top=y+2.5*s,S=(R()*1e4)|0;
  BW.add(part(rodGeo([x,y-.4,z],[tx,top,tz],.34*s,.2*s,7),'#5c4532',{j:.03*s,v:.08,seed:S}));
  BW.add(part(cyl(.28*s,.58*s,.6*s,7),'#5a4331',{p:[x,y,z],j:.05*s,seed:S+1}));
  for(let i=0;i<3;i++){const a=R()*TAU,L=(1.1+R()*.8)*s;BW.add(part(rodGeo([tx,top-.5*s,tz],[tx+Math.sin(a)*L,top+.8*s,tz+Math.cos(a)*L],.15*s,.07*s,5),'#5c4532',{}))}
  const n=5+Math.floor(R()*3),cy=top+1.4*s,base=pal[Math.floor(R()*pal.length)];
  for(let i=0;i<n;i++){const a=i/n*TAU+R()*.6,rr=(i===0?0:1.45+R()*.6)*s,r=(1.35+R()*.7)*s,c=col(base).lerp(col(pal[Math.floor(R()*pal.length)]),.45).multiplyScalar(.88+R()*.24);
    BF.add(part(ico(r,1),c,{p:[tx+Math.sin(a)*rr,cy+(R()-.3)*1.1*s+(i===0?.9*s:0),tz+Math.cos(a)*rr],s:[1,.78+R()*.2,1],j:.14*s,v:.09,seed:S+10+i}))}
  addObs(x,z,.45*s)}
function pine(x,z,s,R){const y=H(x,z),S=(R()*1e4)|0;BW.add(part(rodGeo([x,y-.4,z],[x,y+1.5*s,z],.24*s,.17*s,6),'#4e3a2a',{seed:S}));
  for(let i=0;i<4;i++){const t=i/3,r=(1.95-t*1.3)*s,h=(2.3-t*.6)*s;BF.add(part(cone(r,h,7,2),col(PINE[Math.floor(R()*PINE.length)]).multiplyScalar(.88+R()*.24),{p:[x,y+(1.3+i*1.28)*s+h/2,z],r:[0,R()*TAU,0],j:.1*s,v:.07,seed:S+i+1}))}
  addObs(x,z,.36*s)}
function birch(x,z,s,R){const y=H(x,z),S=(R()*1e4)|0,lx=(R()-.5)*.6*s,lz=(R()-.5)*.6*s;BW.add(part(rodGeo([x,y-.3,z],[x+lx,y+4.6*s,z+lz],.13*s,.07*s,6),'#ddd6c6',{v:.12,seed:S}));
  for(let k=0;k<4;k++){const t=.2+k*.18;BW.add(part(box(.05*s,.06*s,.27*s),'#2e2a28',{p:[x+lx*t+.1*s,y+4.6*s*t,z+lz*t],r:[0,R()*3,0]}))}
  for(let i=0;i<4;i++){const a=R()*TAU,rr=i?.75*s:0;BF.add(part(ico((.85+R()*.35)*s,1),col(BIRCH[Math.floor(R()*BIRCH.length)]).multiplyScalar(.9+R()*.2),{p:[x+lx+Math.sin(a)*rr,y+(4.1+R()*1.1)*s,z+lz+Math.cos(a)*rr],s:[.85,1.15,.85],j:.1*s,v:.1,seed:S+i+3}))}
  addObs(x,z,.22*s)}
function bigOak(x,z){const R=mulberry(31),y=H(x,z),tx=x+.25,tz=z-.1,top=y+3.3;
  BW.add(part(rodGeo([x,y-.5,z],[tx,top,tz],.72,.48,8),'#5a4331',{j:.07,v:.07,seed:3}));
  for(let i=0;i<6;i++){const a=i/6*TAU+R()*.4;BW.add(part(rodGeo([x+Math.sin(a)*.35,y+.7,z+Math.cos(a)*.35],[x+Math.sin(a)*1.7,y-.25,z+Math.cos(a)*1.7],.3,.1,5),'#57412f',{j:.04,seed:10+i}))}
  const limbs=[];for(let i=0;i<5;i++){const a=i/5*TAU+R()*.5,L=3+R()*1.2,e=[tx+Math.sin(a)*L,top+1.6+R()*1.2,tz+Math.cos(a)*L];limbs.push(e);BW.add(part(rodGeo([tx,top-.5,tz],e,.34,.13,6),'#5a4331',{j:.04,seed:20+i}))}
  for(let i=0;i<13;i++){const a=i/13*TAU*2+R(),rr=i<3?R()*1.2:2.4+R()*1.6,r=1.8+R()*1.1,c=col(AUT[Math.floor(R()*AUT.length)]).lerp(col('#c98a2e'),.3).multiplyScalar(.88+R()*.24);
    BF.add(part(ico(r,1),c,{p:[tx+Math.sin(a)*rr,top+2.6+(R()-.3)*1.8+(i<3?1.3:0),tz+Math.cos(a)*rr],s:[1,.78,1],j:.18,v:.09,seed:40+i}))}
  addObs(x,z,.95);
  // fallen leaves around the trunk
  const pos=[],cl=[];for(let i=0;i<70;i++){const a=R()*TAU,r=1+R()*5,lx=x+Math.sin(a)*r,lz=z+Math.cos(a)*r,s2=.16+R()*.14,ly=H(lx,lz)+.07,c=col(AUT[Math.floor(R()*AUT.length)]);const p0=[lx-s2,ly,lz],p1=[lx+s2*.6,ly,lz-s2],p2=[lx+s2*.4,ly,lz+s2*.9];triUp(pos,cl,p0,p1,p2,c)}decalMesh(pos,cl);
}

/* ---------- buildings ---------- */
function cottage(name,x,z,ry,o){const S=o.seed,K=kit(BW,x,z,ry),w=o.w,d=o.d,h1=o.h1||2.7,two=!!o.two,h2=2.3,jt=two?.28:0,PL=o.pl||PAL.plaster,TB=o.tb||PAL.timber,yA=.3,yB=yA+h1,yC=two?yB+h2:yB,rw=w+jt*2,rd=d+jt*2,rise=o.rise||rd*.55,cs=o.chim??1,stone=!!o.stone;
  K.add(new THREE.BoxGeometry(w+.42,1.6,d+.42,3,1,3),PAL.stone,{p:[0,yA-.8,0],j:.05,v:.08,seed:S});
  const quoins=(hw,hd,y0,n)=>{for(const sx of[-1,1])for(const sz of[-1,1])for(let k=0;k<n;k++)K.add(box(k%2?.5:.7,.62,k%2?.7:.5),PAL.lime,{p:[sx*(hw-.15),y0+.35+k*.8,sz*(hd-.15)],j:.03,seed:S+k*3+sx+sz*2+40})};
  if(two||stone){K.add(new THREE.BoxGeometry(w,h1,d,4,3,4),o.sc||PAL.stoneL,{p:[0,yA+h1/2,0],j:.05,v:.06,seed:S+1});quoins(w/2,d/2,yA,3)}
  else{K.add(box(w,h1,d),PL,{p:[0,yA+h1/2,0],v:.03,seed:S+1});frame(K,w,d,yA,yB,{col:TB,studs:o.studs})}
  if(two){K.add(box(rw,h2,rd),PL,{p:[0,yB+h2/2,0],v:.03,seed:S+2});K.add(box(rw+.3,.24,rd+.3),TB,{p:[0,yB+.02,0]});frame(K,rw,rd,yB+.12,yC,{col:TB,studs:o.studs2});
    for(const sz of[-1,1])for(const sx of[-.36,.36])K.add(box(.14,.55,.14),TB,{p:[sx*w,yB-.22,sz*(d/2+.12)],r:[sz*.6,0,0]})}
  gable(K,rw,rd,yC,rise,o.roof,{fill:stone&&!two?(o.sc||PAL.stoneL):PL,seed:S+5,oh:o.roof==='thatch'?.65:.45,ox:o.roof==='thatch'?.5:.4});
  if(!(stone&&!two))for(const sx of[-1,1]){K.add(box(.16,rise-.35,.16),TB,{p:[sx*(rw/2+.01),yC+(rise-.35)/2,0]});K.add(box(.15,.16,rd*.52),TB,{p:[sx*(rw/2+.01),yC+rise*.42,0]})}
  const F=wallFace(K,w,d,'f'),dx=o.dx||0;DOORS[name]=door(F,dx,{seed:S,lamp:o.lamp,frame:TB});
  for(const wx of(o.wf||[]))win(F,wx,yA+1.45,{seed:S+wx*10,shut:o.shut,fl:o.fl,frame:TB});
  const Bk=wallFace(K,w,d,'b');for(const wx of(o.wb||[0]))win(Bk,wx,yA+1.45,{seed:S+50+wx*10,shut:o.shut,frame:TB});
  win(wallFace(K,w,d,cs>0?'l':'r'),0,yA+1.45,{seed:S+70,shut:o.shut,frame:TB});
  win(wallFace(K,rw,rd,cs>0?'l':'r'),0,yC+rise*.3,{seed:S+80,w:.55,h:.6,frame:TB});
  if(two){const F2=wallFace(K,rw,rd,'f');for(const wx of(o.wf2||[-w*.25,w*.25]))win(F2,wx,yB+h2*.55,{seed:S+90+wx*10,fl:o.fl,shut:o.shut,frame:TB});win(wallFace(K,rw,rd,'b'),0,yB+h2*.55,{seed:S+95,frame:TB})}
  chimney(K,cs*(rw/2+.48),-rd*.2,yC+rise+.9,o.smoke??.55,S+7);
  K.box(0,0,rw+.5,rd+.5,yC+rise);K.box(cs*(rw/2+.48),-rd*.2,1.1,1.2,yC+rise+1);
  const info={w,d,rw,rd,yA,yB,yC,rise,cs,dx};if(o.props)o.props(K,info);return K}

function hospice(){const x=-15,z=-19,ry=face(x,z,PLAZA.x,PLAZA.z),K=kit(BW,x,z,ry),S=400,w=8.6,len=14,h=5.6,ST='#b3a68e',yA=.3,yT=yA+h;
  K.add(new THREE.BoxGeometry(w+.7,1.7,len+.7,4,1,6),PAL.stone,{p:[0,yA-.85,0],j:.05,v:.07,seed:S});
  K.add(new THREE.BoxGeometry(w,h,len,4,4,7),ST,{p:[0,yA+h/2,0],j:.05,v:.05,seed:S+1});
  K.add(box(w+.3,.42,len+.3),PAL.lime,{p:[0,yA+.22,0],j:.02,seed:S+2});K.add(box(w+.34,.24,len+.34),PAL.lime,{p:[0,yT-.05,0],seed:S+3});
  for(const sx of[-1,1])for(const sz of[-1,1])for(let k=0;k<7;k++)K.add(box(k%2?.55:.8,.7,k%2?.8:.55),PAL.lime,{p:[sx*(w/2-.2),yA+.45+k*.75,sz*(len/2-.2)],j:.03,seed:S+10+k+sx*3+sz*5});
  gable(K.sub(0,0,0,Math.PI/2),len,w,yT,4.4,'slate',{fill:ST,seed:S+20,oh:.55,ox:.5});
  for(const sx of[-1,1]){
    for(const bz of[-5.2,-1.75,1.75,5.2]){K.add(box(.95,3.4,1.05),PAL.lime,{p:[sx*(w/2+.42),yA+1.7,bz],j:.03,seed:S+30+bz*3});K.add(box(.66,2.0,.82),PAL.lime,{p:[sx*(w/2+.28),yA+4.3,bz],j:.03,seed:S+31+bz*3});
      K.add(box(.75,.3,1.1),PAL.stone,{p:[sx*(w/2+.5),yA+3.45,bz],r:[0,0,-sx*.55]});K.add(box(.55,.26,.9),PAL.stone,{p:[sx*(w/2+.36),yA+5.35,bz],r:[0,0,-sx*.6]})}
    for(const wz of[-3.45,0,3.45])lancet(K.sub(sx*w/2,0,wz,sx*Math.PI/2),0,yA+1.9,S+wz*7+sx*3+50)}
  lancet(K.sub(0,0,-len/2,Math.PI),0,yA+2.2,S+90);
  // bell tower with the Spark sigil
  const tw=3.5,th=10,T=K.sub(0,0,len/2+1,0);
  T.add(new THREE.BoxGeometry(tw+.5,1.7,tw+.5,2,1,2),PAL.stone,{p:[0,yA-.85,0],j:.05,seed:S+50});
  T.add(new THREE.BoxGeometry(tw,th,tw,3,6,3),ST,{p:[0,yA+th/2,0],j:.05,v:.05,seed:S+51});
  T.add(box(tw+.3,.4,tw+.3),PAL.lime,{p:[0,yA+.22,0]});T.add(box(tw+.3,.26,tw+.3),PAL.lime,{p:[0,yA+6.2,0]});T.add(box(tw+.42,.32,tw+.42),PAL.lime,{p:[0,yA+th,0]});
  for(const sx of[-1,1])for(const sz of[-1,1])for(let k=0;k<12;k++)T.add(box(k%2?.5:.72,.66,k%2?.72:.5),PAL.lime,{p:[sx*(tw/2-.16),yA+.45+k*.8,sz*(tw/2-.16)],j:.03,seed:S+60+k+sx*2+sz*4});
  const yb=yA+th+.16;for(const sx of[-1,1])for(const sz of[-1,1])T.add(box(.72,2.3,.72),ST,{p:[sx*(tw/2-.36),yb+1.15,sz*(tw/2-.36)],j:.03,seed:S+80+sx+sz*2});
  T.add(box(tw+.12,.3,tw+.12),PAL.lime,{p:[0,yb+2.4,0]});T.add(box(tw-.5,.16,.16),PAL.timber,{p:[0,yb+2.1,0]});
  T.add(cyl(.32,.62,.85,9),'#9a7436',{p:[0,yb+1.5,0],v:.05});T.add(cyl(.1,.12,.25,6),'#9a7436',{p:[0,yb+2.0,0]});T.add(ico(.1,0),'#6e5228',{p:[0,yb+1.0,0]});
  T.add(cone(tw*.78,5.6,4),'#4a525d',{p:[0,yb+2.55+2.8,0],r:[0,Math.PI/4,0],v:.06,seed:S+70});
  T.add(cyl(.05,.07,1.4,5),PAL.iron,{p:[0,yb+2.55+5.6+.6,0]});T.add(ico(.22,1),HC(.4,2.3,2.0),{p:[0,yb+2.55+5.6+1.4,0]},BG);
  const sg=T.sub(0,0,tw/2,0);sg.add(new THREE.TorusGeometry(.98,.17,4,20),PAL.lime,{p:[0,yA+7.6,.06]});sg.add(new THREE.TorusGeometry(.76,.07,4,24),HC(.35,2.1,1.85),{p:[0,yA+7.6,.13]},BG);
  for(let i=0;i<4;i++)sg.add(box(.08,1.12,.06),HC(.4,2.2,1.9),{p:[0,yA+7.6,.14],r:[0,0,i*Math.PI/4]},BG);sg.add(ico(.17,1),HC(1.2,2.6,2.3),{p:[0,yA+7.6,.17]},BG);
  // great door
  sg.add(box(1.7,2.3,.14),PAL.door,{p:[0,yA+1.15,.03],v:.05,seed:S+90});sg.add(new THREE.CircleGeometry(.85,10,0,Math.PI),PAL.door,{p:[0,yA+2.3,.1]});
  for(const k of[-.42,0,.42])sg.add(box(.04,2.2,.05),PAL.woodD,{p:[k,yA+1.15,.11]});for(const k of[.6,1.8])sg.add(box(1.6,.08,.05),PAL.iron,{p:[0,yA+k,.12]});
  sg.add(new THREE.TorusGeometry(1.0,.18,4,10,Math.PI),PAL.lime,{p:[0,yA+2.3,.12]});for(const s of[-1,1])sg.add(box(.32,2.3,.34),PAL.lime,{p:[s*1.0,yA+1.15,.12]});
  sg.add(box(2.8,.25,1.1),PAL.stoneL,{p:[0,.1,.65],j:.02,seed:S+91});sg.add(box(3.4,.3,1.0),PAL.stone,{p:[0,-.12,1.5],j:.02,seed:S+92});
  for(const s of[-1,1]){banner(sg,[s*1.3,yA+5.5,.25],0,.8,2.3,'#2f5d5a','#c9a45c','#d8c9a6');sg.add(box(.06,.06,.7),PAL.iron,{p:[s*1.55,yA+2.9,.35]});sg.add(box(.16,.24,.16),HC(2.4,1.3,.5),{p:[s*1.55,yA+2.62,.66]},BG)}
  DOORS.hospice=sg.wp(0,0,2.4);
  const ap=sg.wp(2.25,0,1.5);SPOTS.aldous={x:ap.x,z:ap.z,ry:ry+.25};
  // lavender beds along the walls
  const R=mulberry(S);for(const sx of[-1,1])for(let i=0;i<10;i++){const p=K.wp(sx*(w/2+1.35),0,-6+i*1.3+(R()-.5)*.3);BF.add(part(ico(.24+R()*.08,1),i%3?'#7d68a8':'#6f7a3a',{p:[p.x,p.y+.2,p.z],s:[1,.9,1],j:.04,v:.12,seed:S+100+i+sx*20}))}
  // graveyard behind
  const G=K.sub(0,0,-len/2-4.4,0);G.add(new THREE.BoxGeometry(7.8,.8,.5,6,1,1),PAL.stone,{p:[0,.3,-3],j:.06,v:.08,seed:S+120});
  for(const s of[-1,1])G.add(new THREE.BoxGeometry(.5,.8,6,1,1,5),PAL.stone,{p:[s*3.9,.3,0],j:.06,v:.08,seed:S+121+s});
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){if(R()<.2)continue;const gx=-2.4+c*1.6+(R()-.5)*.3,gz=-1.9+r*1.55,t=(R()-.5)*.25,stone='#8f887c';
    if(R()<.25){G.add(box(.13,.95,.13),stone,{p:[gx,.45,gz],r:[0,0,t*.5]});G.add(box(.52,.12,.13),stone,{p:[gx,.7,gz]})}
    else{const sh=.6+R()*.35;mossTop(G.add(box(.55,sh,.15),stone,{p:[gx,sh/2,gz],r:[t*.4,0,t],j:.02,seed:S+130+r*4+c}),'#6f7a46',.8);G.add(cyl(.275,.275,.15,8,1),stone,{p:[gx,sh,gz],r:[Math.PI/2,0,t]})}}
  G.add(rodGeo([3,0,-2.2],[3,1.9,-2.2],.06,.06,5),PAL.iron,{});G.add(box(.18,.26,.18),HC(.4,1.9,1.6),{p:[3,1.75,-2.2]},BG);
  G.box(0,-3,7.8,.5,1);G.box(-3.9,0,.5,6,1);G.box(3.9,0,.5,6,1);
  K.box(0,0,w+1.9,len+.4,yT+4.4);T.box(0,0,tw+.5,tw+.5,th+8);
  return K}

function smithy(){const x=17,z=-15,ry=face(x,z,PLAZA.x,PLAZA.z),w=5.4,d=4.6,S=500;
  const K=cottage('smithy',x,z,ry,{seed:S,w,d,stone:true,sc:'#9c9282',roof:'slate',rise:2.4,chim:-1,wf:[1.3],dx:-.9,wb:[0],smoke:.4});
  const lx=w/2,LW=3.4,ra=Math.atan2(.85,LW);
  for(const sz of[-1,1]){K.add(rodGeo([lx+LW-.15,-.2,sz*(d/2+.2)],[lx+LW-.15,2.4,sz*(d/2+.2)],.12,.1,6),PAL.timberL,{});K.circ(lx+LW-.15,sz*(d/2+.2),.2)}
  K.add(box(.2,.2,d+.6),PAL.timber,{p:[lx+LW-.15,2.38,0]});K.add(box(LW+.6,.13,d+.9),ROOF.slate[0],{p:[lx+LW/2+.15,2.47+.85/2,0],r:[0,0,-ra],v:.07,seed:S+2});
  K.add(box(.18,.18,d+.6),PAL.timber,{p:[lx+.05,3.25,0]});
  const fx=lx+1.25,fz=-d/2+.95;K.add(new THREE.BoxGeometry(1.7,1.0,1.4,2,1,2),PAL.stone,{p:[fx,.5,fz],j:.04,seed:S+3});
  K.add(box(1.1,.1,.8),HC(3.4,1.05,.25),{p:[fx,1.03,fz],v:.2},BG);K.add(cyl(.32,.88,1.0,4),PAL.stone,{p:[fx,2.0,fz],r:[0,Math.PI/4,0],j:.03,seed:S+4});
  K.add(new THREE.BoxGeometry(.62,2.7,.62,1,3,1),PAL.stone,{p:[fx,3.85,fz],j:.04,seed:S+5});K.add(box(.8,.2,.8),PAL.stoneL,{p:[fx,5.2,fz]});
  {const p=K.wp(fx,5.4,fz);W.chimneys.push({x:p.x,y:p.y,z:p.z,rate:.85})}
  K.add(box(.7,.45,.5),'#5a3e2a',{p:[fx-1.05,.8,fz],r:[0,0,.25]});K.add(box(.5,.12,.5),'#3a2b20',{p:[fx-1.05,1.05,fz],r:[0,0,.25]});
  K.box(fx-.2,fz,2.3,1.5,2.2);
  const ax=lx+1.7,az=.85;K.add(cyl(.3,.36,.55,7),PAL.woodD,{p:[ax,.27,az]});K.add(box(.3,.22,.2),'#3b3a3b',{p:[ax,.66,az]});K.add(box(.8,.18,.3),'#3b3a3b',{p:[ax,.86,az]});K.add(cone(.13,.42,5),'#3b3a3b',{p:[ax+.6,.86,az],r:[0,0,-Math.PI/2]});K.circ(ax,az,.55);
  {const p=K.wp(ax,0,az-.8),a=K.wp(ax,.97,az);SPOTS.bram={x:p.x,z:p.z,ry,anvil:a}}
  K.add(box(1.4,.55,.62),PAL.wood,{p:[lx+2.8,.28,-1.5],v:.06});K.add(box(1.28,.04,.5),'#2e4b52',{p:[lx+2.8,.5,-1.5]},BG);K.box(lx+2.8,-1.5,1.4,.62,1);
  barrel(K,lx+2.9,.0,.9,S+9);
  for(let i=0;i<4;i++)K.add(box(.06,.5+i*.05,.04),'#2f2d2c',{p:[lx+.06,1.6,-1.2+i*.3]});
  // sword rack and grindstone in front
  const Rk=K.sub(lx+1.7,0,d/2+1.5,0);for(const s of[-1,1])Rk.add(box(.1,1.2,.1),PAL.timber,{p:[s*.8,.6,0]});Rk.add(box(1.7,.08,.12),PAL.timber,{p:[0,1.0,0]});Rk.add(box(1.7,.08,.3),PAL.timber,{p:[0,.12,.08]});
  for(let i=0;i<4;i++){Rk.add(box(.07,1.0,.02),'#b9bcc0',{p:[-.55+i*.37,.62,.12],r:[-.18,0,0]});Rk.add(box(.24,.05,.05),'#6b4a2a',{p:[-.55+i*.37,1.12,.04]})}Rk.box(0,0,1.8,.5,1.3);
  const Gs=K.sub(-w/2-.9,0,d/2+.9,.4);Gs.add(cyl(.42,.42,.13,10),'#9a9488',{p:[0,.72,0],r:[0,0,Math.PI/2],v:.05});for(const s of[-1,1])Gs.add(box(.08,.75,.5),PAL.woodD,{p:[s*.18,.38,0]});Gs.box(0,0,.6,.8,1);
  woodpile(K,-w/2+1.2,-d/2-.75,0,3,S+20);
  W.forgeAt=K.wp(fx,1.4,fz);
  return K}

function apothecary(){const x=25,z=1,ry=face(x,z,PLAZA.x,PLAZA.z),w=5.8,d=4.8,S=600;
  const K=cottage('apothecary',x,z,ry,{seed:S,w,d,roof:'shingle',pl:'#d8cfb6',tb:'#3b2b21',rise:3.1,chim:1,wf:[],dx:-.6,wb:[-1.2,1.2],fl:true,shut:'#4f6f63',lamp:true});
  K.add(box(.07,.07,1.05),PAL.iron,{p:[-2.2,2.8,d/2+.5]});K.add(box(.75,.55,.06),'#33594f',{p:[-2.2,2.36,d/2+.95],v:.04});K.add(box(.3,.3,.07),'#c9a45c',{p:[-2.2,2.36,d/2+.95],r:[0,0,Math.PI/4]});
  for(const s of[-1,1])K.add(box(.02,.2,.02),PAL.iron,{p:[-2.2+s*.3,2.7,d/2+.95]});
  // potion shelf against the front wall
  const P=K.sub(1.45,0,d/2+.25,0);for(const s of[-1,1])P.add(box(.08,1.7,.42),PAL.woodD,{p:[s*.78,.85,0]});for(const y of[.45,.95,1.45])P.add(box(1.6,.06,.42),PAL.wood,{p:[0,y,0]});P.add(box(1.7,.08,.5),PAL.woodD,{p:[0,1.74,0]});
  const PC=[HC(.3,1.6,1.3),HC(1.4,.3,1.0),HC(1.8,1.0,.3),HC(.6,1.6,.4),HC(.5,.7,1.8)],R=mulberry(S);
  for(const y of[.45,.95,1.45])for(let i=0;i<5;i++){const bx=-.6+i*.3,bh=.14+R()*.12;P.add(cyl(.055,.06,bh,6),PC[Math.floor(R()*PC.length)],{p:[bx,y+.03+bh/2,(R()-.5)*.12]},BG);P.add(cyl(.02,.025,.06,4),'#8a6a45',{p:[bx,y+.06+bh,0]})}
  P.box(0,0,1.7,.5,1.8);
  // herb drying rack on the open side
  const Hr=K.sub(-w/2-1.3,0,.2,Math.PI/2);for(const s of[-1,1]){Hr.add(rodGeo([s*1.1-.3,0,0],[s*1.1,1.95,0],.05,.05,5),PAL.timberL,{});Hr.add(rodGeo([s*1.1+.3,0,0],[s*1.1,1.95,0],.05,.05,5),PAL.timberL,{})}
  Hr.add(rodGeo([-1.25,1.92,0],[1.25,1.92,0],.04,.04,5),PAL.timber,{});for(let i=0;i<7;i++)Hr.add(cone(.12,.42,5),['#6d7b3a','#8b7a45','#7a6a9a','#5f6e34'][i%4],{p:[-.9+i*.3,1.62,0],r:[Math.PI,0,0],j:.02,seed:S+i});Hr.box(0,0,2.6,.7,2);
  // cauldron
  const cx=-1.9,cz=d/2+2.0,C=K.sub(cx,0,cz,0);for(let i=0;i<3;i++){const a=i/3*TAU;C.add(dod(.2),PAL.stoneL,{p:[Math.sin(a)*.5,.1,Math.cos(a)*.5],j:.03,seed:S+30+i})}
  C.add(cyl(.56,.4,.62,9),'#2a2624',{p:[0,.55,0],v:.05});C.add(new THREE.TorusGeometry(.55,.06,4,12),'#2a2624',{p:[0,.86,0],r:[Math.PI/2,0,0]});
  C.add(cyl(.5,.5,.04,9),HC(.45,1.9,.7),{p:[0,.88,0]},BG);C.add(ico(.2,0),HC(3,1.1,.3),{p:[0,.14,0]},BG);
  for(let i=0;i<3;i++)C.add(cyl(.06,.06,.6,5),'#5a3e2a',{p:[0,.1,0],r:[Math.PI/2,i*1.05,0]});
  C.add(rodGeo([.2,.75,.05],[-.25,1.35,-.15],.025,.025,4),PAL.woodD,{});C.circ(0,0,.7);
  W.cauldron=K.wp(cx,.9,cz);{const p=K.wp(cx,0,cz-.95);SPOTS.wren={x:p.x,z:p.z,ry,pot:W.cauldron}}
  for(let i=0;i<6;i++){const p=K.wp(-w/2+.3+i*.55,0,d/2+3.4+(R()-.5)*.4);BF.add(part(ico(.22+R()*.1,1),['#6f8a3a','#7d68a8','#5f7a34','#c9a03a'][i%4],{p:[p.x,p.y+.18,p.z],s:[1,.8,1],j:.04,v:.1,seed:S+40+i}))}
  return K}

function hayShed(x,z,ry){const K=kit(BW,x,z,ry),S=950;for(const sx of[-1,1])for(const sz of[-1,1])K.add(rodGeo([sx*2,-.3,sz*1.5],[sx*2,sz>0?2.6:3.0,sz*1.5],.13,.11,6),PAL.timberL,{});
  for(const sz of[-1,1])K.add(box(4.3,.16,.16),PAL.timber,{p:[0,sz>0?2.55:2.95,sz*1.5]});const a=Math.atan2(.4,3);K.add(new THREE.BoxGeometry(5,.4,3.9,5,1,4),ROOF.thatch[0],{p:[0,3.02,0],r:[a,0,0],j:.06,v:.1,seed:S});
  hay(K,-1,-.6,0,S+1);hay(K,.4,-.6,0,S+2);hay(K,-.3,-.6,0,S+3,.56);hay(K,1.3,.5,.4,S+4);sack(K,-1.4,.8,S+5);K.box(0,-.2,4.2,3.2,3)}

/* ---------- the plaza and its lantern ---------- */
function plaza(){disc(PLAZA.x,PLAZA.z,PLAZA.r,8,46,'#8d8171','#817566',3);
  {const K=kit(BW,-3,7,.3);for(let i=0;i<10;i++){const a=i/10*TAU;K.add(box(.66,.85,.36),PAL.stoneL,{p:[Math.sin(a)*1.02,.4,Math.cos(a)*1.02],r:[0,a,0],j:.03,seed:70+i})}
    K.add(new THREE.TorusGeometry(1.02,.22,4,10),PAL.stone,{p:[0,.88,0],r:[Math.PI/2,0,0],j:.02,seed:81});K.add(cyl(.86,.86,.06,10),'#1d2a2c',{p:[0,.45,0]});
    for(const s of[-1,1])K.add(box(.18,2.3,.18),PAL.timber,{p:[s*1.12,1.15,0]});K.add(cyl(.08,.08,2.5,6),PAL.timberL,{p:[0,2.0,0],r:[0,0,Math.PI/2]});
    for(const s of[1,-1])K.add(box(2.9,.08,1.15),ROOF.shingle[0],{p:[0,2.52,s*.4],r:[s*.62,0,0],v:.08,seed:82});
    K.add(cyl(.2,.16,.3,8),PAL.wood,{p:[.35,1.35,0]});K.add(cyl(.015,.015,.62,3),'#c2a878',{p:[.35,1.76,0]});K.add(box(.1,.1,.5),PAL.iron,{p:[1.25,1.95,0]});K.circ(0,0,1.4)}
  {const x=LANTERN.x,z=LANTERN.z,K=kit(BW,x,z,0),y=H(x,z);
    K.add(cyl(1.35,1.5,.4,8),PAL.stone,{p:[0,.05,0],j:.02,seed:90});K.add(cyl(1.0,1.1,.3,8),PAL.stoneL,{p:[0,.4,0],seed:91});K.add(cyl(.38,.48,1.5,8),PAL.stoneL,{p:[0,1.3,0],j:.02,seed:92});K.add(cyl(.58,.42,.25,8),PAL.stone,{p:[0,2.1,0]});
    for(let i=0;i<4;i++){const a=i/4*TAU+TAU/8;K.add(box(.06,1.15,.06),PAL.iron,{p:[Math.sin(a)*.44,2.8,Math.cos(a)*.44]})}
    for(const yy of[2.26,3.34])K.add(new THREE.TorusGeometry(.45,.04,4,12),PAL.iron,{p:[0,yy,0],r:[Math.PI/2,0,0]});
    K.add(cone(.64,.58,8),PAL.iron,{p:[0,3.62,0]});K.add(new THREE.TorusGeometry(.12,.03,4,8),PAL.iron,{p:[0,4.02,0]});
    for(let i=0;i<8;i++){const a=i/8*TAU;K.add(box(.04,.04,.36),'#c9a45c',{p:[Math.sin(a)*1.25,.27,Math.cos(a)*1.25],r:[0,a,0]})}
    K.circ(0,0,1.45);
    W.lanternCore=new THREE.Mesh(new THREE.IcosahedronGeometry(.24,1),M.flame);W.lanternCore.position.set(x,y+2.8,z);scene.add(W.lanternCore);
    W.lanternHalo=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(1.6,.85,.4),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));W.lanternHalo.scale.setScalar(3.4);W.lanternHalo.position.copy(W.lanternCore.position);scene.add(W.lanternHalo);
    W.lanternRing=new THREE.Mesh(new THREE.PlaneGeometry(5.6,5.6),new THREE.MeshBasicMaterial({map:TX.sigil,color:new THREE.Color(1.3,.72,.32),transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}));
    W.lanternRing.rotation.x=-Math.PI/2;W.lanternRing.position.set(x,y+.28,z);scene.add(W.lanternRing);
    W.lanternLight=new THREE.PointLight(0xffa060,22,17,2);W.lanternLight.userData.base=22;W.lanternLight.position.set(x,y+2.8,z);scene.add(W.lanternLight);
    SPOTS.lantern={x,z,y:y+2.8};const wd=Math.atan2(12-x,17-z);SPOTS.wake={x:x+Math.sin(wd)*1.18,z:z+Math.cos(wd)*1.18,ry:wd,seat:y+.56}}
  bigOak(-7,-3);
  {const bx=-5.2,bz=-1.2,ry=face(bx,bz,PLAZA.x,PLAZA.z);const K=kit(BW,bx,bz,ry);bench(K,0,0,0,7);SPOTS.hesk={x:bx+Math.sin(ry)*.05,z:bz+Math.cos(ry)*.05,ry,seat:H(bx,bz)+.5}}
  const stalls=[[-10.5,9.5,'#b8412f','#e8dcc2','fruit',1],[-11,1.5,'#3f6f8a','#e8dcc2','bread',2],[-6,15.2,'#6a7a3a','#e2cf9a','cloth',3]];
  for(const[x,z,a,b,g,s]of stalls){const K=stall(x,z,face(x,z,PLAZA.x,PLAZA.z),a,b,g,s*100);if(s===1){const p=K.wp(0,0,-.38);SPOTS.mara={x:p.x,z:p.z,ry:K.ry()}}}
  for(const a of[.55,1.5,2.5,3.45,4.75,5.65])lampPost(PLAZA.x+Math.sin(a)*(PLAZA.r+.4),PLAZA.z+Math.cos(a)*(PLAZA.r+.4),a+Math.PI);
  notice(4.2,-6.4,face(4.2,-6.4,PLAZA.x,PLAZA.z));
  {const K=kit(BW,8.6,-3.2,-.9);barrel(K,0,0,1,1);barrel(K,.8,.3,1,2);crate(K,.1,1.0,.3,1,0,3);crate(K,.1,1.0,.1,.8,.7,4);sack(K,-.7,.6,5)}
  {const K=kit(BW,-8.5,12.8,.4);crate(K,0,0,.2,1,0,6);sack(K,.8,.2,7);sack(K,.7,-.6,8);pumpkin(K,-.6,.7,1.2,9);pumpkin(K,-1,.1,.9,10)}
}
function stall(x,z,ry,cA,cB,goods,S){const K=kit(BW,x,z,ry),W2=2.6,D=1.5,R=mulberry(S);
  for(const sx of[-1,1])for(const sz of[-1,1]){const h=sz>0?2.15:2.55;K.add(cyl(.06,.075,h,5),PAL.timberL,{p:[sx*W2/2,h/2,sz*D/2]})}
  K.add(box(W2-.1,.82,.62),PAL.wood,{p:[0,.41,.38],v:.08,seed:S});K.add(box(W2+.12,.08,.82),PAL.timberL,{p:[0,.86,.36]});
  const n=5,sw=(W2+.5)/n,a=Math.atan2(.4,D);for(let i=0;i<n;i++)K.add(box(sw,.05,D+.75),i%2?cB:cA,{p:[-(W2+.5)/2+sw*(i+.5),2.37,.05],r:[a,0,0],v:.05,seed:S+i});
  for(let i=0;i<n*2;i++)K.add(cone(.15,.24,4),Math.floor(i/2)%2?cB:cA,{p:[-(W2+.5)/2+sw*(i+.5)/2,1.98,1.14],r:[Math.PI,Math.PI/4,0]});
  if(goods==='fruit'){for(let c=0;c<3;c++){K.add(box(.62,.2,.46),'#8a6a45',{p:[-.8+c*.8,1.0,.35]});const fc=['#b8322a','#8fa33a','#d98a2a'][c];for(let i=0;i<7;i++)K.add(ico(.08,0),fc,{p:[-.8+c*.8+(R()-.5)*.44,1.14+R()*.05,.35+(R()-.5)*.3],v:.1})}}
  else if(goods==='bread'){for(let i=0;i<7;i++)K.add(ico(.14,1),'#b07a3e',{p:[-1+i*.33,.98,.3+(R()-.5)*.2],s:[1.5,.7,.8],r:[0,R(),0],v:.08});K.add(cyl(.28,.22,.22,8),'#a07a4a',{p:[.9,1.0,.45]})}
  else{const cc=['#7a2622','#3f6f8a','#c9a45c','#5d7a33','#8a5bc4'];for(let i=0;i<5;i++)K.add(cyl(.11,.11,.7,8),cc[i],{p:[-.9+i*.45,1.02,.35],r:[Math.PI/2,0,0]})}
  crate(K,1.0,-1.1,.3,.9,0,S+20);if(R()<.7)barrel(K,-1.1,-1.1,.85,S+21);
  K.box(0,0,W2+.3,D+.3,2.6);return K}

/* ---------- training yard ---------- */
function fenceLine(ax,az,bx,bz,S,o={}){const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/2.1)),pts=[];
  for(let i=0;i<=n;i++){const x=lerp(ax,bx,i/n),z=lerp(az,bz,i/n),y=H(x,z);pts.push([x,y,z]);BW.add(part(rodGeo([x,y-.3,z],[x,y+(o.h||1.15),z],.08,.07,5),PAL.timberL,{seed:S+i}))}
  for(let i=0;i<n;i++)for(const hy of(o.rails||[.45,.9])){const a=pts[i],b=pts[i+1];BW.add(part(rodGeo([a[0],a[1]+hy,a[2]],[b[0],b[1]+hy,b[2]],.045,.045,4),PAL.wood,{v:.08,seed:S+i*3}))}
  addBox((ax+bx)/2,(az+bz)/2,L/2,.14,Math.atan2(-(bz-az),bx-ax),3)}
function yard(){const{x0,x1,z0,z1}=YARD,S=900;patch(x0,z0,x1,z1,'#b39a6b',19);
  fenceLine(x0,z0,10.4,z0,S);fenceLine(13.6,z0,x1,z0,S+10);fenceLine(x1,z0,x1,z1,S+20);fenceLine(x1,z1,x0,z1,S+30);fenceLine(x0,z1,x0,z0,S+40);
  for(const px of[10.3,13.7]){const K=kit(BW,px,z0,0);K.add(rodGeo([0,-.3,0],[0,4.3,0],.11,.09,6),PAL.timber,{});K.add(ico(.14,0),'#c9a45c',{p:[0,4.4,0]});banner(K,[px<12?-.55:.55,4.0,0],0,.8,2.1,'#7a2622','#c9a45c','#e0b060');K.circ(0,0,.2)}
  {const K=kit(BW,12,z0-.05,0);K.add(rodGeo([-1.7,3.5,0],[1.7,3.5,0],.07,.07,5),PAL.timber,{})}
  for(const[bx,bz]of[[9.3,12.9],[14.7,12.9]]){const K=kit(BW,bx,bz,0);K.add(new THREE.BoxGeometry(.7,.7,.7,1,1,1),PAL.stone,{p:[0,.35,0],j:.04,seed:bx*10});K.add(cyl(.42,.24,.42,7),PAL.iron,{p:[0,.9,0]});K.add(ico(.26,0),HC(2.3,.85,.2),{p:[0,1.15,0]},BG);K.circ(0,0,.5);W.flames.push(K.wp(0,1.25,0))}
  {const K=kit(BW,26.2,18.5,-Math.PI/2);for(const s of[-1,1])K.add(box(.12,1.4,.12),PAL.timber,{p:[s*1.1,.7,0]});for(const y of[.35,1.2])K.add(box(2.3,.08,.1),PAL.timber,{p:[0,y,0]});
    for(let i=0;i<5;i++){K.add(box(.08,1.05,.03),'#8a6a45',{p:[-.85+i*.42,.75,.1],r:[-.2,0,0]});K.add(box(.26,.05,.06),'#5a3e2a',{p:[-.85+i*.42,1.08,.04]})}
    K.add(rodGeo([1.6,0,.2],[1.75,2.3,.05],.03,.03,4),PAL.wood,{});K.add(cone(.06,.22,4),'#8f8e8a',{p:[1.76,2.4,.04]});K.add(cyl(.38,.38,.07,10),'#7a2622',{p:[-1.6,.8,.12],r:[Math.PI/2,0,0]});K.add(cyl(.12,.12,.09,8),'#c9a45c',{p:[-1.6,.8,.15],r:[Math.PI/2,0,0]});K.box(0,0,3.6,.5,1.5)}
  {const tx=25.4,tz=25.4,K=kit(BW,tx,tz,face(tx,tz,18,18));for(const s of[-1,1])K.add(rodGeo([s*.6,0,-.3],[s*.15,1.8,0],.05,.05,4),PAL.wood,{});K.add(rodGeo([0,0,-.7],[0,1.6,-.05],.05,.05,4),PAL.wood,{});
    for(const[r,c,z]of[[.72,'#c8a457',0],[.56,'#7a2622',.02],[.38,'#efe6d2',.04],[.18,'#c9a45c',.06]])K.add(cyl(r,r,.22,14),c,{p:[0,1.35,z+.08],r:[Math.PI/2-.12,0,0],v:.04});K.circ(0,-.1,.75)}
  {const K=kit(BW,18,26.3,0);hay(K,-2,0,0,S+50);hay(K,-.7,0,.1,S+51);hay(K,-1.4,0,0,S+52,.56);hay(K,4.8,.1,-.1,S+53)}
  {const K=kit(BW,x0+.7,21.5,Math.PI/2);bench(K,0,0,0,S+60)}
  {const K=kit(BW,x0+.8,16.2,0);barrel(K,0,0,1,S+61);K.add(cyl(.18,.15,.26,8),PAL.wood,{p:[.55,.13,.2]})}
  SPOTS.constance={x:12.2,z:16.9,ry:face(12.2,16.9,6.5,9.5)};
}

/* ---------- palisade, gates, towers ---------- */
function palisade(){const R=mulberry(404),logs=[];let a=0;
  while(a<TAU){if(Math.abs(angD(a,0))>GATE_A+.005&&Math.abs(angD(a,Math.PI))>GATE_A+.005)logs.push(a);a+=(.5/VR)*(.94+R()*.12)}
  const g=mergeGeometries([part(cyl(.25,.28,4.1,6),'#ffffff',{p:[0,1.55,0],v:.05,j:.015,seed:1}),part(cone(.25,.62,6),'#fff1dc',{p:[0,3.91,0],v:.05,seed:2})]);
  const im=new THREE.InstancedMesh(g,M.flat,logs.length),o=new THREE.Object3D(),c=new THREE.Color(),base=col(PAL.log);
  logs.forEach((a,i)=>{const r=VR+(R()-.5)*.14,x=Math.sin(a)*r,z=Math.cos(a)*r;o.position.set(x,H(x,z),z);o.rotation.set((R()-.5)*.05,R()*TAU,(R()-.5)*.05);o.scale.set(1,.86+R()*.24,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);c.copy(base).multiplyScalar(.8+R()*.36);im.setColorAt(i,c)});
  im.castShadow=im.receiveShadow=true;scene.add(im);W.palisade=im;
  const step=3.1/VR,rr=VR-.38;for(let a0=0;a0<TAU;a0+=step){const a1=a0+step,am=(a0+a1)/2;if(Math.abs(angD(am,0))<GATE_A+step*.6||Math.abs(angD(am,Math.PI))<GATE_A+step*.6)continue;
    const p0=[Math.sin(a0)*rr,0,Math.cos(a0)*rr],p1=[Math.sin(a1)*rr,0,Math.cos(a1)*rr];const y0=H(p0[0],p0[2]),y1=H(p1[0],p1[2]);
    for(const hy of[1.05,2.6])BW.add(part(rodGeo([p0[0],y0+hy,p0[2]],[p1[0],y1+hy,p1[2]],.09,.09,5),PAL.timber,{v:.08,seed:(a0*100)|0}))}
}
function gateFrame(K,S){for(const s of[-1,1]){K.add(rodGeo([s*5.75,-.6,0],[s*5.75,6.3,0],.46,.4,8),PAL.log,{j:.03,seed:S+s,v:.07});K.add(cone(.42,.7,8),PAL.log,{p:[s*5.75,6.65,0]});K.circ(s*5.75,0,.55)}
  K.add(rodGeo([-6.7,5.55,0],[6.7,5.55,0],.34,.34,8),PAL.log,{j:.02,seed:S+3});K.add(rodGeo([-6.2,4.65,0],[6.2,4.65,0],.22,.22,6),PAL.log,{seed:S+4});
  for(const s of[1,-1])K.add(box(14.2,.12,1.35),ROOF.shingle[0],{p:[0,6.22,s*.48],r:[s*.55,0,0],v:.08,seed:S+5})}
function leaf(K,dir,len,h,S){for(let x=.24;x<len;x+=.46){const lx=dir*x;K.add(rodGeo([lx,-.3,0],[lx,h,0],.24,.23,6),PAL.log,{v:.08,seed:S+(x*10|0)});K.add(cone(.23,.45,6),PAL.log,{p:[lx,h+.22,0]})}
  for(const y of[1.0,3.2])K.add(box(len,.26,.16),PAL.timber,{p:[dir*len/2,y,.27]});const ba=Math.atan2(len-.4,2.2);K.add(box(.2,Math.hypot(len-.4,2.2),.14),PAL.timber,{p:[dir*len/2,2.1,.27],r:[0,0,-dir*ba]});
  for(const y of[1.0,3.2])K.add(box(.5,.3,.2),PAL.iron,{p:[dir*.25,y,.3]})}
function gates(){
  {const K=kit(BW,0,-VR,0),S=1000;gateFrame(K,S);leaf(K.sub(-5.45,0,0,0),1,5.4,4.6,S+10);leaf(K.sub(5.45,0,0,0),-1,5.4,4.6,S+20);
    K.add(box(11.2,.36,.3),PAL.timber,{p:[0,2.2,.56],v:.06});for(const s of[-1,0,1])K.add(box(.3,.55,.25),PAL.iron,{p:[s*3.6,2.2,.48]});
    for(const s of[-1,1]){const a=[-4.3*s,3.9,.7],b=[4.3*s,.9,.7],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let i=0;i<=16;i++){const t=i/16;K.add(box(.22,i%2?.06:.1,i%2?.1:.05),'#4a4542',{p:[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+Math.sin(t*Math.PI)*-.25,.72+(s>0?.02:.05)],r:[0,0,ang]})}}
    K.add(box(.34,.42,.16),PAL.iron,{p:[0,2.4,.82]});K.add(new THREE.TorusGeometry(.12,.035,4,8,Math.PI),PAL.iron,{p:[0,2.6,.82]});
    K.add(new THREE.TorusGeometry(.62,.06,4,20),HC(.35,2.0,1.75),{p:[0,3.6,.36]},BG);for(let i=0;i<4;i++)K.add(box(.05,.86,.04),HC(.4,2.1,1.85),{p:[0,3.6,.37],r:[0,0,i*Math.PI/4]},BG);
    for(const bx of[-3.4,0,3.4]){const B=K.sub(bx,0,3,0);B.add(rodGeo([-1.4,.75,0],[1.4,.75,0],.16,.16,6),PAL.log,{});for(let i=0;i<4;i++){const px=-1.1+i*.73,d=i%2?1:-1;B.add(rodGeo([px,.05,-.8*d],[px,1.5,.8*d],.08,.05,5),PAL.log,{});B.add(rodGeo([px+.12,.05,.8*d],[px+.12,1.5,-.8*d],.08,.05,5),PAL.log,{})}B.box(0,0,3,1.7,1.6)}
    for(let i=0;i<5;i++)sack(K,-5+i*.6,1.3+(i%2)*.4,S+40+i);
    K.box(0,.3,11.6,1.4,6);
    {const p=K.wp(-2.6,0,4.6);SPOTS.isolde={x:p.x,z:p.z,ry:0}}
    lampPost(-6.6,-VR+2.4,Math.PI/2);}
  {const K=kit(BW,0,VR,Math.PI),S=1100;gateFrame(K,S);
    for(const s of[-1,1]){const Kl=K.sub(s*5.45,0,0,s>0?-1.4:-1.74);leaf(Kl,1,5.4,4.6,S+10+s*5);Kl.box(2.7,0,5.4,.6,5)}
    const tex=canvasTex(512,104,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='700 66px Cinzel, Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=6;g.fillStyle='#ead39a';g.fillText('KINDLEWICK',w/2,h/2+4)});
    K.add(box(4.3,.95,.14),PAL.woodD,{p:[0,3.95,0],v:.06});for(const s of[-1,1])K.add(box(.04,.3,.04),PAL.iron,{p:[s*1.8,4.5,0]});
    const mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:.7,emissive:new THREE.Color(.35,.22,.08),emissiveMap:tex,depthWrite:false});
    for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(4.0,.81),mat);m.position.copy(K.wp(0,3.95,s*.08));m.rotation.y=K.ry()+(s>0?0:Math.PI);scene.add(m)}
    {const p=K.wp(-3.6,0,3.0);SPOTS.dunn={x:p.x,z:p.z,ry:Math.PI}}
    lampPost(6.6,VR-2.4,-Math.PI/2);lampPost(-6.6,VR-2.4,Math.PI/2)}
  for(const sx of[-1,1])for(const sz of[-1,1])watchtower(sx*7.6,sz*Math.sqrt(VR*VR-7.6*7.6),1200+sx*10+sz*20);
}
function watchtower(x,z,S){const K=kit(BW,x,z,face(x,z,0,0)),h=4.4;
  for(const sx of[-1,1])for(const sz of[-1,1])K.add(rodGeo([sx*1.2,-.4,sz*1.2],[sx*1.0,h+1.0,sz*1.0],.17,.15,6),PAL.log,{seed:S+sx+sz*2});
  for(const sx of[-1,1]){K.add(rodGeo([sx*1.16,.3,-1.12],[sx*1.04,h-.2,1.04],.07,.07,5),PAL.timber,{});K.add(rodGeo([sx*1.16,.3,1.12],[sx*1.04,h-.2,-1.04],.07,.07,5),PAL.timber,{})}
  K.add(box(2.9,.2,2.9),PAL.wood,{p:[0,h,0],v:.06,seed:S});
  for(const[ax,az,ry]of[[0,1.38,0],[0,-1.38,0],[1.38,0,Math.PI/2],[-1.38,0,Math.PI/2]]){K.add(box(2.8,.1,.1),PAL.timber,{p:[ax,h+.95,az],r:[0,ry,0]});K.add(box(2.8,.08,.08),PAL.timber,{p:[ax,h+.5,az],r:[0,ry,0]})}
  for(const sx of[-1,1])for(const sz of[-1,1])K.add(rodGeo([sx*1.0,h+1.0,sz*1.0],[sx*.95,h+2.3,sz*.95],.09,.08,5),PAL.log,{});
  K.add(cone(2.35,1.6,4,1),ROOF.thatch[0],{p:[0,h+2.3+.8,0],r:[0,Math.PI/4,0],j:.06,v:.1,seed:S+5});
  for(const s of[-1,1])K.add(rodGeo([s*.35,0,1.6],[s*.35,h+.9,1.2],.05,.05,4),PAL.timberL,{});for(let i=1;i<10;i++){const t=i/10;K.add(box(.76,.06,.06),PAL.timberL,{p:[0,t*(h+.9),1.6-t*.4]})}
  K.add(cyl(.3,.2,.3,6),PAL.iron,{p:[.7,h+.25,.7]});K.add(ico(.2,0),HC(2.3,.85,.2),{p:[.7,h+.48,.7]},BG);W.flames.push(K.wp(.7,h+.55,.7));
  banner(K,[0,h+.9,-1.5],0,.9,2.0,'#7a2622','#c9a45c','#e0b060');
  K.box(0,0,2.8,2.8,h+2)}

/* ---------- outside the walls ---------- */
function windmill(){const x=WM.x,z=WM.z,ry=face(x,z,0,0),K=kit(BW,x,z,ry),S=700;
  K.add(cyl(3.4,3.7,1.6,8),PAL.stone,{p:[0,-.4,0],j:.05,seed:S});
  K.add(new THREE.CylinderGeometry(2.0,2.8,8.5,8,3),'#d4c8ad',{p:[0,.4+4.25,0],j:.06,v:.04,seed:S+1});
  K.add(cyl(2.55,2.6,.22,8),PAL.timber,{p:[0,3.2,0]});K.add(cyl(2.1,2.14,.26,8),PAL.timber,{p:[0,8.8,0]});
  K.add(cone(2.65,2.9,8),ROOF.shingle[0],{p:[0,10.3,0],j:.06,v:.08,seed:S+2});K.add(ico(.2,0),PAL.timber,{p:[0,11.8,0]});
  door(K.sub(0,0,2.72,0),0,{y0:.4,h:1.9,w:.95,seed:S+3});
  for(const a of[0,Math.PI/2,-Math.PI/2]){const F=K.sub(Math.sin(a)*2.33,0,Math.cos(a)*2.33,a);F.add(box(.5,.62,.1),'#2a2420',{p:[0,5.6,.02]});F.add(box(.62,.08,.16),PAL.timber,{p:[0,5.95,.05]})}
  K.add(cyl(.35,.35,1.3,8),PAL.timber,{p:[0,8.3,2.3],r:[Math.PI/2,0,0]});
  const BB=new Batch(),arm=(geo,c,lx,ly,a,o={})=>{const ca=Math.cos(a),sa=Math.sin(a);BB.add(part(geo,c,Object.assign({p:[lx*ca-ly*sa,lx*sa+ly*ca,o.z||0],r:[0,0,a]},o)))};
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;arm(box(.22,7.6,.18),PAL.timber,0,4.0,a);arm(box(1.5,6.0,.04),'#e4d9c2',.86,4.6,a,{z:-.06,v:.05,seed:S+i});for(let k=0;k<6;k++)arm(box(1.75,.06,.08),PAL.timberL,.8,1.9+k*1.1,a,{z:.03});arm(box(.06,6.2,.08),PAL.timberL,1.62,4.6,a,{z:.03})}
  BB.add(part(cyl(.42,.42,.4,8),PAL.timber,{r:[Math.PI/2,0,0]}));
  const blades=BB.build(M.flat),piv=new THREE.Group();piv.position.copy(K.wp(0,8.3,3.05));piv.rotation.y=ry;scene.add(piv);piv.add(blades);W.mill=blades;
  K.circ(0,0,3.3);const R=mulberry(S);for(let i=0;i<4;i++)sack(K,-2.6+i*.55,2.6+(R()-.5)*.4,S+20+i);cart(K,3.6,2.4,.8,S+30);
  for(let i=0;i<3;i++){const C=K.sub(-3.8,0,-1+i*.9,0);crate(C,0,0,R(),1,0,S+40+i)}}
function pond(){const R=mulberry(88),{x,z,r,wl}=POND,pierA=Math.atan2(1,0);
  for(let i=0;i<30;i++){const a=R()*TAU;if(Math.abs(angD(a,pierA))<.45)continue;const rr=r-.5+R()*1.8,cx=x+Math.sin(a)*rr,cz=z+Math.cos(a)*rr,cy=Math.max(H(cx,cz),wl-.35);
    for(let k=0;k<6;k++){const ox=cx+(R()-.5)*.8,oz=cz+(R()-.5)*.8,h=1.1+R()*.8;BF.add(part(cone(.035,h,3),R()<.5?'#6f7a3a':'#8a8a46',{p:[ox,cy+h/2-.1,oz],r:[(R()-.5)*.25,0,(R()-.5)*.25],seed:i*9+k}));if(R()<.35)BF.add(part(cyl(.045,.045,.22,4),'#5a3e2a',{p:[ox,cy+h-.15,oz]}))}}
  for(let i=0;i<16;i++){const a=R()*TAU,rr=R()*(r-2),px=x+Math.sin(a)*rr,pz=z+Math.cos(a)*rr;if(px>x+1&&Math.abs(pz-z-2)<2)continue;const s=.35+R()*.25;BW.add(part(cyl(s,s,.03,8),'#4f7a3a',{p:[px,wl+.07,pz],v:.1,seed:i}));if(R()<.4)BW.add(part(ico(.09,0),'#e7a7c0',{p:[px+.1,wl+.14,pz]}))}
  const P=kit(BW,x+r-.3,z+2,-Math.PI/2,.25);for(let i=0;i<19;i++)P.add(box(1.6,.08,.27),col('#7d5c3d').multiplyScalar(.85+R()*.3),{p:[0,0,-2.8+i*.31],r:[0,(R()-.5)*.04,0]});
  for(const s of[-1,1]){P.add(box(.12,.14,5.9),PAL.woodD,{p:[s*.7,-.1,0]});for(const pz of[-2.7,0,2.7])P.add(rodGeo([s*.76,-2.2,pz],[s*.76,.35,pz],.09,.09,5),PAL.woodD,{})}
  P.box(0,0,1.8,6,1);
  {const B=P.sub(1.6,wl-.25,2.2,.15);B.add(box(.9,.32,2.2),'#6a4a32',{p:[0,.12,0],v:.06});B.add(cone(.45,.8,4),'#6a4a32',{p:[0,.12,1.45],r:[Math.PI/2,Math.PI/4,0],s:[1,1,.55]});for(const zz of[-.5,.4])B.add(box(.86,.06,.26),PAL.wood,{p:[0,.3,zz]})}
  addObs(x,z,r+.6)}
function garden(){const gx=24,gz=48,R=mulberry(99);patch(gx-6,gz-4,gx+6,gz+4,'#5c4733',29);
  for(const rz of[-2.7,-.9,.9,2.7]){ribbon([[gx-5.4,gz+rz],[gx+5.4,gz+rz]],.5,'#4b3a2a',(rz*10)|0,.05);for(let i=0;i<9;i++){const px=gx-5+i*1.25+(R()-.5)*.4,pz=gz+rz+(R()-.5)*.3,K=kit(BW,px,pz,R()*3);
      BF.add(part(ico(.22,0),'#5d7a33',{p:[px+(R()-.5)*.5,H(px,pz)+.1,pz+(R()-.5)*.4],s:[1.4,.4,1.1],seed:i}));if(R()<.7)pumpkin(K,0,0,.8+R()*.7,(R()*1e3)|0)}}
  fenceLine(gx-6.2,gz-4.2,gx-1.4,gz-4.2,1300,{h:1,rails:[.5]});fenceLine(gx+1.4,gz-4.2,gx+6.2,gz-4.2,1310,{h:1,rails:[.5]});fenceLine(gx+6.2,gz-4.2,gx+6.2,gz+4.2,1320,{h:1,rails:[.5]});fenceLine(gx+6.2,gz+4.2,gx-6.2,gz+4.2,1330,{h:1,rails:[.5]});fenceLine(gx-6.2,gz+4.2,gx-6.2,gz-4.2,1340,{h:1,rails:[.5]});
  const K=kit(BW,gx,gz,-.4);K.add(rodGeo([0,-.3,0],[0,2.5,0],.07,.07,5),PAL.timber,{});K.add(box(1.7,.08,.08),PAL.timber,{p:[0,1.9,0]});
  K.add(box(.62,.85,.32),'#5b6a8a',{p:[0,1.7,0],v:.08});for(const s of[-1,1]){K.add(box(.5,.22,.22),'#5b6a8a',{p:[s*.55,1.9,0]});K.add(cone(.1,.3,5),PAL.straw,{p:[s*.88,1.9,0],r:[0,0,s*Math.PI/2]})}
  K.add(ico(.26,1),'#cdb48a',{p:[0,2.52,0],j:.02});K.add(cone(.3,.42,7),'#7a5a2e',{p:[0,2.95,0]});K.add(cyl(.5,.5,.04,9),'#7a5a2e',{p:[0,2.76,0]});K.add(cone(.16,.3,5),PAL.straw,{p:[0,1.2,0],r:[Math.PI,0,0]});K.circ(0,0,.4)}
function fields(){const x0=-30,x1=-7,z0=50,z1=68;patch(x0,z0,x1,z1,'#b99a4e',39);const R=mulberry(41);
  for(let i=0;i<9;i++){const zz=z0+1+i*2;ribbon([[x0+.6,zz],[x1-.6,zz]],.45,'#9c7f3e',100+i,.05)}
  for(const[hx,hz]of[[-26,55],[-19,61],[-11,56],[-15,65]]){const y=H(hx,hz);BW.add(part(cone(1.45,2.6,8,2),PAL.straw,{p:[hx,y+1.2,hz],j:.12,v:.1,seed:hx*7+hz}));BW.add(part(cone(.3,.5,6),'#a88a45',{p:[hx,y+2.6,hz]}));addObs(hx,hz,1.5)}
  fenceLine(x0,z0-.6,x1,z0-.6,1400,{h:1,rails:[.45]})}
function forest(){const R=mulberry(4242);
  const avoid=(x,z,m)=>{const r=Math.hypot(x,z);if(r<VR+4.5)return true;if(roadDist(x,z)<4+m)return true;if(Math.hypot(x-POND.x,z-POND.z)<POND.r+3.5+m)return true;if(Math.hypot(x-WM.x,z-WM.z)<9.5+m)return true;
    if(x>15&&x<33&&z>40&&z<56)return true;if(x>-33&&x<-4&&z>46&&z<71)return true;if(Math.hypot(x,z-44)<11||Math.hypot(x,z+44)<9)return true;
    for(const o of OBS)if(Math.abs(x-o.x)<o.r+m+1&&Math.abs(z-o.z)<o.r+m+1&&Math.hypot(x-o.x,z-o.z)<o.r+m+1)return true;return false};
  let n=0,t=0;while(n<160&&t<6000){t++;const a=R()*TAU,r=lerp(46,170,Math.pow(R(),.85)),x=Math.sin(a)*r,z=Math.cos(a)*r;if(NB(x*.018,z*.018)<-.3+R()*.5)continue;if(avoid(x,z,1.6))continue;
    const k=R(),s=.8+R()*.5;if((r>95&&k<.72)||k<.34)pine(x,z,s*1.12,R);else if(k<.82)oak(x,z,s,R);else birch(x,z,s,R);n++}
  for(let i=0,c=0;i<600&&c<70;i++){const a=R()*TAU,r=lerp(44,150,R()),x=Math.sin(a)*r,z=Math.cos(a)*r;if(avoid(x,z,.6))continue;rock(x,z,.3+R()*R()*1.4,R);c++}
  for(let i=0,c=0;i<600&&c<70;i++){const a=R()*TAU,r=lerp(43,95,R()),x=Math.sin(a)*r,z=Math.cos(a)*r;if(avoid(x,z,.3))continue;bush(x,z,.8+R()*.6,R);c++}
  // inside the walls
  for(const[x,z,k]of[[-20,6,'oak'],[-35,4,'oak'],[29,-8,'oak'],[-14,24,'birch'],[-25,-25,'pine'],[30,22,'birch'],[6,-23,'birch'],[-31,18,'pine'],[13,-34,'pine'],[-4,-24,'birch'],[33,-2,'pine'],[-18,-35,'pine'],[20,33,'oak'],[-26,30,'birch']]){
    if(insideBox(x,-1e9,z,2.4)||roadDist(x,z,true)<2.6||Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r+3||(x>YARD.x0-3&&x<YARD.x1+3&&z>YARD.z0-3&&z<YARD.z1+3))continue;
    let bad=false;for(const o of OBS)if(Math.hypot(x-o.x,z-o.z)<o.r+2.5){bad=true;break}if(bad)continue;
    k==='oak'?oak(x,z,1.05,R):k==='pine'?pine(x,z,1.15,R):birch(x,z,1,R)}
  for(let i=0,c=0;i<500&&c<30;i++){const a=R()*TAU,r=lerp(9,36,R()),x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(insideBox(x,-1e9,z,.9)||!insideBox(x,-1e9,z,2.6)||roadDist(x,z,true)<1.8||Math.hypot(x-PLAZA.x,z-PLAZA.z)<PLAZA.r+1)continue;if(x>YARD.x0-1.5&&x<YARD.x1+1.5&&z>YARD.z0-1.5&&z<YARD.z1+1.5)continue;
    let bad=false;for(const o of OBS)if(Math.hypot(x-o.x,z-o.z)<o.r+1.2){bad=true;break}if(bad)continue;bush(x,z,.6+R()*.35,R);c++}}

/* ---------- far horizon: mountains, the Tyrant's spire, the Spark ---------- */
function buildFar(){const B=new Batch(),R=mulberry(808),spA=Math.atan2(SPIRE.x,SPIRE.z);
  const pk=new THREE.Color(.17,.14,.18),sunC=new THREE.Color(1,.62,.38),hor=new THREE.Color(.6,.43,.31);
  const ring=(n,r0,r1,h0,h1,w0,w1,gap,fade)=>{for(let i=0;i<n;i++){const a=(i+R()*.6)/n*TAU,r=lerp(r0,r1,R());if(gap&&Math.abs(angD(a,spA))<gap)continue;const h=lerp(h0,h1,R()),w=lerp(w0,w1,R());
    const g=new THREE.ConeGeometry(w,h,7,4).toNonIndexed();g.deleteAttribute('uv');place(g,[Math.sin(a)*r,h/2-14,Math.cos(a)*r],[0,R()*TAU,0],[1,1,lerp(.7,1.25,R())]);jitter(g,w*.1,i+1+(r0|0));g.computeVertexNormals();
    const p=g.attributes.position,nn=g.attributes.normal,c=new Float32Array(p.count*3),hz=new THREE.Color(.46,.34,.28);
    for(let k=0;k<p.count;k+=3){const cy=(p.getY(k)+p.getY(k+1)+p.getY(k+2))/3,t=clamp((cy+14)/h,0,1),nd=Math.max(0,nn.getX(k)*SUN.x+nn.getY(k)*SUN.y+nn.getZ(k)*SUN.z);
      _cc.copy(hz).lerp(pk,Math.pow(t,.7)).lerp(sunC,nd*.22*t).lerp(hor,fade+(1-t)*.25);const v=.96+hash3(k,i,3,1)*.08;for(let j=0;j<3;j++){c[(k+j)*3]=_cc.r*v;c[(k+j)*3+1]=_cc.g*v;c[(k+j)*3+2]=_cc.b*v}}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));B.add(g)}};
  ring(30,300,360,80,150,70,120,.14,.08);ring(26,420,520,120,215,110,190,.1,.28);
  const m=B.build(new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),false,false);m.renderOrder=-5;W.farMesh=m;
  // G.P.T.: the Grand Plague Tyrant's spire on the northern horizon
  const sp=new THREE.Group();sp.position.set(SPIRE.x,-40,SPIRE.z);scene.add(sp);W.spire=sp;const SB=new Batch(),TB=new Batch(),dark=new THREE.Color(.12,.1,.14);
  let y=0,w=40;for(let i=0;i<15;i++){const h=lerp(26,15,i/14);SB.add(part(new THREE.BoxGeometry(w,h,w*.82),dark.clone().multiplyScalar(1+i*.035),{p:[0,y+h/2,0],r:[0,i*.34,0],v:.12,seed:i+1}));
    if(i%3===1)for(let k=0;k<4;k++){const a=k/4*TAU+i*.34,th=.9;SB.add(part(cone(w*.09,w*.6,4),dark,{p:[Math.sin(a)*w*.5,y+h*.7,Math.cos(a)*w*.5],r:[th*Math.cos(a),0,-th*Math.sin(a)],seed:i*10+k}))}
    for(let k=0;k<3;k++){const a=R()*TAU;TB.add(part(box(w*.06,h*.4,1),HC(.3,1.8,1.6),{p:[Math.sin(a)*w*.42,y+h*(.3+R()*.4),Math.cos(a)*w*.42],r:[0,a,0]}))}
    y+=h*.92;w*=.85}
  SB.add(part(cone(w*.75,70,4),dark,{p:[0,y+35,0]}));
  {const body=SB.build(new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),false,false);sp.add(body);W.spireBody=body}sp.add(TB.build(new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),false,false));
  W.spireRings=[];[[46,95,.25],[34,170,-.2],[22,235,.35]].forEach(([r,h,t])=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(r,1.2,4,64),M.teal);ring.position.y=h;ring.rotation.set(Math.PI/2+t,0,t*.6);sp.add(ring);W.spireRings.push(ring)});
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:new THREE.Color(.25,1.6,1.4),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));gl.scale.setScalar(150);gl.position.y=y+50;sp.add(gl);W.spireGlow=gl;
  // the Spark: the first lantern, still burning in the southern sky
  const mk=(s,c)=>{const sp2=new THREE.Sprite(new THREE.SpriteMaterial({map:TX.glow,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));sp2.scale.setScalar(s);sp2.position.copy(SPARK_DIR).multiplyScalar(1500);scene.add(sp2);return sp2};
  W.spark=[mk(330,new THREE.Color(.3,1.05,.95)),mk(80,new THREE.Color(1.6,2.8,2.6)),mk(900,new THREE.Color(.05,.2,.18))];
}

/* ---------- assembly ---------- */
function buildKindlewick(){
  for(const L of ROADS)ribbon(L,L===ROADS[0]||L===ROADS[1]?3.1:2.1,PAL.road,(L[0][0]*7+L[0][1])|0,.1);
  plaza();
  const H8=[
    ['c1',-27,-3,null,{seed:110,w:6.2,d:5,roof:'thatch',wf:[-1.9,1.9],chim:1,fl:true,shut:'#5d7a8c',studs:[-1.05,1.05],props:(K,b)=>{bench(K,1.9,b.d/2+.75,0,111);barrel(K,-b.w/2+.2,b.d/2+.8,1,112);woodpile(K,-b.w/2-.8,-.5,Math.PI/2,3,113)}}],
    ['c2',-23,15,null,{seed:210,w:5.6,d:4.6,two:true,roof:'shingle',pl:'#e2d6bc',wf:[1.5],dx:-1,chim:-1,shut:'#7a4a3a',fl:true,lamp:true,props:(K,b)=>{barrel(K,b.w/2-.3,b.d/2+.7,1,211);crate(K,b.w/2+.7,b.d/2+.4,.3,1,0,212);
      const L=K.sub(b.w/2+2.2,0,-.5,Math.PI/2);for(const s of[-1,1])L.add(rodGeo([s*2.2,-.2,0],[s*2.2,2.1,0],.06,.06,5),PAL.timberL,{});L.add(rodGeo([-2.2,2.0,0],[2.2,2.0,0],.012,.012,3),'#d8cfb8',{});
      [['#e8e0cc',.8],['#7a2622',.6],['#d8c9a3',.9],['#3f6f8a',.55]].forEach(([c,w],i)=>banner(L,[-1.45+i*.95,1.98,0],0,w,.75+i%2*.2,c,c,null));L.box(0,0,4.6,.3,2.2)}}],
    ['c3',-9,26,'road',{seed:310,w:5.4,d:4.6,roof:'thatch',pl:'#d6c39a',wf:[1.6],dx:-.8,chim:1,fl:true,shut:'#6b7d4a',props:(K,b)=>{cart(K,-b.w/2-1.6,1.2,.2,311);hay(K,-b.w/2-1.6,1.2,.2,312,.78);woodpile(K,b.w/2+1.0,-1.2,Math.PI/2,2,313)}}],
    ['c4',9,-30,'road',{seed:410,w:6,d:4.8,two:true,roof:'slate',pl:'#ddd0b4',tb:'#3a281e',wf:[-1.7,1.7],chim:-1,shut:'#4d6b5e',lamp:true,props:(K,b)=>{bench(K,-1.7,b.d/2+.75,0,411);barrel(K,1.6,b.d/2+.7,1,412)}}],
    ['c5',-6,-31,'road',{seed:510,w:5.2,d:4.4,roof:'tile',pl:'#e0cfa8',wf:[1.3],dx:-.8,chim:1,fl:true,props:(K,b)=>{sack(K,-b.w/2-.5,b.d/2-.2,511);sack(K,-b.w/2-.6,b.d/2-.9,512);pumpkin(K,1.4,b.d/2+.6,1.1,513)}}],
    ['c6',-32,-14,null,{seed:610,w:5.8,d:4.6,roof:'thatch',wf:[-1.6,1.6],chim:-1,shut:'#7a5a3a',studs:[-.95,.95],props:(K,b)=>{woodpile(K,b.w/2+.8,.2,Math.PI/2,3,611);barrel(K,1.7,b.d/2+.7,1,612)}}],
    ['c7',32,10,null,{seed:710,w:5.4,d:4.6,roof:'shingle',pl:'#e4d8bf',wf:[1.4],dx:-.9,chim:1,fl:true,shut:'#5d7a8c',props:(K,b)=>{bench(K,1.4,b.d/2+.75,0,711)}}],
    ['c8',22,-27,null,{seed:810,w:5.8,d:4.8,two:true,roof:'thatch',wf:[-1.6,1.6],chim:1,shut:'#6b7d4a',props:(K,b)=>{barrel(K,-1.6,b.d/2+.7,1,811);crate(K,-.4,b.d/2+.9,.4,.9,0,812);woodpile(K,-b.w/2-.8,-.3,Math.PI/2,3,813)}}]];
  const toRoad=[];
  for(const[n,x,z,mode,o]of H8){const ry=mode==='road'?face(x,z,0,z):face(x,z,PLAZA.x,PLAZA.z);cottage(n,x,z,ry,o);if(mode==='road')toRoad.push(n)}
  hospice();smithy();apothecary();hayShed(-17,29,face(-17,29,0,20));
  const lane=(L,w=1.7)=>{LANES.push(L);ribbon(L,w,PAL.lane,(L[1][0]*13+L[1][1]*7)|0,.08)};
  for(const n in DOORS){const D=DOORS[n];if(toRoad.includes(n)){lane([[Math.sign(D.x)*1.2,D.z],[D.x,D.z]]);continue}
    const dx=D.x-PLAZA.x,dz=D.z-PLAZA.z,l=Math.hypot(dx,dz);lane([[PLAZA.x+dx/l*(PLAZA.r-.6),PLAZA.z+dz/l*(PLAZA.r-.6)],[D.x,D.z]])}
  lane([[7.6,10],[12,13.2],[12,15.6]],2);
  yard();palisade();gates();windmill();pond();garden();fields();
  {const K=kit(BW,-3.8,33,.15);cart(K,0,0,0,1500);barrel(K,1.6,.6,1,1501);crate(K,1.5,-.4,.2,1,0,1502)}
  forest();buildFar();
  W.meshes={world:BW.build(M.flat),glow:BG.build(M.glow,false,false),leaf:BF.build(M.leaf),decal:BD.build(M.ground,false,true),cloth:BC.build(M.cloth)};
  W.forgeLight=new THREE.PointLight(0xff7a33,14,10,2);W.forgeLight.userData.base=14;W.forgeLight.position.copy(W.forgeAt);scene.add(W.forgeLight);
}
let _wT=0;
function updateWorld(dt,t,cam){
  if(W.mill)W.mill.rotation.z-=dt*.32;
  if(W.spireRings)W.spireRings.forEach((r,i)=>{r.rotation.z+=dt*(.05+i*.03)*(i%2?-1:1)});
  if(W.lanternCore){const f=1+Math.sin(t*7.3)*.05+Math.sin(t*13.1)*.03;W.lanternCore.scale.setScalar(f);W.lanternHalo.material.opacity=.78+Math.sin(t*5.1)*.12;W.lanternRing.rotation.z+=dt*.08;
    W.lanternLight.intensity=W.lanternLight.userData.base*(1+Math.sin(t*9.1)*.05+Math.sin(t*15.7)*.04)}
  if(W.forgeLight)W.forgeLight.intensity=W.forgeLight.userData.base*(.8+Math.sin(t*11)*.12+Math.sin(t*23.7)*.08);
  if(W.spark){const k=1+Math.sin(t*1.3)*.06;W.spark[0].scale.setScalar(330*k);W.spark[1].scale.setScalar(80*(1+Math.sin(t*3.1)*.08))}
  _wT-=dt;if(_wT>0)return;_wT=.11;
  const near=p=>!cam||(p.x-cam.x)**2+(p.z-cam.z)**2<3600;
  for(const f of W.flames)if(near(f)&&Math.random()<.7)emit(f.x,f.y,f.z,{n:1,c:[3.2,1.3,.4],sp:.25,up:1.1,grav:1.4,life:.9,size:.13,spread:.25});
  if(W.cauldron&&near(W.cauldron)&&Math.random()<.5)emit(W.cauldron.x,W.cauldron.y,W.cauldron.z,{n:1,c:[.5,2,.8],sp:.12,up:.6,grav:.6,life:.9,size:.12,spread:.6});
  if(W.forgeAt&&near(W.forgeAt)&&Math.random()<.35)emit(W.forgeAt.x,W.forgeAt.y-.3,W.forgeAt.z,{n:2,c:[3.4,1.4,.4],sp:.6,up:1.6,grav:-1,life:.7,size:.08,spread:.6});
}
