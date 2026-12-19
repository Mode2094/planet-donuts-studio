// Run with Node from this directory. Each glTF has separate baked, icing and topping primitives.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};vm.runInNewContext(fs.readFileSync('glaze.js','utf8'),ctx);
const names=['Strawberry-Pop','Double-Choco','Pistachio-Crunch','Cookies-and-Cream','Caramel-Crunch','Berry-Swirl'];
fs.mkdirSync('models',{recursive:true});
for(const [id,name] of names.entries()){
 const {vertices:v,indices:idx}=ctx.donutGeometry(id),N=v.length/10;
 assert(v.every(Number.isFinite));assert(idx.every(i=>i<N));
 const doc={asset:{version:'2.0',generator:'Planet Box Studio'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{name,primitives:[]}],materials:[],buffers:[],bufferViews:[],accessors:[]};
 const parts=[];let offset=0;
 function stream(data,type,extra={}){
  const bin=Buffer.from(data.buffer),flag=type==='VEC3';
  doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bin.length,target:flag?34962:34963});
  doc.accessors.push({bufferView:doc.bufferViews.length-1,componentType:flag?5126:5123,count:data.length/(flag?3:1),type,...extra});
  const pad=Buffer.alloc((4-bin.length%4)%4);parts.push(bin,pad);offset+=bin.length+pad.length;return doc.accessors.length-1;
 }
 const positions=[],normals=[],colors=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],groups=[[],[],[]];
 for(let i=0;i<v.length;i+=10){
  const p=[v[i],v[i+2],-v[i+1]],n=[v[i+3],v[i+5],-v[i+4]],len=Math.hypot(...n);
  positions.push(...p);normals.push(...n.map(x=>x/len));
  for(let k=0;k<3;k++){colors.push(Math.min(1,v[i+6+k])**2.2);min[k]=Math.min(min[k],p[k]);max[k]=Math.max(max[k],p[k])}
 }
 const attributes={POSITION:stream(new Float32Array(positions),'VEC3',{min,max}),NORMAL:stream(new Float32Array(normals),'VEC3'),COLOR_0:stream(new Float32Array(colors),'VEC3')};
 for(let j=0;j<idx.length;j+=3){
  const [a,b,c]=idx.slice(j,j+3),i=a*3;
  const side=k=>[0,1,2].map(r=>positions[3*k+r]-positions[i+r]);
  const [x,y,z]=side(b),[l,m,n]=side(c);
  const dot=(y*n-z*m)*normals[i]+(z*l-x*n)*normals[i+1]+(x*m-y*l)*normals[i+2];
  groups[j<128*48*6?0:j<(128*48+256*42)*6?1:2].push(a,dot<0?c:b,dot<0?b:c);
 }
 groups.forEach((group,i)=>{
  doc.materials.push({name:['Brioche','Glaze','Toppings'][i],doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:[.86,.21,.41][i]}});
  doc.meshes[0].primitives.push({attributes,indices:stream(new Uint16Array(group),'SCALAR'),material:i})
 });
 doc.buffers.push({byteLength:offset});let json=JSON.stringify(doc);json+=' '.repeat((4-json.length%4)%4);
 const bytes=Buffer.from(json),header=Buffer.alloc(20),bh=Buffer.alloc(8);
 [0x46546c67,2,28+bytes.length+offset,bytes.length,0x4e4f534a].forEach((n,i)=>header.writeUInt32LE(n,i*4));
 bh.writeUInt32LE(offset);bh.writeUInt32LE(0x004e4942,4);
 const result=Buffer.concat([header,bytes,bh,...parts]);assert.equal(result.length,result.readUInt32LE(8));
 fs.writeFileSync('models/'+name+'.glb',result);console.log(name,N,idx.length/3)
}
