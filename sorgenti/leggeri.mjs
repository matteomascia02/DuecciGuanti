// versione leggera dei modelli e delle texture iniziali
import{NodeIO}from'@gltf-transform/core';import{ALL_EXTENSIONS}from'@gltf-transform/extensions';import{quantize,prune,dedup,weld,simplify}from'@gltf-transform/functions';import{MeshoptSimplifier}from'meshoptimizer';import fs from'fs';import{execFileSync as x}from'child_process';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);await MeshoptSimplifier.ready;
for(const n of['singer','shears']){const d=await io.read(`site_v5/assets/${n}.glb`);
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())p.setAttribute('TANGENT',null);
 for(const T of d.getRoot().listTextures()){fs.writeFileSync('ext/i.webp',T.getImage());x('python3',['-c',"from PIL import Image;i=Image.open('ext/i.webp').convert('RGB');i.save('ext/o.webp',quality=74,method=6)"]);const o=fs.readFileSync('ext/o.webp');if(o.length<T.getImage().length)T.setImage(new Uint8Array(o))}
 const t=[prune(),dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:n=='shears'?.25:.4,error:n=='shears'?.001:.0002})];
 await d.transform(...t,quantize({quantizePosition:16,quantizeTexcoord:14,quantizeNormal:10}),prune());
 const b=await io.writeBinary(d);fs.writeFileSync(`site/assets/${n}.glb`,b);fs.writeFileSync(`site/assets/${n}.json`,JSON.stringify(Buffer.from(b).toString('base64')));let g=0,v=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){g+=p.getIndices().getCount()/3;v+=p.getAttribute('POSITION').getCount()}console.log(n,b.length,g,v)}
