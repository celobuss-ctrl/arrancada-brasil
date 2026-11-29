// deixa o .glb bem menor: texturas sem transparência viram JPEG e a geometria é comprimida (meshopt)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {meshopt} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const [ent,sai]=process.argv.slice(2);const doc=await io.read(ent);
for(const t of doc.getRoot().listTextures()){const img=t.getImage();if(!img)continue;const s=sharp(Buffer.from(img));const md=await s.metadata();
 let opaco=!md.hasAlpha;if(!opaco){const st=await sharp(Buffer.from(img)).stats();opaco=st.isOpaque;}
 if(opaco){const j=await sharp(Buffer.from(img)).removeAlpha().jpeg({quality:82,mozjpeg:true}).toBuffer();if(j.length<img.byteLength){t.setImage(new Uint8Array(j));t.setMimeType('image/jpeg');t.setURI('');}}}
await doc.transform(meshopt({encoder:MeshoptEncoder,level:'medium'}));
await io.write(sai,doc);
