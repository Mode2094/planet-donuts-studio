'use strict';
// Parametric baked ring, a separate rolled glaze edge, and solid toppings.
// Positions, normals, sRGB pigment, and material are interleaved per vertex.
function donutGeometry(flavor) {
 const {sin,cos,PI,pow,abs,exp}=Math,T=PI*2;
 let seed=85+flavor*113;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const vec=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
 const unit=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
 const data=[],indices=[];
 function surface(m,n,fn){
  const offset=data.length/10;
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const [p,normal,c,mat]=fn(i/m,j/n);
   data.push(...p,...normal,...c,mat);
   if(i<m&&j<n){const a=offset+i*(n+1)+j,b=a+n+1;indices.push(a,b,a+1,b,b+1,a+1)}
  }
 }
 const cream=rgb(['ff629f','602812','afc74f','fff0d4','ec8830','a83992'][flavor]);
 const globs=Array.from({length:19},(_,i)=>[(i+random()*.4)*T/19,.058+random()*.042,.19+random()**2*.65]);
 function edge(u){
  let v=.47+.048*sin(9*u)+.043*cos(17*u);
  for(const [c,w,d] of globs){const a=abs(u-c);v-=d*exp(-pow(Math.min(a,T-a)/w,2))}
  return v
 }
 function point(u,v,depth){
  const a=.641+.009*sin(u*5)+.006*cos(8*u+.3);
  const b=.342+.009*cos(6*u+1.2)+.006*sin(3*v+11*u)+.003*sin(17*u-7*v)+depth;
  const r=a+b*cos(v), z=b*.91*sin(v)+.011*sin(3*u)+.009*cos(5*u+1);
  return [r*cos(u),r*sin(u),z]
 }
 const normal=(u,v)=>unit([cos(u)*cos(v),sin(u)*cos(v),sin(v)*1.1]);
 surface(128,48,(s,t)=>{
  const u=s*T,v=t*T,p=point(u,v,0),belt=exp(-pow((p[2]+.04)*15,2)),bake=sin(11*u+v*6)*.022+sin(7*u-5*v)*.027+(random()-.5)*.074;
  return [p,normal(u,v),[.87+bake+.1*belt,.47+bake+.24*belt,.13+bake+.16*belt],0]
 });
 const icing=(s,t)=>{
  const u=s*T,v0=edge(u),v1=PI-.08+.18*sin(11*u)+.14*cos(5*u),v=v0+(v1-v0)*t;
  const depth=.034+.006*sin(8*u+v)+.004*cos(7*v-3*u)-.04*(exp(-t*120)+exp(-(1-t)*120));
  return point(u,v,depth)
 };
 surface(256,42,(s,t)=>{
  const e=.0001,p=icing(s,t),a=vec(icing(s+e,t),icing(s-e,t),-1),b=vec(icing(s,t+e),icing(s,t-e),-1);
  return [p,unit(cross(a,b)),cream,1]
 });
 function bead(p,x,y,z,r,l,h,color,style,mat){
  const angular=style===1?5:8,rings=style===1?4:6;
  surface(angular,rings,(s,t)=>{
   const a=s*T,b=(t-.5)*PI,cb=cos(b),sb=sin(b),k=style===1?.71+random()*.51:1;
   const N=vec(vec(x.map(v=>v*cb*cos(a)),y,cb*sin(a)),z,sb);
   let P=vec(vec(p,x,r*k*cb*cos(a)),y,r*k*cb*sin(a));
   P=vec(P,z,h*sb+(t<.5?-l:l));
   return [P,N,color,mat]
  })
 }
 const colours=[['fff2c8','ffc807','ff354f','08aadc','90de33','942dde','fffdfd','ff2790'],['331610','532119','76341b'],['506119','839327','d3d93d','8f6538'],['321a19','190e0b','44211a'],['b6641c','ffd78a','ce7c20'],['e792f4','ad4cb6','ffe2f5']][flavor].map(rgb);
 const rod=flavor===0,pearl=flavor===5;
 const count=[220,102,330,252,250,102][flavor];
 for(let i=0;i<count;i++){
  const u=random()*T,v=.62+random()*1.87,N=normal(u,v),tangent=[-sin(u),cos(u),0],a=random()*T;
  const along=vec(tangent.map(x=>x*cos(a)),cross(tangent,N),sin(a)),across=cross(N,along);
  const r=rod?.012+random()*.009:pearl?.013+random()*.023:.011+random()**2*(flavor===3?.055:.032);
  const center=point(u,v,.034+r*.75),C=colours[Math.floor(random()*colours.length)];
  bead(center,across,N,along,r,rod?.031:0,r*(rod||pearl?1:1.3),C,rod||pearl?0:1,pearl?3:rod?2:0);
 }
 if([1,4,5].includes(flavor)){
  const color=rgb(flavor===5?'ffe6cd':flavor===1?'ad5b36':'ffbe62');
  for(let i=0;i<16;i++){
   const path=t=>{const v=.48+2.22*t,u=i*T/16+.24*cos(v)+.035*sin(i+v*3);return [point(u,v,.053),normal(u,v)]};
   surface(26,6,(s,t)=>{
    const [p,N]=path(s),D=unit(vec(path(s+.001)[0],path(s-.001)[0],-1));
    const n=unit(vec(N.map(x=>x*cos(t*T)),cross(D,N),sin(t*T)));
    return [vec(p,n,.014+.004*sin(i*3+s*5)),n,color,1]
   })
  }
 }
 if(data.length/10>65535)throw Error('Mesh exceeds index range');
 return {vertices:new Float32Array(data),indices:new Uint16Array(indices)}
}
function makeGlaze(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});
 const vertex=`
 attribute vec3 point,normal,pigment;attribute float material;
 uniform vec2 angle;
 varying vec3 N,C,P;varying float M;
 vec3 rotate(vec3 p){
  vec2 c=cos(angle),s=sin(angle);
  vec3 q=vec3(c.x*p.x-s.x*p.y,s.x*p.x+c.x*p.y,p.z);
  float y=q.y*c.y-q.z*s.y;return vec3(.925*q.x-.38*y,.38*q.x+.925*y,q.y*s.y+q.z*c.y);
 }
 void main(){
  vec3 p=rotate(point);gl_Position=vec4(.855*p.xy,-.48*p.z,1.-.14*p.z);
  N=rotate(normal);C=pigment;P=point;M=material;
 }`;
 const fragment=`
 precision highp float;
 varying vec3 N,C,P;varying float M;
 float rand(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec3 a=vec3(1.,0.,0.),b=a.zxy,c=a.yzx;
  return mix(mix(mix(rand(i),rand(i+a),f.x),mix(rand(i+b),rand(i+a+b),f.x),f.y),
  mix(mix(rand(i+c),rand(i+c+a),f.x),mix(rand(i+c+b),rand(i+c+b+a),f.x),f.y),f.z);
 }
 void main(){
  float grit=rand(floor(P*430.))-.5;
  float rough=noise(P*66.)-.5;
  float dough=1.-step(.5,M);
  vec3 n=normalize(N+(vec3(grit,rough,grit*rough))*(.022+dough*.36));
  vec3 key=normalize(vec3(-.48,.72,.62));
  float diffuse=max(dot(n,key),0.);
  float ao=smoothstep(.20,.57,length(P.xy));
  vec3 base=C*(.78+.21*ao)*(.91+.14*noise(P*10.)+rough*(.04+.29*dough)+grit*(.024+.22*dough));
  vec3 col=base*(.79+.33*diffuse+.075*n.y+.08*n.z);
  col*=1.-dough*.20*smoothstep(.01,.13,P.z);
  col+=vec3(.09,.035,.01)*max(0.,-n.y);
  vec3 view=vec3(0.,0.,1.),R=reflect(-view,n);
  float spec=pow(max(0.,dot(n,normalize(key+view))),45.);
  vec3 h=normalize(vec3(.78,.48,.24));
  float rim=pow(1.-abs(n.z),3.);
  float strip=smoothstep(.91,.965,dot(R,h))*(1.-smoothstep(.026,.09,abs(R.y-h.y)));
  float box=smoothstep(.87,.96,dot(R,key))*(1.-smoothstep(.06,.12,abs(R.x-key.x)));
  float light=spec*.42+strip*.72+box*.57+.075*max(n.y,0.)+rim*.18;
  if(M>2.5)light*=1.65;
  col+=vec3(1.,.95,.91)*light*(1.-.84*dough);
  gl_FragColor=vec4(col,1.);
 }`;
 let gpu=null;
 if(gl){
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(program,shader)
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 for(const [name,offs] of [['point',0],['normal',3],['pigment',6],['material',9]]){
  const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,offs===9?1:3,gl.FLOAT,false,40,offs*4)
 }
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const angle=gl.getUniformLocation(program,'angle');
 gpu={load(m){gl.bufferData(gl.ARRAY_BUFFER,m.vertices,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW)},draw(a,b,n){
 gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(angle,a,b);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)}}
 }
 const renderer=gpu||softwareRenderer(canvas);
 let a=.45,b=-.74,drag=null,active=false,frame=0,stamp=0,velocity=0,mesh;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function draw(now){
  if(!active)return;
  const dt=Math.min(64,now-stamp);
  if(dt>=(gpu?16:50)){
   if(!drag&&!reduce){a+=dt*(.00036+velocity);velocity*=.92}
   const d=Math.max(1,Math.min(gpu?1024:460,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))));
   if(canvas.width!==d)canvas.width=canvas.height=d;
   renderer.draw(a,b,mesh.indices.length);stamp=now
  }
  if(!reduce||drag)frame=requestAnimationFrame(draw)
 }
 function kick(){cancelAnimationFrame(frame);stamp=-100;frame=requestAnimationFrame(draw)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];velocity=0;kick()};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];a+=dx*.014;b-=dy*.014;velocity=Math.min(.005,Math.max(-.005,dx*.00017));drag=[e.clientX,e.clientY]};
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null;kick()};
 window.addEventListener('resize',()=>{if(active)kick()});
 return {change(i){mesh=donutGeometry(i);renderer.load(mesh);a=.41;b=-.74;if(active)kick()},run(v){active=v;if(v)kick();else cancelAnimationFrame(frame)}}
}
// Depth-buffered CPU fallback for browsers with WebGL disabled.
function softwareRenderer(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 let v,idx,work,buffer,depth;
 return {load(m){v=m.vertices;idx=m.indices;work=new Float32Array(v.length/10*6)},
 draw(a,b){
  const w=canvas.width,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  if(!buffer||buffer.width!==w){buffer=ctx.createImageData(w,w);depth=new Float32Array(w*w)}
  const out=buffer.data;out.fill(0);depth.fill(-2);
  for(let i=0,j=0;i<v.length;i+=10,j+=6){
   const y=v[i]*sa+v[i+1]*ca,z=y*sb+v[i+2]*cb,scale=.427*w/(1-.14*z);
   work[j]=w/2+(v[i]*ca-v[i+1]*sa)*scale;work[j+1]=w/2-(y*cb-v[i+2]*sb)*scale;work[j+2]=z;
   const u=v[i+3]*sa+v[i+4]*ca,nx=v[i+3]*ca-v[i+4]*sa,ny=u*cb-v[i+5]*sb,nz=u*sb+v[i+5]*cb;
   const diffuse=Math.max(0,-.48*nx+.66*ny+.58*nz);
   const spec=Math.pow(Math.max(0,-.27*nx+.4*ny+.875*nz),36)*(v[i+9]?127:13);
   const f=(.68+.38*diffuse+.09*ny+.055*nz)*255;
   for(let k=0;k<3;k++)work[j+3+k]=v[i+6+k]*f+spec;
  }
  for(let i=0;i<idx.length;i+=3){
   const A=idx[i]*6,B=idx[i+1]*6,C=idx[i+2]*6,x=work[A],y=work[A+1],u=work[B],v=work[B+1],p=work[C],q=work[C+1];
   const d=(v-q)*(x-p)+(p-u)*(y-q);if(Math.abs(d)<.0001)continue;
   const x0=Math.max(0,Math.ceil(Math.min(x,u,p))),x1=Math.min(w-1,Math.max(x,u,p)),y0=Math.max(0,Math.ceil(Math.min(y,v,q))),y1=Math.min(w-1,Math.max(y,v,q));
   for(let r=y0;r<=y1;r++)for(let c=x0;c<=x1;c++){
    const f=((v-q)*(c-p)+(p-u)*(r-q))/d,g=((q-y)*(c-p)+(x-p)*(r-q))/d,h=1-f-g;
    if(f<0||g<0||h<0)continue;
    const n=r*w+c,z=f*work[A+2]+g*work[B+2]+h*work[C+2];if(z<depth[n])continue;depth[n]=z;
    for(let k=0;k<3;k++)out[n*4+k]=f*work[A+3+k]+g*work[B+3+k]+h*work[C+3+k];
    out[n*4+3]=255
   }
  }
  ctx.putImageData(buffer,0,0)
 }}
}
