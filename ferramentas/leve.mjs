// deixa um modelo 3D leve para celular: tira o interior, simplifica e reduz texturas
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {prune,dedup,weld,simplify,textureCompress,flatten,quantize} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';
import sharp from 'sharp';
const [,,ent,sai]=process.argv;
const INTERIOR=/interior|interieur|leather|cuir|cloth|seat|dash|gauge|needle|headliner|carpet|moquette|steering|volant|pedal|engine_bay|undercarriage|ciel_de_toit|bois/i;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(ent);const root=doc.getRoot();
const tri=()=>{let t=0;for(const m of root.listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();t+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3;}return Math.round(t);};
const antes=tri();let tirados=0;
for(const m of root.listMeshes())for(const p of m.listPrimitives()){const mat=p.getMaterial();if(mat&&INTERIOR.test(mat.getName())){p.dispose();tirados++;}}
for(const t of root.listTextures()){try{const im=t.getImage();if(!im)throw 0;await sharp(Buffer.from(im)).toBuffer();}catch(e){console.error('textura com erro removida:',t.getURI()||t.getName());t.dispose();}}
await MeshoptSimplifier.ready;
const alvo=90000,agora=tri(),ratio=Math.min(1,alvo/Math.max(1,agora));
await doc.transform(prune(),dedup(),flatten(),weld(),
  ...(ratio<1?[simplify({simplifier:MeshoptSimplifier,ratio,error:0.01})]:[]),
  textureCompress({encoder:sharp,targetFormat:'png',resize:[512,512]}),prune(),quantize());
console.log(JSON.stringify({arquivo:sai,triangulos_antes:antes,interior_removido:tirados,triangulos_depois:tri(),asset:root.getAsset()}));
await io.write(sai,doc);
