import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const doc=await io.read(process.argv[2]);const filtro=process.argv[3]?new RegExp(process.argv[3],'i'):null;
const out={};
for(const n of doc.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const b=getBounds(n);for(const p of m.listPrimitives()){const mat=p.getMaterial();const nm=mat?mat.getName():'?';
 const i=p.getIndices();const t=(i?i.getCount():p.getAttribute('POSITION').getCount())/3;const o=out[nm]=out[nm]||{t:0,partes:[]};o.t+=t;
 o.partes.push(b.min.map((v,k)=>((v+b.max[k])/2).toFixed(2)).join(',')+' tam '+b.max.map((v,k)=>(v-b.min[k]).toFixed(2)).join('x'));
 const c=mat&&mat.getBaseColorFactor();o.cor=c?c.slice(0,3).map(x=>x.toFixed(2)).join(','):'';o.tex=!!(mat&&mat.getBaseColorTexture());}}
for(const [k,v] of Object.entries(out).sort((a,b)=>b[1].t-a[1].t))if(!filtro||filtro.test(k))console.log(k.padEnd(22),String(Math.round(v.t)).padStart(7),'cor',v.cor,v.tex?'tex':'',' |',v.partes.slice(0,3).join(' ; '));
