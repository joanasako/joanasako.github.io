/* The 3D room. Light is baked twice in Blender (lamp off, lamp on); this only moves the camera and blends the two. */
const R=(()=>{
 const cv=document.getElementById('room'),o={antialias:true,powerPreference:'high-performance'},g2=cv.getContext('webgl2',o),gl=g2||cv.getContext('webgl',o);
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,G={},sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
 const S={G,gl,cv,calm,W:1,H:1,tv:.313,th:.52,lamp:0,lampTo:0,dim:1,dimTo:1,focus:null,hover:null,px:0,py:0,mx:0,my:0,pan:0,key:[0,0,0,0],onframe:null,gain:1.28};
 const HOME={p:[0,-16,7],t:[0,1,3.3],u:[0,0,1],sx:0,sy:-.035,k:1}; let cur={...HOME},from=cur,to=HOME,t0=0,dur=1,busy=false,done=null,M=null,VP=null,ax=null;
 S.small=()=>innerWidth<=700;
 S.size=()=>{S.W=innerWidth;S.H=innerHeight;const d=Math.min(devicePixelRatio||1,2);cv.width=S.W*d;cv.height=S.H*d;const a=S.W/S.H;S.tv=.332;S.th=S.tv*a;const min=S.small()?.262:Math.min(.54,.40+a*.09);if(S.th<min){S.th=min;S.tv=min/a}};
 /* where the camera stands to look at something w by h, leaving room for a panel */
 S.look=(c,n,w,h,u)=>{const s=S.small(),d=s?Math.max(w/(.74*2*S.th),h/(.27*2*S.tv)):Math.max(w/(.4*2*S.th),h/(.66*2*S.tv));return{p:add(c,n,d),t:c,u:u||[0,0,1],sx:s?0:-.47,sy:s?.42:-.04,k:.12}};
 S.glass=pw=>{const d=7.1*S.W/(2*S.th*pw);return{p:[0,1.63-d,3.75],t:[0,1.63,3.75],u:[0,0,1],sx:0,sy:-60/S.H,k:0}};
 S.go=(v,ms=1500)=>new Promise(r=>{from={...cur};to=v||HOME;t0=performance.now();dur=calm?1:ms;busy=true;done?.();done=r});
 S.home=HOME;S.busy=()=>busy;S.before=null;S.snap=v=>{if(!busy)cur=v};S.blend=(a,b,s)=>({p:mix(a.p,b.p,s),t:mix(a.t,b.t,s),u:norm(mix(a.u,b.u,s)),sx:a.sx+(b.sx-a.sx)*s,sy:a.sy+(b.sy-a.sy)*s,k:a.k+(b.k-a.k)*s});S.ease=t=>ease(Math.max(0,Math.min(1,t)));
 const ease=t=>t*t*t*(t*(t*6-15)+10);
 function camera(){const pl=mix(cur.p,[0,0,0],0),k=cur.k; const f0=norm(sub(cur.t,pl)),r0=norm(cross(f0,cur.u)),u0=cross(r0,f0);
  let p=add(add(pl,r0,S.px*1.5*k+S.pan*(k>.9?1:0)),u0,S.py*.7*k), t=k>.9?add(cur.t,r0,S.pan*.9):cur.t; const f=norm(sub(t,p)),r=norm(cross(f,cur.u)),u=cross(r,f);ax={p,f,r,u};
  const a=1/S.th,b=1/S.tv,n=.3,z=70,A=(z+n)/(n-z),B=2*z*n/(n-z);
  /* rows: clip = P*V, then stored by column */
  const X=[...r,-dot(r,p)],Y=[...u,-dot(u,p)],Z=[...f,-dot(f,p)];
  const rows=[X.map((v,i)=>a*v+cur.sx*Z[i]),Y.map((v,i)=>b*v+cur.sy*Z[i]),Z.map((v,i)=>-A*v+(i==3?B:0)),Z];
  VP=rows;M=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)M[j*4+i]=rows[i][j]}
 const cl=q=>VP.map(r=>r[0]*q[0]+r[1]*q[1]+r[2]*q[2]+r[3]);
 S.project=q=>{const c=cl(q);return[(c[0]/c[3]+1)/2*S.W,(1-c[1]/c[3])/2*S.H]};
 /* css matrix that pins a w by h page to the monitor glass */
 S.pin=(w,h)=>{const o=[-3.55,1.62,5.775],e=[7.1/w,0,0],d=[0,0,-4.05/h],v=(r,q,i)=>r[0]*q[0]+r[1]*q[1]+r[2]*q[2]+i*r[3];const col=(q,i)=>{const x=v(VP[0],q,i),y=v(VP[1],q,i),c=v(VP[3],q,i);return[(x+c)/2*S.W,(c-y)/2*S.H,0,c]};
  const m=[...col(e,0),...col(d,0),0,0,1,0,...col(o,1)],k=m[15];return'matrix3d('+m.map(q=>+(q/k).toFixed(8)).join()+')'};
 S.pick=(x,y)=>{if(!ax)return null;const nx=(x/S.W*2-1-cur.sx)*S.th,ny=(1-y/S.H*2-cur.sy)*S.tv,d=norm(add(add(ax.f,ax.r,nx),ax.u,ny));let best=null,bt=1e9;
  for(const g of Object.values(G)){let a=0,b=1e9;for(let i=0;i<3;i++){let q=(g.mn[i]-ax.p[i])/d[i],w=(g.mx[i]-ax.p[i])/d[i];if(q>w)[q,w]=[w,q];a=Math.max(a,q);b=Math.min(b,w)}if(a<=b&&a<bt&&g.n!='wall'&&g.n!='kshelf'&&g.n!='pshelf'&&!g.out){bt=a;best=g.n}}return best};
 S.press=(x,y,w)=>{S.key=[x,y,w,1]};
 const tex=(u,img)=>{const t=u||gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);if(img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);const p=v=>(v&(v-1))==0;if(g2||p(img.width)&&p(img.height)){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}return t};
 /* a dropped file on weak internet gets two more tries */
 const again=async(f,k=2)=>{for(;;)try{return await f()}catch(e){if(!k--)throw e;await new Promise(r=>setTimeout(r,900))}},get=(u,f)=>again(async()=>{const r=await fetch(u);if(!r.ok)throw Error(u);return f(r)});
 const image=s=>again(()=>image1(s)),image1=async s=>{const i=new Image,up=new Promise((y,n)=>{i.onload=y;i.onerror=n});i.src=s;/* decode() can wait forever in a background tab */await Promise.race([i.decode(),up.then(()=>new Promise(r=>setTimeout(r,1200)))]);return i}; S.image=image;S.phone=i=>{G.phonescr.t=[tex(null,i),null];G.phonescr.t[1]=G.phonescr.t[0]};
 /* a picture, canvas or video on a named screen */
 S.paint=(n,a,b)=>{const g=G[n];if(!g?.t)return;tex(g.t[0],a);tex(g.t[1],b||a)};
 S.video=null;
 let pr,L={},vt=0;
 S.load=async tick=>{if(!gl)throw 0; const raw=await get('room/room.pack',r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=new DataView(raw).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n))),by=new Uint8Array(raw,4+n);
  /* unpack: three byte planes per column, stored as differences (see build/pack.mjs) */
  let at=0;const col=(m,put)=>{let p=0;for(let i=0;i<m;i++){const z=by[at+i]|by[at+m+i]<<8|by[at+2*m+i]<<16;p+=z&1?-(z+1)/2:z/2;put(i,p)}at+=3*m},P=new Float32Array(h.v*3),U=new Float32Array(h.v*2),I=new Uint32Array(h.t);
  h.q.forEach(([lo,s],c)=>col(h.v,c<3?(i,v)=>P[i*3+c]=lo+v*s:(i,v)=>U[i*2+c-3]=lo+v*s));col(h.t,(i,v)=>I[i]=v);
  if(!g2&&!gl.getExtension('OES_element_index_uint'))throw 0;
  const vs=`attribute vec3 p;attribute vec2 u;uniform mat4 m;uniform mat3 r;uniform vec3 o,c;uniform vec4 k;uniform float s;varying vec2 v;void main(){vec3 q=p;if(k.w>0.&&p.z>.19&&abs(p.x-k.x)<k.z&&abs(p.y-k.y)<.15)q.z-=.085*k.w;float h=max(0.,p.z-1.5);q.x+=s*h*h;v=u;gl_Position=m*vec4(r*(q-c)+c+o,1.);}`,
   fs=`precision mediump float;uniform sampler2D a,b;uniform float l,d;varying vec2 v;void main(){vec3 c=mix(texture2D(a,v).rgb,texture2D(b,v).rgb,l);gl_FragColor=vec4(c*d,1.);}`;
  pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(pr,x)}gl.linkProgram(pr);gl.useProgram(pr);
  for(const q of['r','c','m','o','k','s','a','b','l','d'])L[q]=gl.getUniformLocation(pr,q);gl.uniform1i(L.a,0);gl.uniform1i(L.b,1);
  const buf=(t,d)=>{gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,d,gl.STATIC_DRAW)};
  for(const[k,s,d]of[['p',3,P],['u',2,U]]){buf(gl.ARRAY_BUFFER,d);const l=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0)}
  buf(gl.ELEMENT_ARRAY_BUFFER,I);gl.enable(gl.DEPTH_TEST);
  let c=0;await Promise.all(h.g.map(async g=>{G[g.n]=g;g.off=[0,0,0];g.to=[0,0,0];g.mid=g.mn.map((v,i)=>(v+g.mx[i])/2);g.turn=[0,0];g.b=1;if(!['phonescr','camscr','platescr'].includes(g.n)){const x=tex(null,await image(`room/${g.n}_0.webp`));g.t=[x,x]}tick(++c/h.g.length/2)}));
  /* the dark room is ready; the lamplight follows */
  S.full=Promise.all(h.g.map(async g=>{if(!['phonescr','camscr','platescr'].includes(g.n))g.t[1]=tex(null,await image(`room/${g.n}_1.webp`));tick(++c/h.g.length/2)}));S.full.catch(()=>{});
  S.phone(await image('images/insight1.webp'));for(const n of['camscr','platescr'])if(!G[n].t){const c=document.createElement('canvas');c.width=c.height=2;G[n].t=[tex(null,c),tex(null,c)]}S.size();camera();requestAnimationFrame(frame)};
 let last=0;
 function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000);last=t;const e=1-Math.exp(-dt*7);S.before?.(dt);if(S.idle)return;
  if(busy){const q=Math.min(1,(t-t0)/dur),s=ease(q);cur=S.blend(from,to,s);if(q==1){busy=false;const d=done;done=null;d?.()}}
  if(!calm){S.px+=(S.mx-S.px)*e*.45;S.py+=(S.my-S.py)*e*.45}
  S.lamp+=(S.lampTo-S.lamp)*(1-Math.exp(-dt*(calm?99:9)));S.dim+=(S.dimTo-S.dim)*(1-Math.exp(-dt*(calm?99:7)));S.key[3]*=Math.exp(-dt*11);if(S.key[3]<.01)S.key[3]=0;camera();
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.012,.02,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(L.m,false,M);
  for(const g of Object.values(G)){for(let i=0;i<3;i++)g.off[i]+=(g.to[i]-g.off[i])*e*1.3;const f=S.focus,on=!f||f.includes(g.n),want=(f&&on?S.gain:on?1:.42)*(S.hover&&S.hover.includes(g.n)?1.22:1);g.b+=(want-g.b)*e;
   const[ty,tp]=g.turn,cy=Math.cos(ty),sy=Math.sin(ty),cp=Math.cos(tp),sp=Math.sin(tp);gl.uniformMatrix3fv(L.r,false,[cy,cp*sy,sp*sy,-sy,cp*cy,sp*cy,0,-sp,cp]);gl.uniform3fv(L.c,g.mid);gl.uniform3fv(L.o,g.off);gl.uniform4fv(L.k,g.n=='keyboard'?S.key:[0,0,0,0]);gl.uniform1f(L.s,g.n=='plant'&&!calm?Math.sin(t/1700)*.0045+S.px*.006:0);gl.uniform1f(L.l,g.n=='phonescr'||g.n=='camscr'?0:S.lamp);gl.uniform1f(L.d,g.b*(g.n=='phonescr'?.92:1)*(S.dim>.995?1:g.n=='lamp'||g.n=='lampbulb'?Math.max(S.dim,.8):g.n=='phonescr'||g.n=='camscr'?S.dim*S.dim:S.dim));
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.t[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.t[1]);gl.activeTexture(gl.TEXTURE0);gl.drawElements(gl.TRIANGLES,g.c,gl.UNSIGNED_INT,g.i*4)}
  if(S.video&&S.video.readyState>1&&!S.video.paused&&t-vt>40&&(!S.focus||S.focus.includes('camscr'))){vt=t;const g=G.camscr;gl.bindTexture(gl.TEXTURE_2D,g.t[0]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,S.video);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);g.t[1]=g.t[0]}
  S.onframe?.()}
 return S})();
