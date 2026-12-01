// ================== EXTRAS v1.2: progresso, app, laterais, mapa ==================
(function(){
'use strict';
const VERSAO='5.0';
const URL_APP_NOVO='https://celobuss-ctrl.github.io/arrancada-brasil/';
const URL_JOGO=location.hostname.endsWith('github.io')?location.href.split('#')[0]:'https://claude.ai/artifact/8bkCQKBSMYVbUBwdF1BkDs';

// ---------- estilos ----------
const st=document.createElement('style');
st.textContent=`#menu{justify-content:flex-start}#menu>:first-child{margin-top:auto}#menu>:last-child{margin-bottom:auto}
.modalX{position:fixed;inset:0;background:#000c;z-index:50;display:none;align-items:center;justify-content:center;padding:14px}
.modalX.ativo{display:flex}
.modalX .caixa{background:#1f242b;border:3px solid #ffd23f;border-radius:18px;padding:18px;max-width:440px;width:100%;max-height:92vh;overflow:auto;text-align:center}
.modalX h3{margin:0 0 8px;font-size:22px}
.modalX textarea{width:100%;height:84px;margin:6px 0;border-radius:10px;border:2px solid #555;background:#111;color:#7CFC7C;font:12px monospace;padding:8px;user-select:text;-webkit-user-select:text;resize:none}
.modalX ol{text-align:left;line-height:1.5;padding-left:22px;margin:10px 0}
.modalX .ok{color:#7CFC7C;font-weight:800}.modalX .erro{color:#ff8a80;font-weight:800}
.menuMini{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.menuMini .btn{min-width:115px;font-size:16px;padding:12px 14px}
.versao{font-size:12px;opacity:.5}`;
document.head.appendChild(st);

// ---------- janela ----------
function fechar(){const m=document.getElementById('modalX');if(m)m.classList.remove('ativo');}
function modal(html){
 let m=document.getElementById('modalX');
 if(!m){m=document.createElement('div');m.id='modalX';m.className='modalX';document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m)fechar();});}
 m.innerHTML='<div class="caixa">'+html+'<div class="botoes" style="margin-top:14px"><button class="btn cinza peq" id="mxFechar">Fechar</button></div></div>';
 m.classList.add('ativo');m.querySelector('#mxFechar').onclick=fechar;return m;
}

// ---------- progresso: código para transferir ----------
const b64e=s=>btoa(unescape(encodeURIComponent(s)));
const b64d=s=>decodeURIComponent(escape(atob(s)));
const inteiro=(v,a,b,p)=>Number.isInteger(v)?Math.max(a,Math.min(b,v)):p;
function gerarCodigo(){
 // só vai no código o que foi mexido (fica bem mais curto)
 const carros={};
 for(const id in S.carros){const x=S.carros[id],o={};let mexeu=false;
  UPS.forEach(u=>{if(x[u.id]|0){o[u.id]=x[u.id]|0;mexeu=true;}});
  if(x.tem&&x.tem.length){o.tem=x.tem;mexeu=true;}
  if(x.vis){const v={};for(const k in x.vis)if(x.vis[k]!==visPadrao()[k]){v[k]=x.vis[k];mexeu=true;}if(Object.keys(v).length)o.vis=v;}
  const c=CARROS.find(c=>c.id===id);if(c&&x.cor&&x.cor!==c.cor){o.cor=x.cor;mexeu=true;}
  if(mexeu)carros[id]=o;}
 return 'ARB1-'+b64e(JSON.stringify({v:1,grana:S.grana,sel:S.sel,fase:S.fase,apelido:S.apelido,carros}));
}
function lerCodigo(txt){
 let t=String(txt||'').replace(/\s+/g,'');
 if(/%[0-9A-F]{2}/i.test(t)){try{t=decodeURIComponent(t);}catch(e){}}
 const i=t.toUpperCase().lastIndexOf('ARB1');if(i<0)return null;
 let b=t.slice(i+4).replace(/^-/,'').replace(/[^A-Za-z0-9+/=_-]/g,'').replace(/-/g,'+').replace(/_/g,'/').replace(/=+$/,'');
 while(b.length%4)b+='=';
 let d;try{d=JSON.parse(b64d(b));}catch(e){return null;}
 return d&&typeof d==='object'&&d.carros&&typeof d.carros==='object'?d:null;
}
// junta o progresso: fica sempre com o melhor dos dois (não perde nada)
function juntar(d){
 const ids=CARROS.map(c=>c.id);
 if(Number.isFinite(d.grana))S.grana=Math.max(S.grana,Math.min(1e9,Math.max(0,Math.floor(d.grana))));
 for(const id of ids){
  const x=d.carros[id];if(!x||typeof x!=='object')continue;const a=dadosCarro(id);
  UPS.forEach(u=>{a[u.id]=Math.max(a[u.id]|0,inteiro(x[u.id],0,u.max,0));});
  if(typeof x.cor==='string'&&/^#[0-9a-fA-F]{6}$/.test(x.cor))a.cor=x.cor;
  if(Array.isArray(x.tem))x.tem.forEach(k=>{if(typeof k!=='string')return;const i=k.indexOf(':'),cat=k.slice(0,i),val=k.slice(i+1);
   if(VIS[cat]&&VIS[cat].ops.some(o=>o[0]===val)&&!a.tem.includes(k))a.tem.push(k);});
  if(x.vis&&typeof x.vis==='object'){const v=visLimpo(x.vis);
   for(const k in v){if(VIS[k].ops.some(o=>o[0]===v[k]&&o[2]===0)||a.tem.includes(k+':'+v[k]))a.vis[k]=v[k];}}
  const n=inteiro(x.num,1,99,0);if(n)a.num=n;
 }
 if(ids.includes(d.sel))S.sel=d.sel;if(ids.includes(d.sel2))S.sel2=d.sel2;
 S.fase=Math.max(S.fase|0,inteiro(d.fase,0,1e6,0));
 if(typeof d.apelido==='string'&&d.apelido.trim())S.apelido=d.apelido.trim().slice(0,14);
 salvar();
}
function copiar(txt,ta,msg,okTxt){
 const ok=()=>{msg.className='ok';msg.textContent=okTxt;};
 const manual=()=>{try{ta.focus();ta.select();ta.setSelectionRange(0,txt.length);if(document.execCommand('copy')){ok();return;}}catch(e){}
  msg.className='erro';msg.textContent='Segure o dedo no código, escolha "Selecionar tudo" e depois "Copiar".';};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,manual);else manual();
}
function abrirProgresso(){
 const cod=gerarCodigo();
 const m=modal(`<h3>💾 Progresso</h3>
  <p class="dica" style="margin:0 auto 10px">Tudo que você melhora fica <b>salvo sozinho neste celular</b>. Para levar as melhorias para outro lugar (do app do Claude para o link, ou para outro celular), copie o código aqui e cole lá.</p>
  <b>1. Meu código</b><textarea id="mxCod" readonly></textarea>
  <button class="btn amarelo peq" id="mxCopiar">📋 Copiar meu código</button>
  <div style="height:16px"></div>
  ${location.hostname.endsWith('github.io')?'':'<div style="height:12px"></div><button class="btn peq" id="mxLevar" style="background:#00897b;box-shadow:0 5px 0 #00564d">📲 Levar tudo para o app novo</button><div style="height:4px"></div>'}
  <b>2. Trouxe um código de outro lugar?</b><textarea id="mxCola" placeholder="Cole aqui o código (começa com ARB1-)"></textarea>
  <button class="btn cinza peq" id="mxColar">📋 Colar</button> 
  <button class="btn azul peq" id="mxUsar">✅ Usar este código</button>
  <div id="mxMsg" style="margin-top:10px"></div>`);
 const ta=m.querySelector('#mxCod'),msg=m.querySelector('#mxMsg');ta.value=cod;
 m.querySelector('#mxCopiar').onclick=()=>copiar(ta.value,ta,msg,'Código copiado! Agora abra o jogo no outro lugar, toque em 💾 Progresso e cole no campo 2.');
 const lv=m.querySelector('#mxLevar');
 if(lv)lv.onclick=()=>{const link=URL_APP_NOVO+'#prog='+encodeURIComponent(ta.value);ta.value=link;
  copiar(link,ta,msg,'Link copiado! Agora abra o CHROME (não o Claude), cole na barra de endereço e entre. O app novo abre já com as melhorias.');};
 m.querySelector('#mxColar').onclick=async()=>{try{const t=await navigator.clipboard.readText();if(t){m.querySelector('#mxCola').value=t;m.querySelector('#mxUsar').click();return;}}catch(e){}
  msg.className='erro';msg.textContent='Não deu para colar sozinho: segure o dedo no campo acima e escolha Colar.';};
 m.querySelector('#mxUsar').onclick=()=>{
  const d=lerCodigo(m.querySelector('#mxCola').value);
  if(!d){msg.className='erro';msg.textContent='Código incompleto ou inválido. No outro lugar, toque em "Copiar meu código" (o botão amarelo) e cole aqui de novo.';return;}
  juntar(d);msg.className='ok';msg.textContent='Pronto! Melhorias transferidas e salvas neste celular. 🎉';
  ta.value=gerarCodigo();m.querySelector('#mxCola').value='';
  const g=document.getElementById('grMenu');if(g)g.textContent='💰 '+fmt(S.grana);
 };
}

// recebe o progresso vindo do app antigo (link com #prog=)
setTimeout(()=>{try{const h=location.hash;if(!h.startsWith('#prog='))return;const d=lerCodigo(decodeURIComponent(h.slice(6)));
 history.replaceState(null,'',location.pathname+location.search);
 if(d){juntar(d);const g=document.getElementById('grMenu');if(g)g.textContent='💰 '+fmt(S.grana);
  modal('<h3>🎉 Melhorias transferidas!</h3><p class="dica" style="margin:0 auto">O carro, as peças e o dinheiro já estão salvos neste app.</p>');}
 else modal('<h3>😕 Código inválido</h3><p class="dica" style="margin:0 auto">Volte no app antigo e toque de novo em 📲 Levar tudo para o app novo.</p>');}catch(e){}},400);


// ================== PRESENTE: R$ 100 MIL PARA CADA JOGADOR (uma vez por celular) ==================
setTimeout(()=>{try{if(S.bonus100k)return;S.grana=(S.grana|0)+100000;S.bonus100k=1;salvar();
 const g=document.getElementById('grMenu');if(g)g.textContent='💰 '+fmt(S.grana);
 modal('<h3>🎁 Presente!</h3><p class="dica" style="margin:0 auto">Você ganhou <b style="color:#7CFC7C">R$ 100.000</b> para montar o seu carro. Boa arrancada! 🏁</p>');}catch(e){}},900);
// ---------- baixar app (ícone na tela inicial) ----------
let pedidoInstalar=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedidoInstalar=e;});
function abrirApp(){
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document);
 const passos=ios
  ?'<ol><li>Abra o link do jogo no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta ↑).</li><li>Escolha <b>Adicionar à Tela de Início</b> e toque em <b>Adicionar</b>.</li></ol>'
  :'<ol><li>Abra o link do jogo no <b>Chrome</b>.</li><li>Toque nos <b>três pontinhos ⋮</b> lá em cima.</li><li>Escolha <b>Adicionar à tela inicial</b> (ou <b>Instalar app</b>) e confirme.</li></ol>';
 const m=modal(`<h3>📲 Baixar o app</h3>
  <p class="dica" style="margin:0 auto">Coloque o Arrancada Brasil na tela do celular, com ícone, igual a um aplicativo.</p>
  ${pedidoInstalar?'<div style="margin:12px 0"><button class="btn amarelo" id="mxInst">📲 INSTALAR AGORA</button></div>':''}
  ${passos}
  <button class="btn peq" id="mxLink">🔗 Copiar link do jogo</button>
  <textarea id="mxUrl" readonly style="height:40px"></textarea>
  <div id="mxMsg"></div>
  <p class="dica" style="margin:10px auto 0"><small>O progresso fica salvo no navegador onde você joga. Se trocar de lugar, use <b>💾 Progresso</b> para levar suas melhorias.</small></p>`);
 const ta=m.querySelector('#mxUrl'),msg=m.querySelector('#mxMsg');ta.value=URL_JOGO;
 m.querySelector('#mxLink').onclick=()=>copiar(URL_JOGO,ta,msg,'Link copiado! Cole no navegador.');
 const bi=m.querySelector('#mxInst');
 if(bi)bi.onclick=async()=>{try{pedidoInstalar.prompt();await pedidoInstalar.userChoice;}catch(e){}pedidoInstalar=null;fechar();};
}

// ---------- botões no menu ----------
(function(){
 const menu=document.getElementById('menu'),dica=menu&&menu.querySelector('.dica');if(!dica)return;
 const box=document.createElement('div');box.className='menuMini';
 box.innerHTML='<button class="btn cinza" id="bProg">💾 Progresso</button><button class="btn" id="bApp" style="background:#00897b;box-shadow:0 5px 0 #00564d">📲 Baixar app</button>';
 menu.insertBefore(box,dica);
 box.querySelector('#bProg').onclick=abrirProgresso;box.querySelector('#bApp').onclick=abrirApp;
 const v=document.createElement('div');v.className='versao';v.textContent='versão '+VERSAO;menu.appendChild(v);
})();

// ================== LATERAIS DOS CARROS ==================
// detalhes de cada modelo: molduras dos vidros, colunas, frisos, saias, piscas e tampa de combustível
const LAT={
 fusca:{moldura:'cromo',estribo:1,frisos:[[.74,'cromo']],respiros:1},
 uno:{moldura:'preto',coluna:1,pisca:1,tampa:1,antena:1},
 chevette:{moldura:'cromo',frisos:[[.6,'cromo']],tampa:1},
 saveiro:{moldura:'preto',pisca:1,saia:1,tampa:1,lantLat:[.0,.07,.64,.95]},
 gol:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,labioPreto:1,antena:1},
 p307:{moldura:'preto',coluna:1,pisca:1,frisos:[[.6,'preto']],tampa:1},
 omega:{moldura:'cromo',coluna:1,pisca:1,tampa:1,lantLat:[.01,.24,.7,.9],antena:1},
 opala:{moldura:'cromo',frisos:[[.8,'cromo']],tampa:1},
 p408:{moldura:'cromo',coluna:1,pisca:1,saia:1,tampa:1},
};
// lê a superfície lateral da carroceria 3D: devolve a meia-largura (z) em cada ponto (x,y)
function mapaLateral(body){
 const pos=body.geometry.attributes.position,x0=pos.getX(0);
 let R=1;while(R<pos.count&&Math.abs(pos.getX(R)-x0)<1e-7)R++;
 const K=(R+2)/2;if(!Number.isInteger(K)||K<4)return null;
 const sl=[];
 for(let i=0;(i+1)*R<=pos.count;i++){const x=pos.getX(i*R);if(sl.length&&x<=sl[sl.length-1].x)break;
  const pts=[];for(let j=0;j<K;j++)pts.push([pos.getY(i*R+j),pos.getZ(i*R+j)]);sl.push({x,pts});}
 if(sl.length<4)return null;
 const zEm=(pts,y)=>{let b=0;for(let j=0;j<pts.length-1;j++){const a=pts[j],c=pts[j+1],lo=Math.min(a[0],c[0]),hi=Math.max(a[0],c[0]);
   if(y<lo||y>hi)continue;const z=hi-lo<1e-6?Math.max(a[1],c[1]):a[1]+(c[1]-a[1])*(y-a[0])/(c[0]-a[0]);if(z>b)b=z;}return b;};
 return(x,y)=>{if(x<=sl[0].x)return zEm(sl[0].pts,y);const n=sl.length;if(x>=sl[n-1].x)return zEm(sl[n-1].pts,y);
  let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(sl[m].x<=x)lo=m;else hi=m;}
  const t=(x-sl[lo].x)/(sl[hi].x-sl[lo].x),za=zEm(sl[lo].pts,y),zb=zEm(sl[hi].pts,y);
  if(za<.05||zb<.05)return Math.min(za,zb);return za+(zb-za)*t;};
}
function lateral(g,c,cor){
 const cfg=LAT[c.id];if(!cfg)return;
 const body=g.inner.children.find(o=>o.userData&&o.userData.semMolde);if(!body)return;
 const zl=mapaLateral(body);if(!zl)return;
 const d=g.d,inner=g.inner,L=d.L;
 const M={cromo:new THREE.MeshStandardMaterial({color:0xeeeeee,metalness:1,roughness:.12}),
  preto:new THREE.MeshStandardMaterial({color:0x0c0c0c,metalness:.2,roughness:.45}),
  borracha:new THREE.MeshStandardMaterial({color:0x111111,roughness:.85}),
  lant:new THREE.MeshPhysicalMaterial({color:0x9a0000,emissive:0xff1a1a,emissiveIntensity:.45,roughness:.15,clearcoat:1}),
  pisca:new THREE.MeshPhysicalMaterial({color:0xff9100,emissive:0xff6d00,emissiveIntensity:.35,roughness:.15,clearcoat:1}),
  tinta:new THREE.MeshPhysicalMaterial({color:corL(cor),metalness:.45,roughness:.3,clearcoat:1,clearcoatRoughness:.05})};
 const add=m=>{m.castShadow=false;m.receiveShadow=true;inner.add(m);return m;};
 const naRoda=(x,y,folga)=>d.eixos.some(e=>Math.abs(x-e)<d.r*(1.2+(folga||0))&&y<d.r*2.3);
 // peça fina colada na lateral, dos dois lados, seguindo a inclinação da carroceria
 const tira=(x1,y1,x2,y2,alt,prof,salto,mat,lados)=>{
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);if(len<.008)return;
  const mx=(x1+x2)/2,my=(y1+y2)/2,z=zl(mx,my);if(z<.15)return;
  const z2=zl(mx,my+.04);let dz=z2>.1?(z2-z)/.04:0;dz=Math.max(-1.2,Math.min(.3,dz));
  for(const s of (lados||[-1,1])){const m=new THREE.Mesh(new THREE.BoxGeometry(len+.006,alt,prof),mat);
   m.position.set(mx,my,s*(z+salto));m.rotation.set(s*Math.atan(dz),0,Math.atan2(dy,dx));add(m);}};
 // linha ao longo do carro (frisos, saias), em pedaços para acompanhar a curva
 const linha=(y,x0,x1,alt,prof,salto,mat,pularRoda)=>{for(let x=x0;x<x1-.01;x+=.16){const xe=Math.min(x1,x+.16),xm=(x+xe)/2;
   if(pularRoda&&naRoda(xm,y))continue;tira(x,y,xe,y,alt,prof,salto,mat);}};
 // molduras dos vidros
 const mold=M[cfg.moldura]||M.preto,esp=cfg.moldura==='cromo'?.032:.028;
 const xsV=d.vidros.map(v=>[Math.min(...v.map(p=>p[0])),Math.max(...v.map(p=>p[0]))]);
 for(const v of d.vidros)for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length];
  if(cfg.hardtop&&Math.abs(a[0]-b[0])<.02&&xsV.some(r=>r[0]>a[0]+.02?Math.abs(r[0]-a[0])<.15:Math.abs(r[1]-a[0])<.15&&r[1]<a[0]-.02))continue;
  tira(a[0],a[1],b[0],b[1],esp,.012,.006,mold);}
 // colunas pretas entre os vidros (carros mais novos)
 if(cfg.coluna){const vs=d.vidros.map(v=>({x0:Math.min(...v.map(p=>p[0])),x1:Math.max(...v.map(p=>p[0])),y0:Math.min(...v.map(p=>p[1])),y1:Math.max(...v.map(p=>p[1]))})).sort((a,b)=>a.x0-b.x0);
  for(let i=0;i<vs.length-1;i++){const A=vs[i],B=vs[i+1],gap=B.x0-A.x1;if(gap<=0||gap>.25)continue;
   const y0=Math.max(A.y0,B.y0),y1=Math.min(A.y1,B.y1)-.03;
   for(let y=y0;y<y1-.01;y+=.08){const ye=Math.min(y1,y+.08);tira(A.x1-.005,(y+ye)/2,B.x0+.005,(y+ye)/2,ye-y+.004,.008,.004,M.preto);}}}
 // frisos laterais
 for(const [y,t] of (cfg.frisos||[]))linha(y,.3,L-.35,t==='cromo'?.025:.05,.02,.008,M[t],true);
 // saias laterais
 if(cfg.saia)linha(.34,d.eixos[0]+d.r*1.2,d.eixos[1]-d.r*1.2,.09,.035,.012,M.preto,false);
 // pisca lateral no para-lama dianteiro
 if(cfg.pisca){const x=d.eixos[1]-d.r*1.5,y=d.r*2.05,z=zl(x,y);
  if(z>.15)for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(.05,14,8),M.pisca);m.scale.set(1,.5,.25);m.position.set(x,y,s*(z+.004));add(m);}}
 // tampa do combustível (lado direito do carro, o que aparece na câmera)
 if(cfg.tampa){const x=d.eixos[0]+d.r*.25,y=Math.min(d.cint-.13,d.r*2.3+.12),z=zl(x,y);
  if(z>.15){const tg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.012,24),M.tinta);tg.rotation.x=Math.PI/2;tg.position.set(x,y,z+.004);add(tg);
   const an=new THREE.Mesh(new THREE.TorusGeometry(.076,.006,6,24),M.preto);an.position.set(x,y,z+.006);add(an);}}

 // para-lamas do Fusca: peças separadas, com farol em cima do da frente e lanterna no de trás
 if(cfg.paralamas){
  for(const [e,fr] of [[d.eixos[0],0],[d.eixos[1],1]]){
   const rx=fr?.7:.68,ry=fr?.55:.5,yb=.42;
   const ri=d.r*1.16;
   const g2=new THREE.Shape();g2.moveTo(e-rx,yb);
   for(let k=0;k<=24;k++){const a=Math.PI-k/24*Math.PI;g2.lineTo(e+rx*Math.cos(a),yb+ry*Math.sin(a));}
   g2.lineTo(e+ri,Math.max(yb,d.r));for(let k=0;k<=24;k++){const a=k/24*Math.PI;g2.lineTo(e+ri*Math.cos(a),d.r+ri*Math.sin(a));}
   g2.lineTo(e-rx,yb);
   const z0=zl(e,.75),prof=.16;
   const geo=new THREE.ExtrudeGeometry(g2,{depth:prof,bevelEnabled:true,bevelThickness:.08,bevelSize:.06,bevelSegments:6,curveSegments:2});
   for(const s of [-1,1]){const m=new THREE.Mesh(geo,M.tinta);m.position.z=s>0?z0-.12:-(z0-.12)-prof;add(m);m.castShadow=true;}
   if(fr){ // farol redondo cromado em cima do para-lama da frente
    const fx=e+.46,fy=yb+ry*.9;
    for(const s of [-1,1]){const zc=s*(z0-.04);
     const aro=new THREE.Mesh(new THREE.CylinderGeometry(.095,.11,.16,24),M.cromo);aro.rotation.z=Math.PI/2;aro.position.set(fx-.04,fy,zc);add(aro);
     const lente=new THREE.Mesh(new THREE.SphereGeometry(.09,20,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xf4f8ff,emissive:0xfff3d0,emissiveIntensity:.4,roughness:.05,clearcoat:1}));
     lente.rotation.z=-Math.PI/2;lente.position.set(fx+.04,fy,zc);add(lente);}
   }else{ // lanterna em cima do para-lama de trás
    const lx=e-.5,ly=yb+ry*.62;
    for(const s of [-1,1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.07,16,10),new THREE.MeshPhysicalMaterial({color:0x9a0000,emissive:0xff1a1a,emissiveIntensity:.45,roughness:.15,clearcoat:1}));
     l.scale.set(.6,1.4,.9);l.position.set(lx,ly,s*(z0-.01));add(l);}}
  }
 }

 // ---- v1.4: mais realismo ----
 // borda (lábio) em volta das caixas de roda
 if(!cfg.paralamas){const lip=cfg.labioPreto?M.preto:M.tinta;
  for(const e of d.eixos){const R=d.r*1.16,z=zl(e,d.r*2.05);if(z<.15)continue;
   for(const s of [-1,1]){const arc=Math.PI*.92,t=new THREE.Mesh(new THREE.TorusGeometry(R,.026,8,28,arc),lip);
    t.rotation.z=(Math.PI-arc)/2;t.position.set(e,d.r,s*(z+.006));t.scale.z=1.6;add(t);
    const fundo=new THREE.Mesh(new THREE.CircleGeometry(R*.98,28,0,Math.PI),M.borracha);fundo.position.set(e,d.r,s*(z-.16));if(s<0)fundo.rotation.y=Math.PI;add(fundo);}}}
 // soleira escura embaixo das portas
 if(!cfg.saia&&!cfg.estribo)linha(.33,d.eixos[0]+d.r*1.25,d.eixos[1]-d.r*1.25,.06,.02,.006,M.borracha,false);
 // borracha preta entre vidro e lataria (linha de cintura)
 {const vs=d.vidros;const y0=Math.min(...vs.map(v=>Math.min(...v.map(p=>p[1]))))-.012;
  const x0=Math.min(...vs.map(v=>Math.min(...v.map(p=>p[0])))),x1=Math.max(...vs.map(v=>Math.max(...v.map(p=>p[0]))));
  linha(y0,x0,x1,.018,.016,.008,M.borracha,false);}
 // lanterna traseira dobrando na lateral
 if(cfg.lantLat){const [x0,x1,y0,y1]=cfg.lantLat;
  for(let y=y0;y<y1-.005;y+=.05){const ye=Math.min(y1,y+.05);for(let x=x0;x<x1-.005;x+=.05){const xe=Math.min(x1,x+.05);tira(x,(y+ye)/2,xe,(y+ye)/2,ye-y+.004,.012,.005,M.lant);}}}
 // maçaneta embutida dos carros novos (retângulo preto)
 if(cfg.antena){const x=d.L*.62,y=zl(x,1.3)>0?1.3:1.2;const a=new THREE.Mesh(new THREE.CylinderGeometry(.006,.008,.55,6),M.preto);a.position.set(x,Math.max(...d.body.map(p=>p[1]))+.25,0);a.rotation.z=.25;add(a);}
 // grade lateral da tampa traseira do Fusca (respiros do motor)
 if(cfg.respiros){for(let i=0;i<4;i++){const y=.95+i*.05;tira(.18+i*.035,y,.42+i*.035,y+.05,.012,.012,.004,M.preto,[1,-1]);}}



 // spoiler pequeno na tampa do porta-malas
 if(cfg.spoilerTampa){const yT=Math.max(...d.body.filter(p=>p[0]<.5).map(p=>p[1]));
  const sp=new THREE.Mesh(new THREE.BoxGeometry(.24,.05,g.W*.84),M.tinta);sp.position.set(.12,yT+.035,0);sp.rotation.z=.12;add(sp);}
 // tomada de ar no capô
 if(cfg.tomada){const x=d.L*.74,e=envelope(d.body,x);if(e){const tm=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.45),cfg.preparado?M.preto:M.tinta);tm.position.set(x,e[1]+.04,0);add(tm);
  const bo=new THREE.Mesh(new THREE.BoxGeometry(.02,.07,.38),M.preto);bo.position.set(x+.25,e[1]+.05,0);add(bo);}}
 // carro preparado de arrancada: gaiola, wheelie bar e paraquedas
 if(cfg.preparado){const tubo=new THREE.MeshStandardMaterial({color:0xd0d4d8,metalness:.8,roughness:.3});
  const cil=(x1,y1,z1,x2,y2,z2)=>{const a=new THREE.Vector3(x1,y1,z1),b=new THREE.Vector3(x2,y2,z2),l=a.distanceTo(b);
   const m=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,l,8),tubo);m.position.copy(a).add(b).multiplyScalar(.5);
   m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());add(m);};
  const xh=(d.portas[0]+.08),yb=d.cint-.05,yt=Math.max(...d.body.map(p=>p[1]))-.08,zi=Math.max(.3,zl(xh,yb+.1)-.18);
  for(const s2 of [-1,1]){cil(xh,yb,s2*zi,xh,yt,s2*zi*.85);cil(xh,yt,s2*zi*.85,xh+.9,yt-.02,s2*zi*.85);cil(xh,yt,s2*zi*.85,xh-.5,yb,s2*zi*.8);}
  cil(xh,yt,-zi*.85,xh,yt,zi*.85);cil(xh,yb,-zi,xh,yt,zi*.85);
  const pe=d.pt[2]+.05;
  for(const s2 of [-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.9,.04,.04),M.preto);b.position.set(-.42,.24,s2*.32);add(b);
   const rd=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.05,16),M.borracha);rd.rotation.x=Math.PI/2;rd.position.set(-.85,.07,s2*.32);add(rd);
   const hs=new THREE.Mesh(new THREE.BoxGeometry(.04,.18,.04),M.preto);hs.position.set(-.85,.15,s2*.32);add(hs);}
  const pq=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.2,14),M.preto);pq.rotation.z=Math.PI/2;pq.position.set(-.06,d.pt[3]+.1,0);add(pq);}
 // aerofólio pequeno no fim do teto (Uno Turbo)
 if(cfg.spoilerTeto){const yT=Math.max(...d.body.filter(p=>p[0]<.4).map(p=>p[1]));
  const sp=new THREE.Mesh(new THREE.BoxGeometry(.26,.04,g.W*.86),M.tinta);sp.position.set(.08,yT+.01,0);sp.rotation.z=-.18;add(sp);}
 // asa traseira (Ferrari F40)
 if(cfg.asa){const yT=Math.max(...d.body.filter(p=>p[0]<.5).map(p=>p[1])),W2=g.W;
  for(const s2 of [-1,1]){const st2=new THREE.Mesh(new THREE.BoxGeometry(.08,.16,.05),M.tinta);st2.position.set(.22,yT+.07,s2*W2*.33);add(st2);}
  const pl=new THREE.Mesh(new THREE.BoxGeometry(.34,.035,W2*.98),M.tinta);pl.position.set(.2,yT+.16,0);pl.rotation.z=.06;add(pl);
  for(const s2 of [-1,1]){const en=new THREE.Mesh(new THREE.BoxGeometry(.36,.12,.02),M.tinta);en.position.set(.2,yT+.12,s2*W2*.49);add(en);}}
 // estribo do Fusca (entre os para-lamas)
 if(cfg.estribo){const x0=d.eixos[0]+.55,x1=d.eixos[1]-.55;
  for(let x=x0;x<x1-.01;x+=.2){const xe=Math.min(x1,x+.2),xm=(x+xe)/2,z=zl(xm,.5);if(z<.15)continue;
   for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(xe-x+.004,.05,.2),M.borracha);m.position.set(xm,.4,s*(z+.06));add(m);}}}
}

// ================== PERFIS MAIS FIÉIS AOS CARROS REAIS ==================
(function(){try{
 // Uno Mille: coluna traseira larga (o vidro de trás não chega na tampa)
 DES.uno.vidros[0]=[[.25,.99],[.29,1.35],[1.24,1.36],[1.24,.99]];
 // Peugeot 307: para-brisa bem comprido, começando quase em cima da roda da frente
 DES.p307.body=[[.05,.28],[0,.55],[.02,.95],[.12,1.36],[.3,1.48],[1.0,1.52],[1.6,1.5],[1.78,1.46],[2.9,.97],[3.4,.9],[3.85,.8],[4.12,.63],[4.2,.45],[4.15,.27]];
 DES.p307.vidros[2]=[[1.62,1.04],[1.62,1.45],[1.76,1.44],[2.7,1.04]];
 DES.p307.vidros.push([[2.76,1.03],[2.84,1.0],[2.79,1.07]]);
 // Opala SS cupê: coluna traseira longa e inclinada (fastback)
 DES.opala.body=[[0,.3],[0,.82],[.05,.88],[.75,.92],[1.45,1.29],[1.7,1.37],[2.35,1.37],[2.55,1.28],[2.85,.98],[4.35,.9],[4.58,.85],[4.6,.55],[4.55,.27],[.05,.26]];
 DES.opala.vidros[0]=[[1.25,.96],[1.55,1.27],[1.97,1.3],[1.97,.96]];
 // Gol quadrado: tampa traseira mais em pé
 // Gol GTI quadrado (3 portas): teto termina cedo e o vidro traseiro desce inclinado até a tampa (não é Parati)
 DES.gol.body=[[0,.24],[0,.86],[.04,.95],[.5,1.2],[.92,1.35],[1.08,1.38],[1.85,1.38],[2.0,1.33],[2.5,.98],[3.6,.88],[3.79,.82],[3.81,.4],[3.75,.24]];
 DES.gol.vidros=[[[.66,1.0],[.98,1.3],[1.1,1.31],[1.1,.99]],[[1.2,.99],[1.2,1.31],[1.9,1.31],[2.38,.99]]];
 DES.gol.portas=[1.15,2.45];
 // Chevette: vidro traseiro bem inclinado e porta-malas curto
 DES.chevette.body=[[0,.3],[0,.75],[.05,.86],[.8,.9],[1.2,1.24],[1.45,1.31],[2.3,1.32],[2.5,1.25],[2.95,.93],[3.9,.83],[4.15,.78],[4.19,.55],[4.15,.25],[.05,.25]];
 DES.chevette.vidros[0]=[[1.24,.93],[1.46,1.24],[1.95,1.25],[1.95,.93]];
}catch(e){console.log('perfis',e);}})();
LAT.opala.hardtop=1;      // Opala cupê não tem coluna no meio
LAT.fusca.paralamas=1;    // para-lamas separados com farol em cima

// ================== FRENTE E TRASEIRA DE CADA MODELO ==================
// [tipo, y do centro, altura, z inicial (fração da meia-largura), z final, material]
// tipos: 'par' = um de cada lado; 'meio' = peça única no centro; 'red' = farol redondo (z = centro)
const FACE={
 uno:{f:[['par',.76,.12,.5,.97,'farol'],['meio',.76,.11,.5,0,'grade'],['par',.52,.045,.72,.9,'pisca']],
      t:[['par',.77,.32,.72,.98,'lant'],['meio',.47,.06,.7,0,'preto']]},
 chevette:{f:[['par',.7,.11,.55,.95,'farol'],['meio',.7,.12,.55,0,'grade'],['par',.56,.04,.6,.85,'pisca']],
      t:[['par',.72,.18,.62,.97,'lant']]},
 saveiro:{f:[['par',.84,.13,.45,.97,'farol'],['meio',.82,.09,.45,0,'grade'],['meio',.48,.1,.55,0,'grade'],['par',.48,.05,.68,.85,'pisca']],
      t:[['par',.8,.3,.78,.99,'lant']]},
 gol:{f:[['par',.76,.12,.52,.95,'farol'],['meio',.76,.12,.52,0,'grade'],['meio',.715,.012,.52,0,'vermelho'],['par',.5,.045,.62,.85,'pisca']],
      t:[['par',.77,.22,.6,.98,'lant'],['meio',.77,.18,.6,0,'preto']]},
 p307:{f:[['par',.8,.15,.42,.97,'farol'],['meio',.62,.07,.3,0,'grade'],['meio',.42,.12,.55,0,'grade'],['par',.42,.06,.68,.85,'pisca']],
      t:[['par',.98,.2,.68,.98,'lant']]},
 omega:{f:[['par',.74,.1,.38,.97,'farol'],['meio',.74,.1,.36,0,'grade'],['par',.5,.04,.7,.92,'pisca']],
      t:[['par',.8,.2,.45,.99,'lant'],['meio',.8,.16,.45,0,'preto']]},
 opala:{f:[['meio',.72,.17,.97,0,'grade'],['red',.72,.075,.73,0,'farol'],['red',.72,.06,.5,0,'farol'],['par',.47,.04,.7,.9,'pisca']],
      t:[['par',.7,.16,.55,.98,'lant'],['meio',.7,.12,.55,0,'cromo']]},
 p408:{f:[['par',.84,.11,.45,.97,'farol'],['meio',.52,.17,.62,0,'grade'],['par',.4,.05,.72,.9,'pisca']],
      t:[['par',.93,.12,.45,.98,'lant']]},
};
function xFace(d,y,frente){let best=frente?-1e9:1e9;const p=d.body,n=p.length;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];if((a[1]-y)*(b[1]-y)>0)continue;
  const x=Math.abs(b[1]-a[1])<1e-6?(frente?Math.max(a[0],b[0]):Math.min(a[0],b[0])):a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
  best=frente?Math.max(best,x):Math.min(best,x);}return best;}
function faces(g,c,cor){
 const F=FACE[c.id];if(!F)return;const body=g.inner.children.find(o=>o.userData&&o.userData.semMolde);if(!body)return;
 const zl=mapaLateral(body);if(!zl)return;const d=g.d,inner=g.inner,antigo=!!d.antigo;
 const M={farol:new THREE.MeshPhysicalMaterial({color:0xe8eef6,emissive:0xfff3d0,emissiveIntensity:.3,metalness:.7,roughness:.06,clearcoat:1}),
  lant:new THREE.MeshPhysicalMaterial({color:0xa00000,emissive:0xff1a1a,emissiveIntensity:.5,roughness:.12,clearcoat:1}),
  pisca:new THREE.MeshPhysicalMaterial({color:0xff9100,emissive:0xff6d00,emissiveIntensity:.35,roughness:.15,clearcoat:1}),
  grade:new THREE.MeshStandardMaterial({color:0x0a0a0a,metalness:.3,roughness:.5}),
  preto:new THREE.MeshStandardMaterial({color:0x111111,roughness:.4,metalness:.2}),
  vermelho:new THREE.MeshStandardMaterial({color:0xd32f2f,roughness:.4}),
  cromo:new THREE.MeshStandardMaterial({color:0xeeeeee,metalness:1,roughness:.12}),
  vidro:new THREE.MeshPhysicalMaterial({color:0x0b141c,metalness:.5,roughness:.03,clearcoat:1})};
 const add=m=>{m.castShadow=false;inner.add(m);return m;};
 for(const [lado,lista] of [['f',F.f],['t',F.t]]){const fr=lado==='f',dir=fr?1:-1;
  for(const [tipo,y,h,a,b,mk] of lista){const x=xFace(d,y,fr);if(!isFinite(x))continue;
   const hw=zl(x-dir*.05,y)*.94;if(hw<.2)continue;const mat=M[mk],prof=.05,xp=x-dir*.012;
   if(tipo==='par'){const z0=a*hw,z1=b*hw;for(const s of [-1,1]){
     const m=add(new THREE.Mesh(new THREE.BoxGeometry(prof,h,z1-z0),mat));m.position.set(xp-dir*Math.max(0,(z0+z1)/2/hw-.6)*.12,y,s*(z0+z1)/2);
     if(antigo||mk==='farol'){const fr2=add(new THREE.Mesh(new THREE.BoxGeometry(prof*.8,h+.02,z1-z0+.02),antigo?M.cromo:M.preto));fr2.position.copy(m.position);fr2.position.x-=dir*.008;}}}
   else if(tipo==='meio'){const w=a*hw*2;const m=add(new THREE.Mesh(new THREE.BoxGeometry(prof,h,w),mat));m.position.set(xp,y,0);
     if(mk==='grade'){for(let k=1;k<4;k++){const bar=add(new THREE.Mesh(new THREE.BoxGeometry(prof+.006,.008,w*.96),antigo?M.cromo:M.preto));bar.position.set(xp+dir*.004,y-h/2+k*h/4,0);}
      if(antigo){const mol=add(new THREE.Mesh(new THREE.BoxGeometry(prof*.8,h+.03,w+.03),M.cromo));mol.position.set(xp-dir*.008,y,0);}}}
   else if(tipo==='red'){for(const s of [-1,1]){const zc=s*a*hw;
     const aro=add(new THREE.Mesh(new THREE.CylinderGeometry(h*1.15,h*1.15,.04,24),M.cromo));aro.rotation.z=Math.PI/2;aro.position.set(xp+dir*.01,y,zc);
     const l=add(new THREE.Mesh(new THREE.SphereGeometry(h,20,12,0,Math.PI*2,0,Math.PI/2),mat));l.rotation.z=-dir*Math.PI/2;l.scale.y=.5;l.position.set(xp+dir*.02,y,zc);}}
  }}
}

// ================== MAIS CARROS ==================
(function(){try{
 const novos=[
  {id:'kombi',nome:'Kombi 1.6',ano:1985,cv:58,kg:1200,vmax:115,tipo:'van',cor:'#e9dfc4',red:4600},
  {id:'marea',nome:'Marea Turbo',ano:1999,cv:182,kg:1340,vmax:225,tipo:'sedan',cor:'#b71c1c',red:6200},
  {id:'maverick',nome:'Maverick GT V8',ano:1974,cv:197,kg:1420,vmax:190,tipo:'coupe',cor:'#e65100',red:5200},
  {id:'civic',nome:'Civic Si',ano:2007,cv:192,kg:1270,vmax:220,tipo:'sedan',cor:'#eeeeee',red:8000},
  {id:'golf',nome:'Golf GTI',ano:2015,cv:220,kg:1350,vmax:246,tipo:'hatch',cor:'#1565c0',red:6800},
  {id:'camaro',nome:'Camaro SS',ano:2012,cv:406,kg:1750,vmax:250,tipo:'coupe',cor:'#1a1a1a',red:6400},
 ];
 Object.assign(DES,{
  kombi:{L:4.5,eixos:[1.25,3.65],r:.33,cint:1.1,antigo:1,roda:'calota',
   body:[[0,.42],[0,1.7],[.08,1.88],[.3,1.94],[3.9,1.94],[4.2,1.9],[4.38,1.72],[4.47,1.25],[4.5,.75],[4.47,.42]],
   vidros:[[[.22,1.25],[.22,1.78],[1.05,1.79],[1.05,1.25]],[[1.13,1.25],[1.13,1.79],[2.15,1.8],[2.15,1.25]],[[2.23,1.25],[2.23,1.8],[2.95,1.8],[2.95,1.25]],[[3.05,1.25],[3.05,1.8],[3.95,1.82],[4.18,1.25]]],
   portas:[2.2,3.0,4.22],farol:{e:[4.46,.98,.03,.09]},lanterna:{e:[.03,1.0,.03,.1]},
   pf:[4.4,4.62,.42,.55,'cromo'],pt:[-.1,.12,.42,.55,'cromo']},
  marea:{L:4.39,eixos:[.86,3.4],r:.3,cint:1.0,roda:'raios5',
   body:[[0,.3],[0,.85],[.05,.95],[.7,1.0],[1.2,1.36],[1.45,1.44],[2.4,1.44],[2.65,1.36],[3.2,.98],[4.05,.88],[4.32,.78],[4.39,.5],[4.32,.27],[.06,.27]],
   vidros:[[[1.12,1.03],[1.38,1.36],[1.88,1.4],[1.88,1.03]],[[1.96,1.03],[1.96,1.4],[2.58,1.38],[3.06,1.03]]],
   portas:[1.2,1.92,3.1],farol:{p:[[4.05,.86],[4.33,.79],[4.36,.7],[4.1,.74]]},lanterna:{p:[[0,.72],[.22,.74],[.25,.95],[.03,.94]]},
   pf:[4.15,4.4,.27,.48,'cor'],pt:[-.01,.28,.27,.48,'cor']},
  maverick:{L:4.56,eixos:[.95,3.57],r:.31,cint:.93,antigo:1,roda:'rally',faixasSS:1,
   body:[[0,.3],[0,.8],[.05,.88],[.6,.92],[1.4,1.26],[1.7,1.34],[2.3,1.34],[2.5,1.27],[2.85,.96],[4.3,.9],[4.52,.85],[4.56,.55],[4.5,.28],[.05,.27]],
   vidros:[[[1.3,.95],[1.62,1.26],[2.0,1.29],[2.0,.95]],[[2.06,.95],[2.06,1.29],[2.43,1.28],[2.78,.97]]],
   portas:[2.03,2.92],farol:{e:[4.52,.72,.04,.08]},lanterna:{p:[[0,.62],[.06,.62],[.06,.8],[0,.8]]},
   pf:[4.45,4.66,.4,.5,'cromo'],pt:[-.06,.16,.4,.5,'cromo']},
  civic:{L:4.49,eixos:[.9,3.6],r:.32,cint:1.03,roda:'raios5',
   body:[[0,.32],[0,.9],[.05,.98],[.55,1.02],[1.0,1.33],[1.4,1.43],[2.2,1.43],[2.45,1.36],[3.3,.98],[4.15,.88],[4.42,.74],[4.49,.5],[4.4,.28],[.08,.27]],
   vidros:[[[.95,1.06],[1.25,1.33],[1.45,1.39],[1.45,1.06]],[[1.53,1.06],[1.53,1.4],[2.15,1.41],[2.15,1.06]],[[2.23,1.06],[2.23,1.41],[2.45,1.37],[3.2,1.04]]],
   portas:[1.5,2.19,3.25],farol:{p:[[3.95,.9],[4.4,.8],[4.45,.72],[4.1,.78]]},lanterna:{p:[[0,.85],[.35,.97],[.5,1.0],[.45,.92],[.02,.78]]},
   pf:[4.25,4.5,.28,.5,'preto'],pt:[-.01,.3,.28,.45,'preto']},
  golf:{L:4.27,eixos:[.8,3.43],r:.33,cint:1.0,roda:'raios5',
   body:[[.05,.3],[0,.6],[.02,.95],[.1,1.3],[.3,1.42],[1.1,1.45],[1.75,1.43],[1.95,1.36],[2.85,.98],[3.6,.9],[4.1,.82],[4.25,.62],[4.27,.42],[4.2,.28]],
   vidros:[[[.25,1.04],[.33,1.33],[.5,1.38],[.9,1.4],[.9,1.04]],[[1.0,1.04],[1.0,1.41],[1.7,1.41],[1.7,1.04]],[[1.78,1.04],[1.78,1.4],[1.93,1.37],[2.72,1.04]]],
   portas:[.95,1.74,2.76],farol:{p:[[3.6,.92],[4.1,.84],[4.22,.75],[3.75,.82]]},lanterna:{p:[[0,.8],[.2,.85],[.3,1.02],[.05,1.0]]},
   pf:[4.05,4.29,.28,.5,'preto'],pt:[-.02,.25,.28,.45,'preto'],filete:'#d32f2f'},
  camaro:{L:4.84,eixos:[1.0,3.85],r:.35,cint:1.07,roda:'raios5',
   body:[[0,.33],[0,.95],[.05,1.05],[.7,1.08],[1.25,1.32],[1.55,1.38],[2.2,1.38],[2.45,1.3],[3.05,1.06],[4.4,.98],[4.75,.85],[4.84,.6],[4.75,.32],[.1,.3]],
   vidros:[[[1.4,1.1],[1.6,1.3],[1.85,1.33],[1.85,1.1]],[[1.92,1.1],[1.92,1.34],[2.4,1.32],[2.9,1.1]]],
   portas:[1.9,3.0],farol:{p:[[4.45,.98],[4.8,.88],[4.82,.8],[4.5,.86]]},lanterna:{p:[[0,.8],[.08,.8],[.1,1.0],[0,1.0]]},
   pf:[4.55,4.86,.3,.55,'cor'],pt:[-.02,.3,.3,.55,'cor']},
 });
 Object.assign(LARG,{kombi:1.72,marea:1.74,maverick:1.8,civic:1.75,golf:1.8,camaro:1.92});
 Object.assign(FORMA,{kombi:{n:.08,t:.05,ln:.4,lt:.3,teto:.06},marea:{n:.2,t:.15,ln:.75,lt:.6,teto:.13},maverick:{n:.12,t:.12,ln:.6,lt:.6,teto:.1},
  civic:{n:.28,t:.18,ln:.85,lt:.6,teto:.15},golf:{n:.26,t:.16,ln:.8,lt:.5,teto:.13},camaro:{n:.2,t:.16,ln:.85,lt:.6,teto:.14}});
 if(typeof MOTOR!=='undefined')Object.assign(MOTOR,{kombi:{cil:4,boxer:1,idle:850,grave:.72},marea:{cil:5,idle:850,grave:.85,turbo:1},
  maverick:{cil:8,idle:650,grave:.62,esportivo:1},civic:{cil:4,idle:850,grave:1.05,esportivo:1},golf:{cil:4,idle:800,grave:.9,turbo:1},camaro:{cil:8,idle:650,grave:.6,esportivo:1}});
 novos.forEach(c=>{if(!CARROS.some(x=>x.id===c.id))CARROS.push(c);});
 Object.assign(LAT,{kombi:{moldura:'cromo',frisos:[[.95,'cromo']]},
  marea:{moldura:'preto',coluna:1,pisca:1,tampa:1,frisos:[[.55,'preto']]},
  maverick:{moldura:'cromo',hardtop:1,tampa:1},civic:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1},
  golf:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,antena:1},camaro:{moldura:'preto',pisca:1,saia:1,tampa:1}});
 Object.assign(FACE,{
  kombi:{f:[['meio',1.55,.42,.88,0,'vidro'],['red',.98,.085,.72,0,'farol'],['par',.72,.04,.55,.78,'pisca']],t:[['par',1.0,.16,.8,.96,'lant'],['meio',1.55,.3,.72,0,'vidro']]},
  marea:{f:[['par',.81,.1,.4,.96,'farol'],['meio',.8,.08,.38,0,'grade'],['meio',.45,.1,.5,0,'grade'],['par',.45,.04,.62,.82,'pisca']],t:[['par',.84,.18,.5,.98,'lant']]},
  maverick:{f:[['meio',.7,.2,.97,0,'grade'],['red',.7,.085,.7,0,'farol'],['par',.47,.04,.55,.8,'pisca']],t:[['par',.7,.14,.4,.97,'lant']]},
  civic:{f:[['par',.82,.09,.45,.97,'farol'],['meio',.78,.06,.42,0,'grade'],['meio',.45,.12,.55,0,'grade']],t:[['par',.92,.1,.45,.98,'lant']]},
  golf:{f:[['par',.84,.1,.48,.97,'farol'],['meio',.84,.08,.48,0,'grade'],['meio',.81,.012,.48,0,'vermelho'],['meio',.45,.14,.6,0,'grade']],t:[['par',.93,.13,.55,.98,'lant']]},
  camaro:{f:[['meio',.88,.14,.97,0,'grade'],['par',.885,.08,.62,.95,'farol'],['meio',.5,.12,.6,0,'grade']],t:[['par',.92,.12,.45,.97,'lant']]}});
 if(typeof RIVAIS!=='undefined'&&!RIVAIS.some(r=>r.carro==='marea'))RIVAIS.splice(RIVAIS.length-1,0,
  {nome:'Kombeiro Doido',carro:'kombi',nv:5,hab:.6,premio:900,cor:'#e9dfc4'},
  {nome:'Turbo do Marea',carro:'marea',nv:4,hab:.85,premio:1800,cor:'#b71c1c'},
  {nome:'Seu Maverick',carro:'maverick',nv:4,hab:.88,premio:2000,cor:'#e65100'},
  {nome:'Japa do Civic',carro:'civic',nv:4,hab:.9,premio:2200,cor:'#eeeeee'},
  {nome:'Gringo do Golf',carro:'golf',nv:4,hab:.92,premio:2500,cor:'#1565c0'},
  {nome:'Tio do Camaro',carro:'camaro',nv:3,hab:.94,premio:2800,cor:'#1a1a1a'});
}catch(e){console.log('carros novos',e);}})();


// ================== BYD SEAL (elétrico) ==================
(function(){try{
 DES.seal={L:4.8,eixos:[.95,3.87],r:.345,cint:1.04,roda:'raios5',
  body:[[0,.33],[0,.9],[.06,1.0],[.5,1.05],[1.05,1.32],[1.5,1.44],[2.3,1.46],[2.6,1.4],[3.4,1.0],[4.4,.86],[4.72,.72],[4.8,.5],[4.72,.3],[.1,.3]],
  vidros:[[[1.05,1.07],[1.35,1.33],[1.6,1.4],[1.6,1.07]],[[1.68,1.07],[1.68,1.42],[2.4,1.43],[2.4,1.07]],[[2.48,1.07],[2.48,1.43],[2.65,1.39],[3.35,1.05]]],
  portas:[1.64,2.44,3.4],farol:{p:[[4.3,.86],[4.72,.76],[4.76,.7],[4.4,.78]]},lanterna:{p:[[0,.92],[.3,1.0],[.35,1.03],[0,.98]]},
  pf:[4.5,4.82,.3,.5,'cor'],pt:[-.01,.32,.3,.5,'cor']};
 LARG.seal=1.88;FORMA.seal={n:.3,t:.2,ln:.95,lt:.7,teto:.16};
 if(typeof MOTOR!=='undefined')MOTOR.seal={cil:2,idle:1400,grave:2.4};
 LAT.seal={moldura:'cromo',coluna:1,saia:1,tampa:1};
 FACE.seal={f:[['par',.8,.06,.5,.97,'farol'],['meio',.42,.08,.6,0,'grade']],t:[['meio',.965,.035,.97,0,'lant'],['par',.93,.08,.62,.98,'lant']]};
 if(!CARROS.some(c=>c.id==='seal'))CARROS.push({id:'seal',nome:'BYD Seal (elétrico)',ano:2024,cv:531,kg:2185,vmax:180,tipo:'sedan',cor:'#9eb7c9',red:16000});
 if(typeof RIVAIS!=='undefined'&&!RIVAIS.some(r=>r.carro==='seal'))RIVAIS.splice(RIVAIS.length-1,0,{nome:'Elétrico Silencioso',carro:'seal',nv:3,hab:.95,premio:3000,cor:'#9eb7c9'});
}catch(e){console.log('byd',e);}})();

// ================== MAIS CARROS (lote 3) ==================
(function(){try{
 Object.assign(DES,{
  fiat147:{L:3.62,eixos:[.6,2.83],r:.28,cint:.96,antigo:1,roda:'aco',
   body:[[0,.28],[0,.85],[.05,.95],[.4,1.25],[.6,1.33],[1.8,1.35],[1.95,1.3],[2.45,.98],[3.45,.86],[3.6,.78],[3.62,.4],[3.55,.28]],
   vidros:[[[.5,1.0],[.68,1.28],[1.15,1.3],[1.15,.99]],[[1.23,.99],[1.23,1.3],[1.85,1.3],[2.35,.99]]],
   portas:[1.2,2.42],farol:{p:[[3.5,.8],[3.61,.78],[3.61,.68],[3.5,.7]]},lanterna:{p:[[0,.6],[.05,.6],[.05,.82],[0,.82]]},
   pf:[3.45,3.68,.38,.47,'cromo'],pt:[-.05,.15,.38,.47,'cromo']},
  passat:{L:4.19,eixos:[.85,3.32],r:.29,cint:.94,antigo:1,roda:'rally',
   body:[[0,.3],[0,.82],[.05,.9],[.5,1.12],[1.05,1.34],[1.25,1.36],[2.1,1.36],[2.3,1.3],[2.75,.96],[3.95,.86],[4.15,.8],[4.19,.45],[4.12,.28],[.05,.27]],
   vidros:[[[.8,.97],[1.12,1.3],[1.6,1.32],[1.6,.97]],[[1.68,.97],[1.68,1.32],[2.22,1.31],[2.65,.98]]],
   portas:[1.64,2.74],farol:{e:[4.16,.72,.03,.08]},lanterna:{p:[[0,.6],[.05,.6],[.05,.82],[0,.82]]},
   pf:[4.05,4.25,.4,.5,'cromo'],pt:[-.06,.14,.4,.5,'cromo']},
  escort:{L:4.05,eixos:[.75,3.15],r:.3,cint:.99,roda:'teia',
   body:[[0,.28],[0,.88],[.05,.98],[.35,1.25],[.6,1.35],[1.75,1.37],[1.95,1.31],[2.6,.97],[3.8,.86],[4.0,.78],[4.05,.45],[3.98,.27]],
   vidros:[[[.5,1.02],[.66,1.3],[1.15,1.32],[1.15,1.01]],[[1.25,1.01],[1.25,1.33],[1.85,1.33],[2.5,1.0]]],
   portas:[1.2,2.58],farol:{p:[[3.85,.86],[4.04,.8],[4.05,.7],[3.88,.74]]},lanterna:{p:[[0,.65],[.06,.65],[.08,.92],[0,.92]]},
   pf:[3.85,4.08,.27,.52,'preto'],pt:[-.02,.25,.27,.52,'preto']},
  corsa:{L:3.73,eixos:[.62,3.06],r:.3,cint:.98,roda:'raios5',
   body:[[.04,.28],[0,.6],[.03,.95],[.15,1.25],[.4,1.37],[1.6,1.39],[1.8,1.33],[2.5,.95],[3.4,.84],[3.66,.7],[3.73,.48],[3.66,.28]],
   vidros:[[[.25,1.02],[.35,1.28],[.55,1.34],[1.0,1.35],[1.0,1.01]],[[1.08,1.01],[1.08,1.35],[1.7,1.35],[2.4,1.0]]],
   portas:[1.04,2.48],farol:{p:[[3.35,.86],[3.66,.76],[3.7,.68],[3.4,.76]]},lanterna:{p:[[0,.75],[.08,.78],[.12,1.1],[.03,1.1]]},
   pf:[3.5,3.75,.28,.5,'cor'],pt:[-.01,.25,.28,.5,'cor']},
  santana:{L:4.6,eixos:[.98,3.53],r:.3,cint:1.0,roda:'raios6',
   body:[[0,.3],[0,.88],[.05,.96],[.85,1.0],[1.25,1.35],[1.45,1.41],[2.45,1.41],[2.65,1.35],[3.15,.98],[4.4,.88],[4.58,.8],[4.6,.48],[4.52,.28],[.06,.27]],
   vidros:[[[1.18,1.03],[1.42,1.34],[1.9,1.37],[1.9,1.03]],[[1.98,1.03],[1.98,1.37],[2.58,1.36],[3.02,1.03]]],
   portas:[1.22,1.94,3.06],farol:{p:[[4.42,.88],[4.6,.83],[4.6,.7],[4.42,.72]]},lanterna:{p:[[0,.68],[.06,.68],[.06,.94],[0,.94]]},
   pf:[4.4,4.63,.3,.52,'preto'],pt:[-.03,.22,.3,.52,'preto']},
  puma:{L:4.38,eixos:[.92,3.42],r:.31,cint:.88,antigo:1,roda:'rally',
   body:[[0,.3],[0,.78],[.05,.86],[.45,.9],[1.15,1.18],[1.45,1.24],[1.95,1.24],[2.15,1.17],[2.55,.92],[4.1,.82],[4.35,.72],[4.38,.5],[4.3,.28],[.05,.27]],
   vidros:[[[1.08,.91],[1.4,1.18],[1.72,1.2],[1.72,.91]],[[1.78,.91],[1.78,1.2],[2.1,1.18],[2.48,.92]]],
   portas:[1.75,2.6],farol:{e:[4.33,.68,.04,.07]},lanterna:{p:[[0,.58],[.06,.58],[.06,.76],[0,.76]]},
   pf:[4.25,4.45,.38,.46,'cromo'],pt:[-.06,.14,.38,.46,'cromo']},
 });
 Object.assign(LARG,{fiat147:1.54,passat:1.6,escort:1.64,corsa:1.61,santana:1.7,puma:1.8});
 Object.assign(FORMA,{fiat147:{n:.12,t:.08,ln:.5,lt:.35,teto:.07},passat:{n:.14,t:.1,ln:.6,lt:.5,teto:.1},escort:{n:.16,t:.1,ln:.6,lt:.4,teto:.1},
  corsa:{n:.26,t:.16,ln:.75,lt:.45,teto:.13},santana:{n:.14,t:.12,ln:.6,lt:.5,teto:.1},puma:{n:.18,t:.14,ln:.7,lt:.6,teto:.12}});
 if(typeof MOTOR!=='undefined')Object.assign(MOTOR,{fiat147:{cil:4,idle:900,grave:1},passat:{cil:4,idle:900,grave:.95,esportivo:1},escort:{cil:4,idle:900,grave:.95,esportivo:1},
  corsa:{cil:4,idle:900,grave:1,esportivo:1},santana:{cil:4,idle:850,grave:.9},puma:{cil:6,idle:650,grave:.7,esportivo:1}});
 Object.assign(LAT,{fiat147:{moldura:'cromo',pisca:1,tampa:1},passat:{moldura:'cromo',tampa:1,frisos:[[.55,'preto']]},
  escort:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1},corsa:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,antena:1},
  santana:{moldura:'cromo',coluna:1,pisca:1,tampa:1,frisos:[[.56,'preto']],antena:1},puma:{moldura:'cromo',hardtop:1,tampa:1}});
 Object.assign(FACE,{
  fiat147:{f:[['par',.74,.1,.55,.95,'farol'],['meio',.74,.1,.55,0,'grade'],['par',.55,.04,.6,.85,'pisca']],t:[['par',.72,.2,.6,.97,'lant']]},
  passat:{f:[['meio',.72,.15,.97,0,'grade'],['red',.72,.07,.75,0,'farol'],['red',.72,.065,.5,0,'farol'],['par',.47,.04,.6,.85,'pisca']],t:[['par',.72,.16,.55,.97,'lant']]},
  escort:{f:[['par',.77,.1,.45,.96,'farol'],['meio',.77,.07,.45,0,'grade'],['par',.48,.04,.6,.85,'pisca']],t:[['par',.8,.2,.55,.97,'lant']]},
  corsa:{f:[['par',.79,.08,.45,.95,'farol'],['meio',.76,.06,.4,0,'grade'],['meio',.45,.1,.55,0,'grade']],t:[['par',.95,.28,.75,.98,'lant']]},
  santana:{f:[['par',.78,.12,.5,.97,'farol'],['meio',.78,.12,.5,0,'grade']],t:[['par',.8,.22,.5,.99,'lant'],['meio',.8,.18,.5,0,'preto']]},
  puma:{f:[['meio',.66,.12,.9,0,'grade'],['red',.66,.075,.72,0,'farol'],['par',.45,.035,.6,.85,'pisca']],t:[['par',.68,.12,.5,.97,'lant']]}});
 [{id:'fiat147',nome:'Fiat 147',ano:1979,cv:55,kg:790,vmax:135,tipo:'hatch',cor:'#f9a825',red:5600},
  {id:'passat',nome:'Passat TS',ano:1978,cv:98,kg:900,vmax:170,tipo:'hatch',cor:'#2e7d32',red:6200},
  {id:'escort',nome:'Escort XR3',ano:1990,cv:105,kg:950,vmax:182,tipo:'hatch',cor:'#c62828',red:6000},
  {id:'corsa',nome:'Corsa GSi',ano:1995,cv:108,kg:960,vmax:190,tipo:'hatch',cor:'#fdd835',red:6500},
  {id:'santana',nome:'Santana 2000',ano:1996,cv:116,kg:1150,vmax:185,tipo:'sedan',cor:'#37474f',red:6000},
  {id:'puma',nome:'Puma GTB',ano:1979,cv:171,kg:1150,vmax:200,tipo:'coupe',cor:'#ff5722',red:5000}]
  .forEach(c=>{if(!CARROS.some(x=>x.id===c.id))CARROS.push(c);});
}catch(e){console.log('lote3',e);}})();

// ================== MAIS CARROS (lote 4) ==================
(function(){try{
 const cp=o=>JSON.parse(JSON.stringify(o));
 DES.unoturbo=cp(DES.uno);LARG.unoturbo=LARG.uno;FORMA.unoturbo=cp(FORMA.uno);
 Object.assign(DES,{
  charger:{L:5.02,eixos:[1.05,3.88],r:.33,cint:.95,antigo:1,roda:'rally',faixasSS:1,
   body:[[0,.32],[0,.82],[.05,.9],[.8,.94],[1.55,1.3],[1.85,1.38],[2.55,1.38],[2.75,1.3],[3.15,.98],[4.8,.92],[5.0,.86],[5.02,.55],[4.95,.3],[.05,.3]],
   vidros:[[[1.48,.98],[1.78,1.3],[2.2,1.32],[2.2,.98]],[[2.26,.98],[2.26,1.32],[2.66,1.31],[3.05,1.0]]],
   portas:[2.23,3.2],farol:{e:[4.98,.74,.04,.08]},lanterna:{p:[[0,.65],[.06,.65],[.06,.82],[0,.82]]},
   pf:[4.9,5.1,.42,.52,'cromo'],pt:[-.08,.12,.42,.52,'cromo']},
  onix:{L:4.16,eixos:[.75,3.3],r:.31,cint:1.02,roda:'raios5',
   body:[[.05,.3],[0,.6],[.02,.98],[.12,1.32],[.35,1.45],[1.25,1.47],[1.7,1.44],[1.9,1.38],[2.85,.98],[3.6,.9],[4.05,.8],[4.15,.6],[4.16,.42],[4.1,.28]],
   vidros:[[[.25,1.06],[.35,1.36],[.6,1.42],[.85,1.43],[.85,1.06]],[[.93,1.06],[.93,1.44],[1.62,1.44],[1.62,1.06]],[[1.7,1.06],[1.7,1.43],[1.85,1.4],[2.72,1.05]]],
   portas:[.9,1.66,2.78],farol:{p:[[3.6,.92],[4.05,.84],[4.13,.76],[3.75,.82]]},lanterna:{p:[[0,.85],[.15,.9],[.25,1.08],[.04,1.08]]},
   pf:[3.95,4.18,.28,.5,'cor'],pt:[-.02,.26,.28,.48,'cor']},
  up:{L:3.6,eixos:[.56,2.98],r:.3,cint:1.03,roda:'raios5',
   body:[[.02,.3],[0,.6],[0,1.0],[.05,1.38],[.2,1.5],[1.6,1.5],[1.8,1.45],[2.6,1.0],[3.4,.9],[3.58,.75],[3.6,.45],[3.55,.28]],
   vidros:[[[.15,1.07],[.18,1.42],[.85,1.44],[.85,1.07]],[[.93,1.07],[.93,1.45],[1.7,1.45],[2.48,1.06]]],
   portas:[.9,2.55],farol:{p:[[3.3,.92],[3.55,.84],[3.6,.76],[3.38,.82]]},lanterna:{p:[[0,.85],[.04,.85],[.05,1.2],[0,1.2]]},
   pf:[3.4,3.62,.28,.55,'cor'],pt:[-.02,.2,.28,.55,'cor']},
  supra:{L:4.52,eixos:[.95,3.5],r:.32,cint:.93,roda:'raios5',
   body:[[0,.32],[0,.8],[.05,.92],[.6,.98],[1.25,1.22],[1.55,1.27],[2.05,1.27],[2.3,1.2],[2.85,.92],[4.2,.78],[4.45,.65],[4.52,.45],[4.42,.28],[.08,.28]],
   vidros:[[[1.2,.97],[1.48,1.2],[1.68,1.23],[1.68,.97]],[[1.75,.97],[1.75,1.24],[2.22,1.22],[2.75,.95]]],
   portas:[1.72,2.82],farol:{p:[[4.15,.78],[4.48,.68],[4.5,.6],[4.2,.68]]},lanterna:{p:[[0,.72],[.05,.72],[.08,.9],[0,.9]]},
   pf:[4.3,4.54,.28,.5,'cor'],pt:[-.02,.3,.28,.5,'cor']},
  mustang:{L:4.79,eixos:[1.0,3.72],r:.35,cint:1.04,roda:'raios5',
   body:[[0,.33],[0,.92],[.05,1.02],[.55,1.06],[1.2,1.32],[1.55,1.38],[2.15,1.38],[2.4,1.3],[3.0,1.03],[4.35,.95],[4.7,.85],[4.79,.6],[4.7,.32],[.1,.3]],
   vidros:[[[1.38,1.07],[1.6,1.3],[1.88,1.33],[1.88,1.07]],[[1.95,1.07],[1.95,1.34],[2.35,1.32],[2.88,1.06]]],
   portas:[1.92,2.95],farol:{p:[[4.4,.95],[4.75,.86],[4.77,.78],[4.45,.85]]},lanterna:{p:[[0,.82],[.06,.82],[.08,1.0],[0,1.0]]},
   pf:[4.5,4.81,.3,.55,'cor'],pt:[-.02,.3,.3,.55,'cor']},
 });
 Object.assign(LARG,{charger:1.9,onix:1.73,up:1.65,supra:1.81,mustang:1.92});
 Object.assign(FORMA,{charger:{n:.12,t:.12,ln:.7,lt:.7,teto:.1},onix:{n:.26,t:.16,ln:.8,lt:.5,teto:.14},up:{n:.15,t:.08,ln:.5,lt:.3,teto:.1},
  supra:{n:.3,t:.2,ln:.9,lt:.7,teto:.16},mustang:{n:.2,t:.16,ln:.85,lt:.6,teto:.14}});
 if(typeof MOTOR!=='undefined')Object.assign(MOTOR,{unoturbo:{cil:4,idle:900,grave:.95,turbo:1},charger:{cil:8,idle:600,grave:.58,esportivo:1},
  onix:{cil:3,idle:850,grave:1,turbo:1},up:{cil:3,idle:850,grave:1,turbo:1},supra:{cil:6,idle:800,grave:.85,turbo:1},mustang:{cil:8,idle:650,grave:.6,esportivo:1}});
 Object.assign(LAT,{unoturbo:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,antena:1},charger:{moldura:'cromo',hardtop:1,tampa:1},
  onix:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,antena:1},up:{moldura:'preto',coluna:1,pisca:1,tampa:1},
  supra:{moldura:'preto',pisca:1,tampa:1},mustang:{moldura:'preto',pisca:1,saia:1,tampa:1}});
 FACE.unoturbo=cp(FACE.uno);
 Object.assign(FACE,{
  charger:{f:[['meio',.74,.18,.97,0,'grade'],['red',.74,.08,.72,0,'farol'],['red',.74,.07,.48,0,'farol']],t:[['meio',.74,.14,.9,0,'lant']]},
  onix:{f:[['par',.86,.07,.5,.96,'farol'],['meio',.82,.07,.48,0,'grade'],['meio',.45,.13,.55,0,'grade']],t:[['par',.98,.12,.55,.98,'lant']]},
  up:{f:[['par',.84,.08,.5,.95,'farol'],['meio',.84,.05,.5,0,'preto'],['meio',.45,.12,.55,0,'grade']],t:[['par',1.02,.3,.75,.97,'lant'],['meio',.95,.45,.7,0,'vidro']]},
  supra:{f:[['par',.7,.07,.5,.95,'farol'],['meio',.42,.12,.6,0,'grade']],t:[['red',.82,.075,.75,0,'lant'],['red',.82,.07,.5,0,'lant']]},
  mustang:{f:[['meio',.78,.18,.7,0,'grade'],['par',.88,.07,.62,.95,'farol']],t:[['par',.92,.12,.4,.95,'lant']]}});
 [{id:'unoturbo',nome:'Uno Turbo i.e.',ano:1994,cv:118,kg:960,vmax:195,tipo:'hatch',cor:'#c62828',red:6000},
  {id:'charger',nome:'Dodge Charger R/T',ano:1971,cv:215,kg:1600,vmax:190,tipo:'coupe',cor:'#7b1fa2',red:4800},
  {id:'onix',nome:'Onix 1.0 Turbo',ano:2020,cv:116,kg:1050,vmax:190,tipo:'hatch',cor:'#90a4ae',red:6000},
  {id:'up',nome:'Up TSI',ano:2017,cv:105,kg:960,vmax:184,tipo:'hatch',cor:'#f4511e',red:6000},
  {id:'supra',nome:'Toyota Supra',ano:1994,cv:330,kg:1510,vmax:250,tipo:'coupe',cor:'#f57c00',red:7000},
  {id:'mustang',nome:'Mustang GT',ano:2018,cv:466,kg:1700,vmax:250,tipo:'coupe',cor:'#0d47a1',red:7400}]
  .forEach(c=>{if(!CARROS.some(x=>x.id===c.id))CARROS.push(c);});
}catch(e){console.log('lote4',e);}})();

// ================== MAIS CARROS (lote 5) ==================
(function(){try{
 Object.assign(DES,{
  fiesta:{L:3.97,eixos:[.7,3.19],r:.31,cint:1.04,roda:'raios5',
   body:[[.05,.3],[0,.6],[.02,.98],[.12,1.33],[.35,1.46],[1.15,1.48],[1.6,1.44],[1.8,1.38],[2.8,.98],[3.45,.9],[3.9,.78],[3.97,.55],[3.92,.3]],
   vidros:[[[.25,1.08],[.33,1.36],[.6,1.42],[.85,1.43],[.85,1.08]],[[.93,1.08],[.93,1.44],[1.55,1.44],[1.55,1.08]],[[1.63,1.08],[1.63,1.43],[1.76,1.4],[2.68,1.06]]],
   portas:[.9,1.59,2.74],farol:{p:[[3.45,.95],[3.88,.84],[3.95,.74],[3.6,.84]]},lanterna:{p:[[0,.85],[.08,.88],[.14,1.2],[.03,1.2]]},
   pf:[3.75,3.99,.28,.52,'cor'],pt:[-.02,.24,.28,.5,'cor']},
  ka:{L:3.89,eixos:[.65,3.14],r:.3,cint:1.05,roda:'raios5',
   body:[[.04,.3],[0,.6],[.02,1.0],[.1,1.36],[.3,1.5],[1.2,1.52],[1.65,1.48],[1.85,1.42],[2.75,1.0],[3.45,.92],[3.83,.8],[3.89,.55],[3.84,.3]],
   vidros:[[[.22,1.1],[.3,1.4],[.55,1.46],[.85,1.47],[.85,1.1]],[[.93,1.1],[.93,1.48],[1.6,1.48],[1.6,1.1]],[[1.68,1.1],[1.68,1.47],[1.8,1.44],[2.63,1.08]]],
   portas:[.9,1.64,2.7],farol:{p:[[3.45,.95],[3.82,.85],[3.88,.76],[3.55,.85]]},lanterna:{p:[[0,.88],[.06,.9],[.1,1.2],[.02,1.2]]},
   pf:[3.65,3.91,.28,.52,'cor'],pt:[-.02,.24,.28,.5,'cor']},
  ferrari:{L:4.36,eixos:[.95,3.4],r:.33,cint:.82,roda:'raios5',
   body:[[0,.32],[0,.95],[.05,1.0],[.4,1.0],[.9,1.05],[1.55,1.13],[2.05,1.12],[2.6,.86],[3.6,.72],[4.25,.6],[4.36,.45],[4.3,.3],[.1,.3]],
   vidros:[[[1.55,.86],[1.62,1.08],[2.0,1.09],[2.45,.86]]],
   portas:[1.45,2.55],farol:{p:[[4.1,.66],[4.33,.58],[4.35,.52],[4.12,.58]]},lanterna:{e:[.02,.85,.02,.06]},
   pf:[4.15,4.38,.3,.45,'cor'],pt:[-.01,.25,.3,.5,'preto']},
  dolphin:{L:3.78,eixos:[.62,3.12],r:.31,cint:1.06,roda:'raios5',
   body:[[.04,.3],[0,.6],[.02,1.05],[.1,1.42],[.3,1.56],[1.35,1.58],[1.75,1.52],[1.95,1.45],[2.75,1.0],[3.45,.92],[3.74,.8],[3.78,.55],[3.72,.3]],
   vidros:[[[.2,1.12],[.27,1.45],[.5,1.52],[.85,1.53],[.85,1.12]],[[.93,1.12],[.93,1.54],[1.65,1.54],[1.65,1.12]],[[1.73,1.12],[1.73,1.53],[1.88,1.5],[2.65,1.1]]],
   portas:[.9,1.69,2.7],farol:{p:[[3.45,.96],[3.72,.86],[3.76,.78],[3.55,.86]]},lanterna:{p:[[0,1.0],[.05,1.02],[.06,1.08],[0,1.06]]},
   pf:[3.55,3.8,.28,.55,'cor'],pt:[-.02,.22,.28,.55,'cor']},
 });
 Object.assign(LARG,{fiesta:1.72,ka:1.7,ferrari:1.98,dolphin:1.72});FORMA.dolphin={n:.3,t:.12,ln:.75,lt:.4,teto:.15};
 if(typeof MOTOR!=='undefined')MOTOR.dolphin={cil:2,idle:1400,grave:2.4};
 LAT.dolphin={moldura:'preto',coluna:1,saia:1,tampa:1};
 FACE.dolphin={f:[['par',.88,.06,.45,.95,'farol'],['meio',.45,.08,.55,0,'grade']],t:[['meio',1.04,.035,.95,0,'lant']]};
 Object.assign(FORMA,{fiesta:{n:.28,t:.16,ln:.8,lt:.5,teto:.14},ka:{n:.26,t:.14,ln:.75,lt:.45,teto:.13},ferrari:{n:.35,t:.15,ln:1.0,lt:.6,teto:.25}});
 if(typeof MOTOR!=='undefined')Object.assign(MOTOR,{fiesta:{cil:4,idle:850,grave:1},ka:{cil:3,idle:850,grave:1},ferrari:{cil:8,idle:900,grave:.8,turbo:1,esportivo:1}});
 Object.assign(LAT,{fiesta:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,antena:1},ka:{moldura:'preto',coluna:1,pisca:1,tampa:1,antena:1},
  ferrari:{moldura:'preto',tampa:1,saia:1,asa:1}});
 Object.assign(FACE,{
  fiesta:{f:[['par',.86,.08,.45,.96,'farol'],['meio',.72,.12,.55,0,'grade'],['meio',.42,.1,.55,0,'grade']],t:[['par',1.0,.3,.75,.98,'lant']]},
  ka:{f:[['par',.88,.08,.45,.96,'farol'],['meio',.74,.12,.55,0,'grade'],['meio',.42,.1,.55,0,'grade']],t:[['par',1.02,.3,.75,.98,'lant']]},
  ferrari:{f:[['par',.6,.05,.5,.9,'farol'],['meio',.42,.08,.6,0,'grade']],t:[['red',.86,.06,.75,0,'lant'],['red',.86,.06,.5,0,'lant'],['meio',.5,.12,.8,0,'grade']]}});
 [{id:'fiesta',nome:'New Fiesta 1.6',ano:2014,cv:130,kg:1150,vmax:190,tipo:'hatch',cor:'#d32f2f',red:6500},
  {id:'ka',nome:'Ford Ka 1.0',ano:2015,cv:85,kg:1000,vmax:165,tipo:'hatch',cor:'#fbc02d',red:6300},
  {id:'ferrari',nome:'Ferrari F40',ano:1987,cv:478,kg:1100,vmax:324,tipo:'coupe',cor:'#d50000',red:7700},
  {id:'dolphin',nome:'BYD Dolphin Mini (elétrico)',ano:2024,cv:75,kg:1240,vmax:130,tipo:'hatch',cor:'#b2dfdb',red:12000}]
  .forEach(c=>{if(!CARROS.some(x=>x.id===c.id))CARROS.push(c);});
}catch(e){console.log('lote5',e);}})();

// ================== AJUSTES: 307, DOLPHIN MINI E UNO TURBO ==================
(function(){try{
 // Peugeot 307: para-brisa longo começando quase na roda, teto alto, capô curto e caído, janelinha triangular
 DES.p307.body=[[.05,.3],[0,.55],[.02,.98],[.1,1.33],[.28,1.47],[.9,1.52],[1.55,1.51],[1.75,1.47],[3.0,.98],[3.45,.9],[3.9,.78],[4.15,.6],[4.2,.45],[4.14,.28]];
 DES.p307.vidros=[[[.22,1.06],[.3,1.36],[.48,1.45],[.82,1.47],[.82,1.06]],[[.92,1.06],[.92,1.48],[1.52,1.49],[1.52,1.06]],[[1.62,1.06],[1.62,1.47],[1.74,1.46],[2.78,1.05]],[[2.85,1.03],[2.95,1.0],[2.9,1.09]]];
 DES.p307.portas=[.88,1.57,2.82];
 FACE.p307={f:[['par',.82,.16,.4,.97,'farol'],['meio',.64,.06,.28,0,'grade'],['meio',.42,.12,.55,0,'grade'],['par',.42,.05,.66,.84,'farol']],t:[['par',.98,.26,.7,.98,'lant']]};
 // BYD Dolphin Mini: capô curto e arredondado, linha das janelas subindo atrás, barra de luz traseira
 DES.dolphin.body=[[.04,.3],[0,.6],[.02,1.05],[.08,1.42],[.28,1.56],[1.35,1.58],[1.78,1.53],[1.98,1.46],[2.85,1.0],[3.5,.92],[3.72,.82],[3.78,.6],[3.73,.3]];
 DES.dolphin.vidros=[[[.3,1.18],[.36,1.45],[.6,1.52],[.86,1.53],[.86,1.13]],[[.94,1.12],[.94,1.54],[1.68,1.54],[1.68,1.1]],[[1.76,1.1],[1.76,1.53],[1.92,1.5],[2.74,1.08]]];
 FACE.dolphin={f:[['par',.86,.05,.42,.95,'farol'],['meio',.5,.05,.3,0,'preto'],['meio',.4,.08,.55,0,'grade']],t:[['meio',1.06,.04,.97,0,'lant'],['par',1.0,.09,.75,.98,'lant']]};
 LAT.dolphin=Object.assign({},LAT.dolphin,{frisos:[[.5,'preto']],pisca:1});
 // Uno Turbo i.e.: saia preta, faixa preta embaixo, aerofólio no teto, rodas esportivas e faróis de neblina
 DES.unoturbo.roda='teia';
 LAT.unoturbo={moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,antena:1,spoilerTeto:1,frisos:[[.43,'preto'],[.5,'preto']]};
 FACE.unoturbo={f:[['par',.76,.12,.5,.97,'farol'],['meio',.76,.11,.5,0,'grade'],['par',.4,.05,.5,.68,'farol'],['meio',.4,.08,.45,0,'grade']],
  t:[['par',.77,.32,.72,.98,'lant'],['meio',.47,.06,.7,0,'preto']]};
}catch(e){console.log('ajustes',e);}})();

// ================== GERAL NOS FORMATOS: hatches com traseira inclinada (não perua) ==================
(function(){try{
 DES.onix.body=[[.05,.3],[0,.62],[.03,.98],[.18,1.28],[.45,1.44],[1.25,1.47],[1.7,1.44],[1.9,1.38],[2.85,.98],[3.6,.9],[4.05,.8],[4.15,.6],[4.16,.42],[4.1,.28]];
 DES.onix.vidros[0]=[[.38,1.06],[.48,1.36],[.65,1.42],[.85,1.43],[.85,1.06]];
 DES.fiesta.body=[[.05,.3],[0,.6],[.03,.97],[.2,1.3],[.48,1.46],[1.15,1.48],[1.6,1.44],[1.8,1.38],[2.8,.98],[3.45,.9],[3.9,.78],[3.97,.55],[3.92,.3]];
 DES.fiesta.vidros[0]=[[.38,1.08],[.48,1.36],[.66,1.43],[.85,1.43],[.85,1.08]];
 DES.ka.body=[[.04,.3],[0,.6],[.03,1.0],[.18,1.33],[.45,1.5],[1.2,1.52],[1.65,1.48],[1.85,1.42],[2.75,1.0],[3.45,.92],[3.83,.8],[3.89,.55],[3.84,.3]];
 DES.ka.vidros[0]=[[.35,1.1],[.45,1.4],[.62,1.46],[.85,1.47],[.85,1.1]];
 DES.golf.body=[[.05,.3],[0,.6],[.02,.95],[.14,1.3],[.4,1.43],[1.1,1.45],[1.75,1.43],[1.95,1.36],[2.85,.98],[3.6,.9],[4.1,.82],[4.25,.62],[4.27,.42],[4.2,.28]];
 DES.golf.vidros[0]=[[.32,1.04],[.42,1.33],[.58,1.4],[.9,1.4],[.9,1.04]];
 DES.corsa.body=[[.04,.28],[0,.6],[.04,.95],[.22,1.25],[.5,1.37],[1.6,1.39],[1.8,1.33],[2.5,.95],[3.4,.84],[3.66,.7],[3.73,.48],[3.66,.28]];
 DES.corsa.vidros[0]=[[.35,1.02],[.45,1.28],[.62,1.34],[1.0,1.35],[1.0,1.01]];
 FACE.onix.t=[['par',.92,.12,.55,.98,'lant']];FACE.fiesta.t=[['par',.9,.26,.72,.98,'lant']];FACE.ka.t=[['par',.92,.26,.72,.98,'lant']];
 FACE.corsa.t=[['par',.88,.22,.72,.98,'lant']];FACE.golf.t=[['par',.88,.12,.55,.98,'lant']];
}catch(e){console.log('formatos',e);}})();

// ================== MAIS PEÇAS (lote 3) ==================
(function(){try{
 [{id:'coletor',nome:'Coletor de escape 4x1',ico:'🧩',max:2,preco:420,desc:'+3% de potência por nível'},
  {id:'filtro',nome:'Filtro de ar esportivo',ico:'🌬️',max:2,preco:250,desc:'+2% de potência por nível'},
  {id:'bicos',nome:'Bicos injetores maiores',ico:'💧',max:2,preco:480,desc:'+3% de potência por nível'},
  {id:'ecu',nome:'Remap da central (ECU)',ico:'🖥️',max:3,preco:600,desc:'+4% de potência por nível'},
  {id:'garrafa',nome:'Garrafa de nitro maior',ico:'🧪',max:3,preco:550,desc:'+0,8 s de nitro por nível'},
  {id:'aero',nome:'Kit aerodinâmico',ico:'🏎️',max:2,preco:520,desc:'Menos resistência do ar: mais velocidade final'},
  {id:'antiwheelie',nome:'Barra anti-empinada',ico:'📏',max:2,preco:400,desc:'Segura a frente na largada: mais tração'}]
  .forEach(p=>{if(!UPS.some(u=>u.id===p.id))UPS.push(p);});
}catch(e){console.log('pecas3',e);}})();

// ================== CARROS COMPETITIVOS: JAPONESES, ALEMÃES E PREPARADOS BRASILEIROS ==================
(function(){try{
 const cp=o=>JSON.parse(JSON.stringify(o));
 Object.assign(DES,{
  gtr:{L:4.71,eixos:[.98,3.76],r:.35,cint:1.04,roda:'raios6',
   body:[[0,.34],[0,.92],[.05,1.04],[.6,1.08],[1.2,1.3],[1.55,1.37],[2.2,1.37],[2.45,1.3],[3.15,1.0],[4.3,.9],[4.62,.75],[4.71,.55],[4.62,.32],[.1,.3]],
   vidros:[[[1.3,1.08],[1.55,1.3],[1.85,1.33],[1.85,1.08]],[[1.92,1.08],[1.92,1.34],[2.4,1.32],[3.0,1.06]]],
   portas:[1.9,3.05],farol:{p:[[4.3,.92],[4.66,.8],[4.68,.72],[4.36,.82]]},lanterna:{e:[.02,.9,.02,.06]},
   pf:[4.45,4.73,.3,.56,'cor'],pt:[-.02,.3,.3,.56,'cor']},
  evo:{L:4.5,eixos:[.9,3.55],r:.33,cint:1.04,roda:'raios6',
   body:[[0,.32],[0,.92],[.05,1.0],[.75,1.04],[1.25,1.38],[1.5,1.47],[2.3,1.47],[2.55,1.4],[3.2,1.0],[4.15,.9],[4.45,.78],[4.5,.5],[4.42,.3],[.08,.28]],
   vidros:[[[1.18,1.07],[1.42,1.38],[1.85,1.42],[1.85,1.07]],[[1.93,1.07],[1.93,1.43],[2.5,1.41],[3.05,1.06]]],
   portas:[1.2,1.9,3.1],farol:{p:[[4.1,.9],[4.45,.82],[4.48,.74],[4.15,.82]]},lanterna:{p:[[0,.8],[.2,.85],[.3,1.0],[0,.98]]},
   pf:[4.3,4.52,.3,.55,'cor'],pt:[-.02,.3,.3,.52,'cor']},
  sti:{L:4.6,eixos:[.95,3.6],r:.33,cint:1.04,roda:'teia',
   body:[[0,.32],[0,.92],[.05,1.0],[.75,1.04],[1.2,1.37],[1.45,1.46],[2.35,1.47],[2.6,1.4],[3.25,1.0],[4.25,.9],[4.55,.78],[4.6,.5],[4.52,.3],[.08,.28]],
   vidros:[[[1.15,1.07],[1.38,1.37],[1.85,1.41],[1.85,1.07]],[[1.93,1.07],[1.93,1.42],[2.55,1.41],[3.1,1.06]]],
   portas:[1.18,1.9,3.15],farol:{p:[[4.2,.9],[4.55,.82],[4.58,.74],[4.25,.82]]},lanterna:{p:[[0,.8],[.25,.86],[.35,1.0],[0,.98]]},
   pf:[4.4,4.62,.3,.55,'cor'],pt:[-.02,.3,.3,.52,'cor']},
  typer:{L:4.56,eixos:[.9,3.6],r:.345,cint:1.02,roda:'raios5',
   body:[[.05,.3],[0,.62],[.04,1.0],[.3,1.25],[.75,1.4],[1.35,1.43],[1.85,1.41],[2.05,1.35],[3.15,.98],[4.1,.88],[4.45,.72],[4.56,.5],[4.48,.3],[.1,.28]],
   vidros:[[[.62,1.06],[.85,1.32],[1.05,1.38],[1.35,1.39],[1.35,1.06]],[[1.43,1.06],[1.43,1.4],[1.95,1.39],[1.95,1.06]],[[2.03,1.06],[2.03,1.39],[2.2,1.36],[3.0,1.04]]],
   portas:[1.4,1.99,3.05],farol:{p:[[4.05,.9],[4.48,.78],[4.52,.7],[4.1,.82]]},lanterna:{p:[[0,.85],[.3,.95],[.45,1.02],[0,.95]]},
   pf:[4.3,4.58,.28,.52,'preto'],pt:[-.02,.3,.28,.5,'preto']},
  p911:{L:4.54,eixos:[.85,3.3],r:.35,cint:.98,roda:'raios5',
   body:[[0,.34],[0,.85],[.08,.98],[.6,1.12],[1.3,1.29],[1.7,1.3],[2.1,1.25],[2.55,.96],[3.6,.8],[4.3,.72],[4.5,.6],[4.54,.45],[4.45,.3],[.1,.32]],
   vidros:[[[1.25,1.0],[1.45,1.2],[1.62,1.24],[1.62,1.0]],[[1.7,1.0],[1.7,1.25],[2.0,1.23],[2.45,.98]]],
   portas:[1.68,2.55],farol:{p:[[4.05,.83],[4.35,.77],[4.38,.7],[4.1,.76]]},lanterna:{p:[[0,.88],[.05,.9],[.06,.94],[0,.92]]},
   pf:[4.3,4.56,.3,.55,'cor'],pt:[-.02,.3,.3,.6,'cor']},
  m3:{L:4.79,eixos:[.92,3.78],r:.35,cint:1.05,roda:'raios5',
   body:[[0,.33],[0,.9],[.05,1.02],[.75,1.05],[1.3,1.36],[1.55,1.43],[2.45,1.43],[2.7,1.36],[3.35,1.02],[4.45,.92],[4.72,.78],[4.79,.52],[4.7,.3],[.1,.3]],
   vidros:[[[1.25,1.08],[1.5,1.36],[2.0,1.39],[2.0,1.08]],[[2.08,1.08],[2.08,1.4],[2.65,1.38],[3.2,1.06]]],
   portas:[1.28,2.04,3.25],farol:{p:[[4.4,.94],[4.72,.84],[4.74,.76],[4.45,.86]]},lanterna:{p:[[0,.85],[.3,.92],[.4,1.0],[0,.98]]},
   pf:[4.5,4.81,.3,.56,'cor'],pt:[-.02,.3,.3,.54,'cor']},
  rs3:{L:4.54,eixos:[.9,3.53],r:.34,cint:1.03,roda:'raios5',
   body:[[0,.32],[0,.9],[.05,1.0],[.7,1.03],[1.2,1.33],[1.45,1.4],[2.25,1.4],[2.5,1.34],[3.15,1.0],[4.2,.9],[4.48,.76],[4.54,.5],[4.45,.3],[.08,.28]],
   vidros:[[[1.15,1.06],[1.4,1.33],[1.82,1.36],[1.82,1.06]],[[1.9,1.06],[1.9,1.37],[2.42,1.35],[3.0,1.04]]],
   portas:[1.18,1.86,3.05],farol:{p:[[4.15,.9],[4.48,.8],[4.5,.72],[4.2,.82]]},lanterna:{p:[[0,.84],[.25,.9],[.35,.98],[0,.96]]},
   pf:[4.3,4.56,.3,.55,'cor'],pt:[-.02,.3,.3,.52,'cor']},
 });
 DES.golfr=cp(DES.golf);delete DES.golfr.filete;
 DES.golturbo=cp(DES.gol);DES.golturbo.roda='teia';delete DES.golturbo.filete;
 DES.opalaturbo=cp(DES.opala);DES.opalaturbo.roda='raios6';delete DES.opalaturbo.faixasSS;
 DES.chevetteturbo=cp(DES.chevette);DES.chevetteturbo.roda='teia';
 Object.assign(LARG,{gtr:1.9,evo:1.81,sti:1.8,typer:1.88,p911:1.9,m3:1.9,rs3:1.85,golfr:LARG.golf,golturbo:LARG.gol+.06,opalaturbo:LARG.opala+.06,chevetteturbo:LARG.chevette+.06});
 Object.assign(FORMA,{gtr:{n:.22,t:.16,ln:.85,lt:.6,teto:.16},evo:{n:.2,t:.15,ln:.75,lt:.6,teto:.13},sti:{n:.2,t:.15,ln:.75,lt:.6,teto:.13},
  typer:{n:.25,t:.18,ln:.85,lt:.6,teto:.15},p911:{n:.3,t:.22,ln:.9,lt:.8,teto:.22},m3:{n:.2,t:.16,ln:.85,lt:.6,teto:.14},rs3:{n:.22,t:.16,ln:.8,lt:.55,teto:.14},
  golfr:cp(FORMA.golf),golturbo:cp(FORMA.gol),opalaturbo:cp(FORMA.opala),chevetteturbo:cp(FORMA.chevette)});
 if(typeof MOTOR!=='undefined')Object.assign(MOTOR,{gtr:{cil:6,idle:900,grave:.82,turbo:1},evo:{cil:4,idle:900,grave:.95,turbo:1},sti:{cil:4,boxer:1,idle:850,grave:.85,turbo:1},
  typer:{cil:4,idle:900,grave:1,turbo:1},p911:{cil:6,boxer:1,idle:900,grave:.8,turbo:1},m3:{cil:6,idle:850,grave:.8,turbo:1,esportivo:1},rs3:{cil:5,idle:850,grave:.85,turbo:1,esportivo:1},
  golfr:{cil:4,idle:850,grave:.9,turbo:1,esportivo:1},golturbo:{cil:4,idle:1100,grave:.85,turbo:1,esportivo:1},opalaturbo:{cil:6,idle:900,grave:.68,turbo:1,esportivo:1},chevetteturbo:{cil:4,idle:1100,grave:.9,turbo:1,esportivo:1}});
 Object.assign(LAT,{gtr:{moldura:'preto',pisca:1,saia:1,tampa:1,spoilerTampa:1},evo:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,asa:1},
  sti:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,asa:1,tomada:1},typer:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,asa:1},
  p911:{moldura:'preto',saia:1,tampa:1,spoilerTampa:1},m3:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,spoilerTampa:1},
  rs3:{moldura:'preto',coluna:1,pisca:1,saia:1,tampa:1,spoilerTampa:1},golfr:Object.assign(cp(LAT.golf),{spoilerTampa:1}),
  golturbo:{moldura:'preto',coluna:1,saia:1,tampa:1,preparado:1,tomada:1},opalaturbo:{moldura:'cromo',hardtop:1,tampa:1,preparado:1,tomada:1},
  chevetteturbo:{moldura:'cromo',tampa:1,preparado:1,tomada:1}});
 Object.assign(FACE,{
  gtr:{f:[['par',.82,.08,.55,.96,'farol'],['meio',.58,.18,.55,0,'grade']],t:[['red',.9,.06,.78,0,'lant'],['red',.9,.06,.55,0,'lant']]},
  evo:{f:[['par',.85,.08,.5,.97,'farol'],['meio',.6,.22,.6,0,'grade']],t:[['par',.9,.12,.5,.98,'lant']]},
  sti:{f:[['par',.84,.08,.5,.97,'farol'],['meio',.66,.1,.45,0,'grade'],['meio',.45,.12,.6,0,'grade']],t:[['par',.9,.12,.5,.98,'lant']]},
  typer:{f:[['par',.83,.07,.5,.96,'farol'],['meio',.6,.08,.45,0,'grade'],['meio',.42,.14,.65,0,'grade']],t:[['par',.92,.1,.5,.98,'lant'],['meio',.35,.08,.25,0,'preto']]},
  p911:{f:[['red',.8,.09,.68,0,'farol'],['meio',.45,.12,.62,0,'grade']],t:[['meio',.9,.035,.97,0,'lant']]},
  m3:{f:[['par',.86,.07,.55,.96,'farol'],['meio',.74,.22,.42,0,'grade'],['meio',.45,.12,.65,0,'grade']],t:[['par',.92,.1,.5,.98,'lant']]},
  rs3:{f:[['par',.84,.07,.55,.96,'farol'],['meio',.62,.26,.55,0,'grade']],t:[['par',.9,.09,.5,.98,'lant']]},
  golfr:{f:[['par',.84,.1,.48,.97,'farol'],['meio',.84,.08,.48,0,'grade'],['meio',.45,.14,.6,0,'grade']],t:cp(FACE.golf.t)},
  golturbo:cp(FACE.gol),opalaturbo:cp(FACE.opala),chevetteturbo:cp(FACE.chevette)});
 FACE.golturbo.f=FACE.golturbo.f.filter(x=>x[5]!=='vermelho');
 [{id:'gtr',nome:'Nissan GT-R',ano:2017,cv:565,kg:1740,vmax:315,tipo:'coupe',cor:'#9e9e9e',red:7100},
  {id:'evo',nome:'Lancer Evolution X',ano:2015,cv:295,kg:1560,vmax:250,tipo:'sedan',cor:'#eeeeee',red:7000},
  {id:'sti',nome:'Subaru WRX STI',ano:2014,cv:300,kg:1530,vmax:255,tipo:'sedan',cor:'#1e4fb5',red:6700},
  {id:'typer',nome:'Civic Type R',ano:2018,cv:320,kg:1380,vmax:272,tipo:'hatch',cor:'#f4f4f4',red:7000},
  {id:'p911',nome:'Porsche 911 Turbo S',ano:2021,cv:650,kg:1640,vmax:330,tipo:'coupe',cor:'#9e9e9e',red:7200},
  {id:'m3',nome:'BMW M3',ano:2021,cv:480,kg:1705,vmax:290,tipo:'sedan',cor:'#2e7d32',red:7200},
  {id:'rs3',nome:'Audi RS3',ano:2022,cv:400,kg:1570,vmax:290,tipo:'sedan',cor:'#c62828',red:7000},
  {id:'golfr',nome:'Golf R',ano:2022,cv:320,kg:1500,vmax:270,tipo:'hatch',cor:'#0d47a1',red:6800},
  {id:'golturbo',nome:'Gol Turbo (arrancada)',ano:1994,cv:400,kg:850,vmax:260,tipo:'hatch',cor:'#fdd835',red:8000},
  {id:'opalaturbo',nome:'Opala Turbo (arrancada)',ano:1979,cv:600,kg:1200,vmax:280,tipo:'coupe',cor:'#212121',red:7000},
  {id:'chevetteturbo',nome:'Chevette Turbo (arrancada)',ano:1987,cv:350,kg:750,vmax:240,tipo:'sedan',cor:'#e53935',red:8000}]
  .forEach(c=>{if(!CARROS.some(x=>x.id===c.id))CARROS.push(c);});
 if(typeof RIVAIS!=='undefined'&&!RIVAIS.some(r=>r.carro==='gtr'))RIVAIS.splice(RIVAIS.length-1,0,
  {nome:'Mestre do Gol Turbo',carro:'golturbo',nv:4,hab:.94,premio:3200,cor:'#fdd835'},
  {nome:'Godzilla',carro:'gtr',nv:4,hab:.95,premio:3500,cor:'#9e9e9e'},
  {nome:'Opalão Turbo',carro:'opalaturbo',nv:4,hab:.96,premio:3800,cor:'#212121'},
  {nome:'Alemão do 911',carro:'p911',nv:4,hab:.97,premio:4200,cor:'#9e9e9e'});
}catch(e){console.log('competitivos',e);}})();
// ================== MAIS PEÇAS ==================
(function(){try{
 [{id:'injecao',nome:'Injeção programável',ico:'💻',max:3,preco:500,desc:'+6% de potência por nível'},
  {id:'intercooler',nome:'Intercooler',ico:'❄️',max:2,preco:650,desc:'+5% de potência por nível (só com turbo)'},
  {id:'escapamento',nome:'Escape dimensionado',ico:'🔊',max:2,preco:400,desc:'+4% de potência por nível'},
  {id:'embreagem',nome:'Embreagem reforçada',ico:'🦶',max:3,preco:450,desc:'Largada mais forte e troca mais rápida'},
  {id:'suspensao',nome:'Suspensão de arrancada',ico:'🔩',max:2,preco:550,desc:'Mais tração na saída'},
  {id:'rodasleves',nome:'Rodas leves',ico:'⚫',max:2,preco:380,desc:'-2% de peso por nível'}]
  .forEach(p=>{if(!UPS.some(u=>u.id===p.id))UPS.push(p);});
 // novas rodas e cores de neon
 if(typeof RODAS_VIS!=='undefined')Object.assign(RODAS_VIS,{vermelha:['raios5','#c62828'],bronze:['teia','#b0763a'],azul:['raios6','#1e63c8']});
 VIS.roda.ops.push(['vermelha','Vermelha',350],['bronze','Bronze BBS',450],['azul','Azul',350]);
 VIS.neon.ops.push(['#ffea00','Amarelo',350],['#ffffff','Branco',350]);
 VIS.aero.ops.forEach(o=>{if(o[0]==='2')o[1]='GT de corrida';});
}catch(e){console.log('peças novas',e);}})();

// ================== MAIS MECÂNICA ==================
(function(){try{
 [{id:'cabecote',nome:'Cabeçote preparado',ico:'🔧',max:3,preco:550,desc:'+5% de potência por nível'},
  {id:'comando',nome:'Comando de válvulas bravo',ico:'📈',max:2,preco:500,desc:'+4% de potência por nível'},
  {id:'pistoes',nome:'Pistões forjados',ico:'🧱',max:2,preco:700,desc:'+5% de potência por nível'},
  {id:'turbina',nome:'Turbina maior',ico:'🌪️',max:2,preco:900,desc:'+8% de potência por nível (só com turbo)'},
  {id:'combustivel',nome:'Combustível de corrida',ico:'⛽',max:2,preco:450,desc:'Etanol e depois metanol: +4% por nível'},
  {id:'blocante',nome:'Diferencial blocante',ico:'⚙️',max:2,preco:600,desc:'As duas rodas puxam juntas: mais tração'}]
  .forEach(p=>{if(!UPS.some(u=>u.id===p.id))UPS.push(p);});
}catch(e){console.log('mecanica',e);}})();
const _stats=stats;
window.stats=function(c,u){const st=_stats(c,u);const g=k=>(u&&u[k])|0;
 const f=(1+.06*g('injecao'))*(1+(g('turbo')>0?.05*g('intercooler'):0))*(1+.04*g('escapamento'))
  *(1+.05*g('cabecote'))*(1+.04*g('comando'))*(1+.05*g('pistoes'))*(1+(g('turbo')>0?.08*g('turbina'):0))*(1+.04*g('combustivel'));
 const f2=(1+.03*g('coletor'))*(1+.02*g('filtro'))*(1+.03*g('bicos'))*(1+.04*g('ecu'));
 st.pw*=f*f2;st.k*=(1-.06*g('aero'));st.vtop=Math.cbrt(st.pw*st.eff/st.k)*1.03;st.cvReal=st.pw/735.5;
 st.nitro+=st.nitro>0?.8*g('garrafa'):0;
 st.grip+=.05*g('suspensao')+.03*g('embreagem')+.04*g('blocante')+.03*g('antiwheelie');st.troca=Math.max(.12,st.troca-.03*g('embreagem'));
 const pm=1-.02*g('rodasleves');st.m=(st.m-75)*pm+75;st.kg*=pm;return st;};
const _dadosCarro=dadosCarro;
window.dadosCarro=function(id){const x=_dadosCarro(id);UPS.forEach(u=>{if(!Number.isInteger(x[u.id]))x[u.id]=0;});
 if(/turbo$/.test(id)&&id!=='unoturbo'&&!x._prep){x._prep=1;x.pneus=Math.max(x.pneus,2);x.turbo=Math.max(x.turbo,2);}return x;};
window.minhaPresenca=function(extra){if(!NET.sala)return;const u=dadosCarro(S.sel),ups={};UPS.forEach(x=>{ups[x.id]=u[x.id]|0;});
 Promise.resolve(NET.sala.presence(Object.assign({nome:apelido(),carro:S.sel,cor:u.cor,ups,vis:u.vis,num:u.num,host:NET.host},extra||{}))).catch(()=>{});};

// ================== BOTS MELHORES ==================
(function(){try{
 // bots também compram as peças novas, conforme o nível deles
 const _upsBot=upsBot;
 window.upsBot=function(nv){const u=_upsBot(nv);const n=Math.max(0,Math.min(5,nv|0));
  UPS.forEach(x=>{if(u[x.id]===undefined)u[x.id]=Math.min(x.max,Math.round(n*x.max/5));});return u;};
 // nível Profissional na corrida rápida
 if(!DIFS.includes('Profissional'))DIFS.push('Profissional');
 window.correrRapida=function(){
  const me=stats(carro(S.sel),dadosCarro(S.sel));
  const ops=CARROS.slice().sort((a,b)=>Math.abs(a.cv*1.1-me.cvReal)-Math.abs(b.cv*1.1-me.cvReal)).slice(0,3);
  const c=ops[Math.floor(Math.random()*ops.length)];
  const d=dadosCarro(S.sel),soma=UPS.reduce((a,x)=>a+(d[x.id]|0),0),tot=UPS.reduce((a,x)=>a+x.max,0);
  const nv=Math.max(0,Math.min(5,Math.round(soma/tot*5)+[-1,0,1,1][dificuldade]));
  const u=upsBot(nv);u.cor=CORES[Math.floor(Math.random()*CORES.length)];
  const nomes=['Bot Turbinado','Bot Ligeirinho','Bot Pé-de-Chumbo','Bot Foguete','Bot Zé Ruela','Bot Relâmpago','Bot Nervoso'];
  iniciar([novoPiloto(c,u,nomes[Math.floor(Math.random()*nomes.length)],true,[.45,.72,.9,.985][dificuldade]),novoPiloto(carro(S.sel),dadosCarro(S.sel),'Você',false)],{tipo:'rapida',premio:[150,250,400,700][dificuldade]||150});};
 // largada e trocas mais precisas, nitro na hora certa
 const _iniciar=iniciar;
 window.iniciar=function(pilotos,info){_iniciar(pilotos,info);try{corrida.pilotos.forEach(p=>{if(!p.bot)return;const h=p.hab;
  p.botReacao=.11+(1-h)*.32+Math.random()*(.04+(1-h)*.12);
  p.botAlvo=()=>{const alvo=.9+h*.06,erro=(1-h)*.16;return Math.min(.99,alvo+(Math.random()-.5)*erro);};p.proxTroca=p.botAlvo();});}catch(e){}};
 window.logicaBot=function(p,t){
  if(!p.largou){if(corrida.fase==='verde'&&t-corrida.tVerde>=p.botReacao){p.largou=true;p.reacao=t-corrida.tVerde;if(p.reacao<.25)p.bonus=.8;}return;}
  if(p.fim!==null){p.nitroOn=false;return;}
  if(p.troca<=0&&p.g<4&&rf(p)>=p.proxTroca){trocar(p);p.proxTroca=p.botAlvo();p.msgT=0;}
  // nitro: bots bons usam fora da patinada e depois da 1ª marcha
  p.nitroOn=p.st.nitro>0&&p.nitroRest>0&&p.g>=1&&p.troca<=0&&p.patinou<=0&&Math.random()<p.hab+.05;};
}catch(e){console.log('bots',e);}})();

// ================== CARROS COM MODELO 3D REAL (feito por artistas, baixado do Sketchfab) ==================
const MODELOS={
 p407:{arquivo:'modelos/p407.glb',autor:'KOElkastasbers',fonte:'https://sketchfab.com/3d-models/peugeot-407-a558be03c05a4c6c95e950438f9ec401',licenca:'Sketchfab Standard',
  frente:'+z',pintura:/paint|body/i,rodas:/jante|pneu|Exterieur02/i},
 mustang:{arquivo:'modelos/mustang.glb',autor:'Nieve5677',fonte:'https://sketchfab.com/3d-models/ford-mustang-rtr-edd472ef15114fdaa27e92f055c826f7',licenca:'CC BY 4.0',
  frente:'+z',pintura:/^object_18$/,rodas:/^$/},
 z4:{arquivo:'modelos/z4.glb',autor:'OUTPISTON',fonte:'https://sketchfab.com/3d-models/2011-bmw-z4-sdrive35is-3113f72643e84c75bbe07c14a507a957',licenca:'CC BY-NC-SA 4.0',
  frente:'+z',pintura:/^body$/,rodas:/^(tire|outer_rim|inner_rim|material_48)$/},
};
window.MODELOS=MODELOS;const GLB={},GLBp={},GLB_FALHOU={};
function carregarLoader(){return Promise.all([THREE.GLTFLoader?0:carregarScript('GLTFLoader.js'),window.MeshoptDecoder?0:carregarScript('meshopt_decoder.js')]).then(()=>window.MeshoptDecoder&&MeshoptDecoder.ready);}
function carregarGLB(id){
 if(GLBp[id])return GLBp[id];const M=MODELOS[id];
 GLBp[id]=carregarLoader().then(()=>new Promise((res,rej)=>(()=>{const l=new THREE.GLTFLoader();if(window.MeshoptDecoder)l.setMeshoptDecoder(MeshoptDecoder);return l;})().load(M.arquivo,g=>{GLB[id]=g.scene;res(g.scene);},undefined,rej)))
  .then(sc=>{try{for(const k in FOTO.cache)if(k.startsWith(id+'|'))delete FOTO.cache[k];if(document.getElementById('garagem').classList.contains('ativa')){GAR.chave='';renderGaragem();}}catch(e){}return sc;})
  .catch(e=>{console.log('modelo 3D',id,e);GLB_FALHOU[id]=1;});
 return GLBp[id];
}
// separa uma malha que tem as 4 rodas juntas em 4 malhas (uma por roda) para poderem girar
function dividirRoda(o,Lr,ref){const g=o.geometry,p=g.attributes.position,idx=g.index?g.index.array:null,nt=(idx?idx.length:p.count)/3,m=o.matrixWorld,w=new THREE.Vector3(),q={},bx={};
 const k=p.normalized?({Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535}[p.array.constructor.name]||1):1;
 for(let t=0;t<nt;t++){let cx=0,cy=0,cz=0;const v=[];for(let j=0;j<3;j++){const a=idx?idx[t*3+j]:t*3+j;v.push(a);w.set(p.getX(a)/k,p.getY(a)/k,p.getZ(a)/k).applyMatrix4(m);cx+=w.x;cy+=w.y;cz+=w.z;}cx/=3;cy/=3;cz/=3;
  let key=(cx>Lr/2?'f':'t')+(cz>0?'e':'d');if(ref){const r=ref.find(r=>Math.hypot(cx-r.c.x,cy-r.c.y)<r.R*1.05&&Math.abs(cz-r.c.z)<.35);key=r?r.k:'resto';}(q[key]=q[key]||[]).push(v[0],v[1],v[2]);const B=bx[key]=bx[key]||new THREE.Box3();for(const a of v)B.expandByPoint(w.set(p.getX(a)/k,p.getY(a)/k,p.getZ(a)/k).applyMatrix4(m));}
 const out=[];for(const key in q){const ng=new THREE.BufferGeometry();for(const nm in g.attributes)ng.setAttribute(nm,g.attributes[nm]);ng.setIndex(new THREE.BufferAttribute(new Uint32Array(q[key]),1));
  const nm=new THREE.Mesh(ng,o.material);nm.castShadow=true;nm.position.copy(o.position);nm.quaternion.copy(o.quaternion);nm.scale.copy(o.scale);o.parent.add(nm);nm.updateMatrixWorld(true);if(key==='resto')continue;nm.userData.c3=bx[key].getCenter(new THREE.Vector3());nm.userData.alt=bx[key].max.y-bx[key].min.y;out.push(nm);}
 o.parent.remove(o);return out;}
function carroGLB(c,u,cor){
 const M=MODELOS[c.id],d=DES[c.id],root=new THREE.Group(),inner=new THREE.Group();root.add(inner);
 const cena=GLB[c.id].clone(true),pint=new Map();
 cena.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;
  const ms=Array.isArray(o.material)?o.material:[o.material];
  const nv=ms.map(m=>{if(m&&M.pintura.test(m.name||'')){if(!pint.has(m)){const k=m.clone();k.color=corL(cor);k.metalness=Math.max(k.metalness||0,.45);k.roughness=Math.min(k.roughness==null?1:k.roughness,.32);if(k.map)k.map=null;k.normalMap=null;k.roughnessMap=null;k.metalnessMap=null;k.clearcoat=1;k.clearcoatRoughness=.05;k.needsUpdate=true;pint.set(m,k);}return pint.get(m);}return m;});
  o.material=Array.isArray(o.material)?nv:nv[0];});
 const h=new THREE.Group();h.add(cena);h.rotation.y=M.frente==='+z'?Math.PI/2:(M.frente==='-z'?-Math.PI/2:(M.frente==='-x'?Math.PI:0));inner.add(h);
 inner.updateMatrixWorld(true);let bb=new THREE.Box3().setFromObject(h);const comp=bb.max.x-bb.min.x;
 if(comp>0&&Math.abs(comp-d.L)/d.L>.06){h.scale.setScalar(d.L/comp);inner.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(h);}
 h.position.x-=bb.min.x;h.position.y-=bb.min.y;h.position.z-=(bb.min.z+bb.max.z)/2;
 inner.updateMatrixWorld(true);
 if(M.tudo){ // modelo sem materiais separados: pinta por região (carroceria, vidros, pneus, aros)
  const Hb=new THREE.Box3().setFromObject(h),H=Hb.max.y,Lr0=Hb.max.x,inv=new THREE.Matrix4().copy(inner.matrixWorld).invert();
  const cP=corL(cor),cV=new THREE.Color(0x080a0e),cPn=new THREE.Color(0x121212),cA=new THREE.Color(0xb9bec4);
  const mat=new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.45,roughness:.32,clearcoat:1,clearcoatRoughness:.1});
  const ms=[];cena.traverse(o=>{if(o.isMesh)ms.push(o);});
  const info=ms.map(o=>{const bb=new THREE.Box3().setFromObject(o).applyMatrix4(inv),sz=bb.getSize(new THREE.Vector3());return{bb,sz,cen:bb.getCenter(new THREE.Vector3()),roda:sz.x<d.r*3.2&&bb.max.y<H*.6&&sz.z<.6};});
  const RC=info.filter(f=>f.roda);const Rw=Math.max(.2,...RC.map(f=>f.sz.y/2));
  ms.forEach((o,j)=>{const f=info[j],g=o.geometry.clone(),p=g.attributes.position,n=p.count,cols=new Float32Array(n*3);
   const mm=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),w=new THREE.Vector3();
   const k=p.normalized?({Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535}[p.array.constructor.name]||1):1;
   for(let i=0;i<n;i++){w.set(p.getX(i)/k,p.getY(i)/k,p.getZ(i)/k).applyMatrix4(mm);let c=null;
    for(const r of RC){const dd=Math.hypot(w.x-r.cen.x,w.y-r.cen.y);if(dd<Rw*1.01&&Math.abs(w.z-r.cen.z)<r.sz.z/2+.03){c=dd>Rw*.7?cPn:cA;break;}}
    if(!c)c=(w.y>H*.64&&w.y<H*.95&&w.x>Lr0*.27&&w.x<Lr0*.68)?cV:cP;
    cols[i*3]=c.r;cols[i*3+1]=c.g;cols[i*3+2]=c.b;}
   g.setAttribute('color',new THREE.BufferAttribute(cols,3));o.geometry=g;o.material=mat;if(f.roda)o.userData.roda=1;});
 }
 // rodas: junta as peças de cada roda num eixo para girarem na corrida
 const grupos={},malhas=[],Hh=new THREE.Box3().setFromObject(h),Lr=Hh.max.x,Hc=Hh.max.y;
 if(M.rodas.source!=='^$'||M.nos){const cand=[];cena.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];
   if(M.tudo?o.userData.roda:(M.nos?M.nos.test(o.name||''):ms.some(m=>m&&M.rodas.test(m.name||''))))cand.push(o);});
  const nomeMat=o=>(Array.isArray(o.material)?o.material[0]:o.material).name||'';
  const ehAnc=o=>M.ancora&&M.ancora.test(nomeMat(o));
  const trata=(o,ref)=>{const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),cy=(b.min.y+b.max.y)/2,mn=nomeMat(o);
   if(Math.max(sz.x,sz.y)<d.r*3.2&&sz.z<.6){if(cy<Hc*.5)malhas.push(o);return;}
   if(ref)dividirRoda(o,Lr,ref).forEach(n=>malhas.push(n));
   else if(M.dividir&&b.max.y<Hc*.62&&(M.dividir===true||M.dividir.test(mn)))dividirRoda(o,Lr).forEach(n=>malhas.push(n));};
  if(M.ancora){cand.filter(ehAnc).forEach(o=>trata(o));
   const ref=[];malhas.forEach(o=>{const c=o.userData.c3||new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());const al=o.userData.alt||new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y;
    ref.push({c,R:al/2,k:(c.x>Lr/2?'f':'t')+(c.z>0?'e':'d')});});
   cand.filter(o=>!ehAnc(o)).forEach(o=>trata(o,ref.length?ref:null));}
  else cand.forEach(o=>trata(o));}
 if(M.chao){ // rodas grudadas no chassi: acha cada pneu pelos pontos que encostam no chão e recorta a roda em volta
  const alvo=[];cena.traverse(o=>{if(o.isMesh&&M.chao.test(o.name||''))alvo.push(o);});const grp={};const w=new THREE.Vector3();
  alvo.forEach(o=>{const p=o.geometry.attributes.position,k=p.normalized?({Int8Array:127,Uint8Array:255,Int16Array:32767,Uint16Array:65535}[p.array.constructor.name]||1):1;
   for(let i=0;i<p.count;i++){w.set(p.getX(i)/k,p.getY(i)/k,p.getZ(i)/k).applyMatrix4(o.matrixWorld);if(w.y>Hc*.035)continue;const kk=(w.x>Lr/2?'f':'t')+(w.z>0?'e':'d');const g=grp[kk]=grp[kk]||{x0:1e9,x1:-1e9,z:0,n:0};g.x0=Math.min(g.x0,w.x);g.x1=Math.max(g.x1,w.x);g.z+=w.z;g.n++;}});
  const R=d.r,ref=[];for(const kk in grp){const g=grp[kk];if(g.n<3)continue;ref.push({c:new THREE.Vector3((g.x0+g.x1)/2,R,g.z/g.n),R,k:kk});}
  if(ref.length===4)alvo.forEach(o=>dividirRoda(o,Lr,ref).forEach(n=>malhas.push(n)));}
 malhas.forEach(o=>{const c3=o.userData.c3||new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());const k=(c3.x>Lr/2?'f':'t')+(c3.z>0?'e':'d');(grupos[k]=grupos[k]||[]).push([o,c3]);});
 const rodas=[];
 // o eixo de cada roda é o centro do pneu (a peça mais alta do grupo); peças fora do centro (pinça de freio etc.) ficam paradas no carro
 const altura=o=>{if(o.userData.alt)return o.userData.alt;const b=o.userData.bb||new THREE.Box3().setFromObject(o);return b.max.y-b.min.y;};
 for(const k in grupos){const arr=grupos[k];let ref=arr[0];arr.forEach(a=>{if(altura(a[0])>altura(ref[0]))ref=a;});
  const cen=ref[1].clone(),R=Math.max(.15,altura(ref[0])/2);
  const piv=new THREE.Group();piv.position.copy(cen);inner.add(piv);piv.updateMatrixWorld(true);
  arr.forEach(a=>{if(Math.hypot(a[1].x-cen.x,a[1].y-cen.y)<R*.5)piv.attach(a[0]);});rodas.push(piv);}
 const chama=new THREE.Group();chama.visible=false;inner.add(chama);
 return{root,inner,rodas,chama,d,W:LARG[c.id]||1.8,reb:0,glb:true};
}
(function(){try{
 const cp=o=>JSON.parse(JSON.stringify(o));
 DES.p407=cp(DES.p408);Object.assign(DES.p407,{L:4.59,eixos:[.88,3.6],r:.31,cint:1.05});
 LARG.p407=1.81;FORMA.p407=cp(FORMA.p408);if(typeof MOTOR!=='undefined')MOTOR.p407=cp(MOTOR.p408);
 LAT.p407=cp(LAT.p408);FACE.p407=cp(FACE.p408);
 if(!CARROS.some(c=>c.id==='p407'))CARROS.push({id:'p407',nome:'Peugeot 407 ⭐ 3D real',ano:2008,cv:143,kg:1420,vmax:210,tipo:'sedan',cor:'#9aa4ad',red:6200});
 DES.z4=cp(DES.supra);Object.assign(DES.z4,{L:4.24,eixos:[.9,3.39],r:.315,cint:.82});LARG.z4=1.79;FORMA.z4=cp(FORMA.supra);
 if(typeof MOTOR!=='undefined')MOTOR.z4={cil:6,idle:850,grave:.8,turbo:1,esportivo:1};LAT.z4=cp(LAT.supra);FACE.z4=cp(FACE.supra);
 if(!CARROS.some(c=>c.id==='z4'))CARROS.push({id:'z4',nome:'BMW Z4 35is ⭐ 3D real',ano:2011,cv:340,kg:1525,vmax:250,tipo:'coupe',cor:'#f57c00',red:7000});
 const mu=CARROS.find(c=>c.id==='mustang');if(mu&&!/3D real/.test(mu.nome))mu.nome='Mustang RTR ⭐ 3D real';

 // lote de modelos reais do Drive
 const AUT={p307real:['tonielpro520','CC BY 4.0'],challenger:['Nieve5677','CC BY 4.0'],golfvision:['Ddiaz Design','CC BY-NC-SA 4.0'],jetta:['Ddiaz Design','CC BY-NC-SA 4.0'],p3008:['Nieve5677','CC BY 4.0'],geely:['GARAGISTA','CC BY 4.0'],audiq8:['Ddiaz Design','CC BY-NC-SA 4.0'],c63:['Nieve5677','CC BY 4.0'],gto:['Ddiaz Design','CC BY-NC-SA 4.0'],jaguar:['Nieve5677','CC BY 4.0']};
 const FONTE={p307real:'https://sketchfab.com/3d-models/2008-peugeot-307-eb357098ec05483986262ad8eb8ab0cc',golfvision:'https://sketchfab.com/3d-models/2013-volkswagen-golf-design-vision-gti-25d253cad0114b6ca6b7a2e6b5115277',jetta:'https://sketchfab.com/3d-models/2025-volkswagen-jetta-gli-3708a8c3ccd84b7299ab294b33ec3f22',p3008:'https://sketchfab.com/3d-models/peugeot-3008-03bb3202bcfc4a1bae4e2ecb421f8c90',geely:'https://sketchfab.com/3d-models/geely-galaxy-l6-7731597ac29542e2883a91094264d584',audiq8:'https://sketchfab.com/3d-models/2023-audi-q8-55-e-tron-quattro-ab703bb63618462e9adca41f1bc01540',c63:'https://sketchfab.com/3d-models/mercedes-c63-amg-46a18bee4fc4471e9838154299874ab8',gto:'https://sketchfab.com/3d-models/1965-pontiac-gto-b70ebfcb415146c7b8442ea2877af7ad',jaguar:'https://sketchfab.com/3d-models/jaguar-f-pace-svr-28a9d78913d6492ca1248aabf8059154'};
 const mod=(id,arq,frente,pintura,rodas)=>{MODELOS[id]={arquivo:'modelos/'+arq+'.glb',autor:AUT[arq][0],fonte:FONTE[arq],licenca:AUT[arq][1],frente,pintura,rodas};};
 MODELOS.p408=Object.assign({},MODELOS.p407);Object.assign(MODELOS.mustang,{rodas:/x/,nos:/^Object_(9|15)$/,dividir:true});
 mod('p307','p307real','+z',/^Carro_Pintura$/,/^Carro_(Roda|Roda_1|Pneu|Freio|Freio_Disco)$/);
 const novo=(id,base,dim,larg,mot,car)=>{DES[id]=cp(DES[base]);Object.assign(DES[id],dim);LARG[id]=larg;FORMA[id]=cp(FORMA[base]||{});
  if(typeof MOTOR!=='undefined')MOTOR[id]=mot;if(LAT[base])LAT[id]=cp(LAT[base]);if(FACE[base])FACE[id]=cp(FACE[base]);
  if(!CARROS.some(c=>c.id===id))CARROS.push(Object.assign({id},car));};
 novo('golfvision','golfr',{L:4.3,eixos:[.82,3.45],r:.35},1.9,{cil:6,idle:900,grave:.7,turbo:1,esportivo:1},{nome:'Golf Design Vision GTI ⭐ 3D real',ano:2013,cv:503,kg:1420,vmax:300,tipo:'coupe',cor:'#c62828',red:7200});
 novo('jetta','p408',{L:4.79,eixos:[.92,3.61],r:.32},1.8,{cil:4,idle:800,grave:1,turbo:1},{nome:'Jetta GLI 2025 ⭐ 3D real',ano:2025,cv:230,kg:1450,vmax:250,tipo:'sedan',cor:'#37474f',red:6500});
 novo('p3008','p408',{L:4.45,eixos:[.9,3.58],r:.35},1.84,{cil:4,idle:800,grave:1.1,turbo:1},{nome:'Peugeot 3008 GT ⭐ 3D real',ano:2020,cv:180,kg:1430,vmax:220,tipo:'hatch',cor:'#455a64',red:6000});
 novo('geely','p408',{L:4.78,eixos:[.95,3.7],r:.34},1.89,{cil:2,idle:1400,grave:2.4},{nome:'Geely Galaxy L6 ⭐ 3D real',ano:2024,cv:287,kg:1750,vmax:235,tipo:'sedan',cor:'#5d0f0f',red:6000});
 novo('audiq8','p408',{L:4.92,eixos:[.98,3.91],r:.38},1.94,{cil:2,idle:1400,grave:2.4},{nome:'Audi Q8 e-tron ⭐ 3D real',ano:2023,cv:408,kg:2600,vmax:200,tipo:'hatch',cor:'#b71c1c',red:6000});
 novo('c63','p408',{L:4.69,eixos:[.9,3.74],r:.34},1.84,{cil:8,idle:750,grave:.6,turbo:1,esportivo:1},{nome:'Mercedes C63 AMG ⭐ 3D real',ano:2016,cv:510,kg:1725,vmax:290,tipo:'sedan',cor:'#b0b6bc',red:7000});
 novo('challenger','charger',{L:5.02,eixos:[1.1,4.05],r:.36},1.92,{cil:8,idle:700,grave:.55},{nome:'Dodge Challenger SRT ⭐ 3D real',ano:2015,cv:485,kg:1890,vmax:290,tipo:'coupe',cor:'#ff6f00',red:6400});
 mod('challenger','challenger','-x',/^$/,/x/);MODELOS.challenger.tudo=1;
 novo('gto','charger',{L:5.16,eixos:[1.02,3.97],r:.36},1.87,{cil:8,idle:650,grave:.5},{nome:'Pontiac GTO 1965 ⭐ 3D real',ano:1965,cv:360,kg:1600,vmax:200,tipo:'coupe',cor:'#0d2a5c',red:5200});
 mod('gto','gto','+z',/^CarPaint$/,/^$/);Object.assign(MODELOS.gto,{nos:/lod1_tire|lod11_rims/,dividir:true});
 novo('jaguar','p408',{L:4.75,eixos:[.92,3.79],r:.38},1.94,{cil:8,idle:750,grave:.55,turbo:1,esportivo:1},{nome:'Jaguar F-Pace SVR ⭐ 3D real',ano:2021,cv:550,kg:1995,vmax:283,tipo:'hatch',cor:'#1b5e20',red:6500});
 mod('jaguar','jaguar','+z',/^body$/,/^(tire_mat5|silver|grey|brakes3)$/);
 mod('golfvision','golfvision','+z',/^(paint_colour|body_livery_metal_damage)$/,/^(tyre_generic|wheel_paint_damage_chrome)$/);MODELOS.golfvision.nos=/^WHEEL_/;
 mod('jetta','jetta','+z',/^CarPaint$/,/^tire$/);MODELOS.jetta.nos=/^(Tire_|Rim_)/;
 mod('p3008','p3008','-x',/^0__0__mirror$/,/^(10__10__UniqueID_70|0__0__mirror)$/);
 mod('geely','geely','+z',/^BODY$/,/^(EXT_tyre|DISC|BlackRF)$/);MODELOS.geely.dividir=/^(EXT_tyre|DISC)$/;
 mod('audiq8','audiq8','+z',/^M_EXT_CARP$/,/^$/);Object.assign(MODELOS.audiq8,{nos:/^Tyre(1|[3-9])_/,dividir:true});
 mod('c63','c63','+z',/^body$/,/^(tire_mat5|black_m)$/);
 setTimeout(()=>{if(NO_CLAUDE)return;if(MODELOS[S.sel])carregarGLB(S.sel);},2500);
}catch(e){console.log('p407',e);}})();
// crédito do autor do modelo na Garagem
const _renderGaragemX=renderGaragem;
window.renderGaragem=function(){_renderGaragemX();try{const M=MODELOS[S.sel];const f=document.getElementById('ficha');if(!f)return;
 let cr=document.getElementById('creditoModelo');if(!M){if(cr)cr.remove();return;}
 if(!cr){cr=document.createElement('div');cr.id='creditoModelo';cr.style.cssText='grid-column:1/-1;font-size:11px;opacity:.7;text-align:center';f.parentNode.insertBefore(cr,f.nextSibling);}
 cr.textContent=(NO_CLAUDE||GLB_FALHOU[S.sel])?'Modelo 3D real disponível no app novo (celobuss-ctrl.github.io/arrancada-brasil)':'Modelo 3D: '+M.autor+' (Sketchfab) · Licença: '+M.licenca+(GLB[S.sel]?'':' · carregando...');}catch(e){}};
const _criarCarro3D=criarCarro3D;
window.criarCarro3D=function(c,u,cor){if(MODELOS[c.id]&&!GLB_FALHOU[c.id]&&!NO_CLAUDE){if(GLB[c.id]){try{return carroGLB(c,u,cor);}catch(e){console.log('glb',e);}}else if(!window.__soFoto)carregarGLB(c.id);}
 const g=_criarCarro3D(c,u,cor);try{lateral(g,c,cor);}catch(e){console.log('lateral',e);}try{faces(g,c,cor);}catch(e){console.log('faces',e);}return g;};

// lateral no desenho 2D (miniaturas da garagem e pista 2D)
const _desenharCarro=desenharCarro;
window.desenharCarro=function(ctx,c,cor,x,y,s,giro,opts){
 _desenharCarro.apply(this,arguments);
 try{const d=DES[c.id],cfg=LAT[c.id]||{},vis=(opts&&opts.vis)||visPadrao(),reb=[0,.05,.09][+vis.susp]||0;
  const X=v=>x+v*s,Y=v=>y-v*s+reb*s;ctx.save();
  if(cfg.coluna){const vs=d.vidros.map(v=>({x0:Math.min(...v.map(p=>p[0])),x1:Math.max(...v.map(p=>p[0])),y0:Math.min(...v.map(p=>p[1])),y1:Math.max(...v.map(p=>p[1]))})).sort((a,b)=>a.x0-b.x0);
   ctx.fillStyle='#0b0b0b';for(let i=0;i<vs.length-1;i++){const A=vs[i],B=vs[i+1],gap=B.x0-A.x1;if(gap<=0||gap>.25)continue;
    const y0=Math.max(A.y0,B.y0),y1=Math.min(A.y1,B.y1)-.03;ctx.fillRect(X(A.x1),Y(y1),gap*s,(y1-y0)*s);}}
  if(cfg.saia){ctx.fillStyle='#111';const x0=d.eixos[0]+d.r*1.2,x1=d.eixos[1]-d.r*1.2;ctx.fillRect(X(x0),Y(.38),(x1-x0)*s,.08*s);}
  if(cfg.pisca){ctx.fillStyle='#ff9100';ctx.beginPath();ctx.ellipse(X(d.eixos[1]-d.r*1.5),Y(d.r*2.05),.05*s,.025*s,0,0,7);ctx.fill();}
  if(cfg.tampa){ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=Math.max(1,.01*s);ctx.beginPath();ctx.arc(X(d.eixos[0]+d.r*.25),Y(Math.min(d.cint-.13,d.r*2.3+.12)),.075*s,0,7);ctx.stroke();}
  for(const [fy,t] of (cfg.frisos||[])){ctx.fillStyle=t==='cromo'?'#e6e9ec':'#151515';
   for(let fx=.3;fx<d.L-.35;fx+=.08){const xm=fx+.04;if(d.eixos.some(e=>Math.abs(xm-e)<d.r*1.2&&fy<d.r*2.3))continue;ctx.fillRect(X(fx),Y(fy+.012),.082*s,(t==='cromo'?.025:.05)*s);}}
  ctx.restore();}catch(e){}
};


// ================== FOTOS 3D DOS CARROS NA LISTA ==================
const FOTO={r:null,cena:null,cache:{},fila:[],espera:{},rodando:false,falhou:false};
function fotoInit(){
 if(FOTO.r||FOTO.falhou)return!!FOTO.r;
 try{if(!window.THREE)throw 0;const cv=document.createElement('canvas');cv.width=320;cv.height=150;
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(320,150,false);
  r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.setClearColor(0x000000,0);
  const sc=new THREE.Scene();sc.environment=criarEnv(r);sc.add(new THREE.HemisphereLight(0xffffff,0x444444,.6));
  const l=new THREE.DirectionalLight(0xffffff,2.2);l.position.set(-3,6,6);sc.add(l);const l2=new THREE.DirectionalLight(0xffffff,.8);l2.position.set(5,3,-4);sc.add(l2);
  FOTO.r=r;FOTO.cena=sc;FOTO.cam=new THREE.PerspectiveCamera(28,320/150,.1,60);return true;}catch(e){FOTO.falhou=true;return false;}
}
function chaveFoto(c,cor){const d=dadosCarro(c.id);return c.id+'|'+cor+'|'+(d.turbo>0)+'|'+(d.pneus>0)+'|'+JSON.stringify(d.vis||{});}
function pintar(cv,img){try{const r=window.devicePixelRatio||1;cv.width=(cv.clientWidth||150)*r;cv.height=70*r;const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);
 const k=Math.min(cv.width/img.width,cv.height/img.height);const w=img.width*k,h=img.height*k;x.drawImage(img,(cv.width-w)/2,(cv.height-h)/2,w,h);}catch(e){}}
function tirarFoto(c,cor){
 const d0=dadosCarro(c.id),u=Object.assign({},d0,{cor});window.__soFoto=true;let g;try{g=criarCarro3D(c,u,cor);}finally{window.__soFoto=false;}const d=g.d;
 g.inner.position.set(-d.L/2,-(g.reb||0),0);g.root.rotation.y=-.5;
 const sombra=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));
 sombra.rotation.x=-Math.PI/2;sombra.scale.set(d.L*.55,g.W*.75,1);sombra.position.y=.005;
 FOTO.cena.add(g.root);FOTO.cena.add(sombra);
 const dist=Math.max(3.9,d.L*1.1);FOTO.cam.position.set(.3,1.1,dist);FOTO.cam.lookAt(0,.6,0);
 FOTO.r.render(FOTO.cena,FOTO.cam);const url=FOTO.r.domElement.toDataURL('image/png');
 FOTO.cena.remove(g.root);FOTO.cena.remove(sombra);
 g.root.traverse(o=>{if(o.isMesh){o.geometry&&o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m&&m.dispose&&m.dispose());}});
 return url;
}
function processarFila(){
 if(FOTO.rodando)return;FOTO.rodando=true;
 const passo=()=>{const k=FOTO.fila.shift();if(!k){FOTO.rodando=false;return;}
  const [c,cor]=FOTO.espera[k].dados;let url=null;try{url=tirarFoto(c,cor);}catch(e){console.log('foto',e);}
  if(url){const img=new Image();img.onload=()=>{FOTO.cache[k]=img;(FOTO.espera[k].cvs||[]).forEach(cv=>{if(cv.isConnected)pintar(cv,img);});delete FOTO.espera[k];};img.src=url;}
  else delete FOTO.espera[k];
  setTimeout(passo,30);};
 setTimeout(passo,30);
}
window.__foto={tirarFoto,fotoInit};
// fotos prontas dos carros 3D (feitas com o modelo real), para a lista não precisar baixar todos os modelos
const FOTOS_PRONTAS={};const fotoPronta=id=>{if(!FOTOS_PRONTAS[id]){const im=new Image();im.src='modelos/fotos/'+id+'.png';FOTOS_PRONTAS[id]=im;}return FOTOS_PRONTAS[id];};
const _miniatura=miniatura;
window.miniatura=function(cv,c,cor){
 if(MODELOS[c.id]&&!GLB[c.id]&&!NO_CLAUDE){const im=fotoPronta(c.id);const vai=()=>{if(im.naturalWidth)pintar(cv,im);else _miniatura(cv,c,cor);};if(im.complete)vai();else{_miniatura(cv,c,cor);im.addEventListener('load',()=>{if(cv.isConnected)pintar(cv,im);},{once:true});}return;}
 _miniatura(cv,c,cor); // desenho rápido enquanto a foto 3D fica pronta
 try{if(!fotoInit())return;const k=chaveFoto(c,cor);
  if(FOTO.cache[k]){pintar(cv,FOTO.cache[k]);return;}
  if(!FOTO.espera[k]){FOTO.espera[k]={dados:[c,cor],cvs:[]};FOTO.fila.push(k);}
  FOTO.espera[k].cvs.push(cv);processarFila();}catch(e){}
};
// ================== MAPA ==================

// ================== ARQUIBANCADA REALISTA ==================
function arquibancada(S3,A0,A1,extra){
 if(!extra&&G3D.torcida){G3D.torcida.im.visible=false;G3D.torcida.ih.visible=false;}
 const L0=A0==null?-25:A0,L1=A1==null?300:A1,FIL=7,mt=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),cc=new THREE.Color();
 const corredor=x=>((x-L0)%25+25)%25<1.3;
 // cadeiras
 const cadG=new THREE.BoxGeometry(.44,.1,.4);cadG.translate(0,.05,0);const encG=new THREE.BoxGeometry(.44,.36,.06);encG.translate(0,.23,-.2);
 const assentos=[];for(let i=0;i<FIL;i++)for(let x=L0+.6;x<L1-.4;x+=.56)if(!corredor(x))assentos.push([x,.5+i*.5,-(9+i)+.05,i]);
 const cadM=new THREE.InstancedMesh(cadG,new THREE.MeshStandardMaterial({roughness:.6}),assentos.length),encM=new THREE.InstancedMesh(encG,new THREE.MeshStandardMaterial({roughness:.6}),assentos.length);
 const corCad=[0x1565c0,0x1565c0,0x2e7d32,0xf9a825,0x1565c0,0x2e7d32,0x1565c0];
 assentos.forEach((a,k)=>{mt.makeTranslation(a[0],a[1],a[2]);cadM.setMatrixAt(k,mt);encM.setMatrixAt(k,mt);cc.setHex(corCad[a[3]]).convertSRGBToLinear();cadM.setColorAt(k,cc);encM.setColorAt(k,cc);});
 S3.add(cadM);S3.add(encM);try{const xa=assentos.map(q=>q[0]);fatiarInst(S3,cadM,xa,40);fatiarInst(S3,encM,xa,40);}catch(e){}
 // escadas dos corredores (faixa amarela na borda dos degraus)
 const amarelo=new THREE.MeshStandardMaterial({color:0xfdd835,roughness:.6});
 for(let x=L0;x<L1;x+=25)for(let i=0;i<FIL;i++){const m=caixa(1.2,.04,.06,amarelo,x+.65,.52+i*.5,-(8.52+i));m.castShadow=false;S3.add(m);}
 // grade na frente
 const metal=new THREE.MeshStandardMaterial({color:0xb0b5bb,metalness:.8,roughness:.3});
 const tubo=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,L1-L0,8),metal);tubo.rotation.z=Math.PI/2;tubo.position.set((L0+L1)/2,1.05,-8.45);S3.add(tubo);
 const tubo2=tubo.clone();tubo2.position.y=.75;S3.add(tubo2);
 const posteG=new THREE.CylinderGeometry(.03,.03,1.05,6);posteG.translate(0,.525,0);const nP=Math.floor((L1-L0)/2.5);
 const postes=new THREE.InstancedMesh(posteG,metal,nP);for(let k=0;k<nP;k++){mt.makeTranslation(L0+k*2.5,0,-8.45);postes.setMatrixAt(k,mt);}S3.add(postes);
 // torcedores: corpo, cabeça e braços
 const corpoG=new THREE.CylinderGeometry(.15,.19,.52,7);corpoG.translate(0,.26,0);
 const cabG=new THREE.SphereGeometry(.12,8,6);cabG.translate(0,.64,0);
 const pernaG=new THREE.BoxGeometry(.3,.12,.34);pernaG.translate(0,.06,.12);
 const bracoG=new THREE.BoxGeometry(.07,.42,.07);bracoG.translate(0,.21,0);
 const pessoas=[];for(const a of assentos)if(Math.random()<.78)pessoas.push({x:a[0]+(Math.random()-.5)*.08,y:a[1]+.1,z:a[2]+.02,pe:Math.random()<.22,
   bracos:Math.random()<.35,fase:Math.random()*6.28,alt:.92+Math.random()*.16});
 const n=pessoas.length;
 const corpos=new THREE.InstancedMesh(corpoG,new THREE.MeshStandardMaterial({roughness:.8}),n);
 const cabecas=new THREE.InstancedMesh(cabG,new THREE.MeshStandardMaterial({roughness:.7}),n);
 const pernas=new THREE.InstancedMesh(pernaG,new THREE.MeshStandardMaterial({color:0x2b3a55,roughness:.9}),n);
 const nb=pessoas.filter(p=>p.bracos).length*2;const bracos=new THREE.InstancedMesh(bracoG,new THREE.MeshStandardMaterial({roughness:.8}),Math.max(1,nb));
 const camisas=[0xffffff,0xf5f5f5,0x212121,0x263238,0x37474f,0x9e9e9e,0x1a237e,0x283593,0x0d47a1,0xb71c1c,0x1b5e20,0xfdd835,0x2e7d32,0x5d4037,0xffe0b2,0x4e342e];
 const peles=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0x5c3a21,0xffdbac];
 pessoas.forEach((p,k)=>{p.cam=camisas[Math.floor(Math.random()*camisas.length)];cc.setHex(p.cam).convertSRGBToLinear();corpos.setColorAt(k,cc);
  p.pel=peles[Math.floor(Math.random()*peles.length)];cc.setHex(p.pel).convertSRGBToLinear();cabecas.setColorAt(k,cc);});
 let kb=0;pessoas.forEach(p=>{if(!p.bracos)return;p.kb=kb;cc.setHex(p.cam).convertSRGBToLinear();bracos.setColorAt(kb,cc);bracos.setColorAt(kb+1,cc);kb+=2;});
 const cabeloG=new THREE.SphereGeometry(.128,8,4,0,Math.PI*2,0,Math.PI*.55);cabeloG.translate(0,.655,-.01);
 const cabelos=new THREE.InstancedMesh(cabeloG,new THREE.MeshStandardMaterial({roughness:.9}),n);
 const corCab=[0x1b1b1b,0x2b1b10,0x3e2723,0x4e342e,0x6d4c41,0xc9a26b,0x9e9e9e];const corBone=[0xffffff,0x212121,0xb71c1c,0x1565c0,0x2e7d32,0xfdd835];
 pessoas.forEach((p,k)=>{const bone=Math.random()<.25;cc.setHex(bone?corBone[Math.floor(Math.random()*corBone.length)]:corCab[Math.floor(Math.random()*corCab.length)]).convertSRGBToLinear();cabelos.setColorAt(k,cc);});
 [corpos,cabecas,pernas,bracos,cabelos].forEach(m=>{m.castShadow=false;m.receiveShadow=false;S3.add(m);});
 const T={pessoas,corpos,cabecas,pernas,bracos,cabelos,ini:0};try{posicionarTorcida(T,0,0,true);fatiarTorcida(S3,T);}catch(e){console.log('fatiar',e);}if(extra)(G3D.torcidasExtra=G3D.torcidasExtra||[]).push(T);else G3D.torcida2=T;
 posicionarTorcida(T,0,0,true);
 // faixas penduradas no teto
 const faixas=[['VAI BRASIL!','#009c3b','#ffdf00'],['ARRANCADA BRASIL','#111','#ffd23f'],['400 METROS','#c62828','#fff'],['ACELERA!','#1565c0','#fff']];
 faixas.forEach((f,i)=>{const t=texCanvas(512,96,(c,w,h)=>{c.fillStyle=f[1];c.fillRect(0,0,w,h);c.fillStyle=f[2];c.font='900 58px sans-serif';c.textAlign='center';c.fillText(f[0],w/2,70,490);});
  for(let x=L0+35+i*75;x<L1;x+=300){const m=new THREE.Mesh(new THREE.PlaneGeometry(8,1.5),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}));m.position.set(x,5.7,-8.1);S3.add(m);}});
}

// divide uma multidão instanciada em pedaços de 40 m ao longo da pista: o celular só desenha o pedaço que a câmera vê
function fatiarInst(S3,im,xs,tam){const n=im.count,grupos=new Map();for(let k=0;k<n;k++){const g=Math.floor((xs[k]||0)/tam);if(!grupos.has(g))grupos.set(g,[]);grupos.get(g).push(k);}
 const mapa=new Int32Array(n*2),partes=[],mt=new THREE.Matrix4(),cc=new THREE.Color();let pi=0;
 for(const [g,idx] of grupos){const geo=im.geometry.clone();const m=new THREE.InstancedMesh(geo,im.material,idx.length);
  idx.forEach((k,l)=>{im.getMatrixAt(k,mt);m.setMatrixAt(l,mt);if(im.instanceColor){im.getColorAt(k,cc);m.setColorAt(l,cc);}mapa[k*2]=pi;mapa[k*2+1]=l;});
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(g*tam+tam/2,3,-12.5),tam*.75+8);m.frustumCulled=true;m.castShadow=false;m.receiveShadow=false;S3.add(m);partes.push(m);pi++;}
 S3.remove(im);
 return{partes,count:n,setMatrixAt(k,m2){const p=partes[mapa[k*2]];if(p)p.setMatrixAt(mapa[k*2+1],m2);},
  instanceMatrix:{set needsUpdate(v){partes.forEach(p=>p.instanceMatrix.needsUpdate=v);}},
  set visible(v){partes.forEach(p=>p.visible=v);},get visible(){return partes.length?partes[0].visible:true;}};}
function fatiarTorcida(S3,T){const xs=T.pessoas.map(p=>p.x);
 for(const k of ['corpos','cabecas','pernas','cabelos'])if(T[k]&&T[k].isInstancedMesh)T[k]=fatiarInst(S3,T[k],xs,40);
 if(T.bracos&&T.bracos.isInstancedMesh){const xb=[];T.pessoas.forEach(p=>{if(p.bracos){xb[p.kb]=p.x;xb[p.kb+1]=p.x;}});T.bracos=fatiarInst(S3,T.bracos,xb,40);}}
const M2_TORCIDA=new THREE.Matrix4(),MT_TORCIDA=new THREE.Matrix4();
function posicionarTorcida(T,t,anima,tudo){
 const mt=MT_TORCIDA,ps=T.pessoas,n=ps.length,lote=tudo?n:Math.min(n,700);
 for(let j=0;j<lote;j++){const k=(T.ini+j)%n,p=ps[k];
  const pulo=anima>0?Math.max(0,Math.sin(t*9+p.fase))*.22*anima:(p.pe?0:0);
  const y=p.y+(p.pe?.38:0)+pulo,s=p.alt;
  mt.makeScale(s,s,s).setPosition(p.x,y,p.z);T.corpos.setMatrixAt(k,mt);T.cabecas.setMatrixAt(k,mt);if(T.cabelos)T.cabelos.setMatrixAt(k,mt);
  mt.makeTranslation(p.x,p.y+(p.pe?0:0),p.z+(p.pe?-.1:0));if(p.pe)mt.makeScale(1,3.2,1).setPosition(p.x,p.y,p.z);T.pernas.setMatrixAt(k,mt);
  if(p.bracos){const ang=anima>0?.25+Math.sin(t*12+p.fase)*.35:.3;
   for(const sd of [-1,1]){const m2=M2_TORCIDA.makeRotationZ(sd*ang);m2.setPosition(p.x+sd*.17*s,y+.42*s,p.z);T.bracos.setMatrixAt(p.kb+(sd>0?1:0),m2);}}}
 T.ini=(T.ini+lote)%n;
 [T.corpos,T.cabecas,T.pernas,T.bracos,T.cabelos].forEach(m=>{if(m)m.instanceMatrix.needsUpdate=true;});
}
function bandeiraBR(c,w,h){c.fillStyle='#009c3b';c.fillRect(0,0,w,h);c.fillStyle='#ffdf00';c.beginPath();c.moveTo(w*.08,h/2);c.lineTo(w/2,h*.1);c.lineTo(w*.92,h/2);c.lineTo(w/2,h*.9);c.closePath();c.fill();
 c.fillStyle='#002776';c.beginPath();c.arc(w/2,h/2,h*.25,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=h*.035;c.beginPath();c.arc(w/2,h*.78,h*.4,-2.1,-1.05);c.stroke();}
function texto(c,t,x,y,tam,cor,al){c.fillStyle=cor;c.font=`900 ${tam}px system-ui,sans-serif`;c.textAlign=al||'center';c.fillText(t,x,y);}
function melhorarMapa(S3){
 const sem=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true;}});return o;};
 const plano=(lx,lz,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(lx,lz),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;S3.add(m);return m;};
 const bloco=(sx,sy,sz,mat,x,y,z)=>{const m=caixa(sx,sy,sz,mat,x,y,z);m.castShadow=false;S3.add(m);return m;};
 const cor=h=>new THREE.MeshStandardMaterial({color:h,roughness:.7});
 try{arquibancada(S3);}catch(e){console.log('arquibancada',e);}
 try{const aco=new THREE.MeshStandardMaterial({color:0x9aa3ab,metalness:.75,roughness:.35}),vidro=new THREE.MeshStandardMaterial({color:0x10263f,metalness:.6,roughness:.1,emissive:0x0a1a2e,emissiveIntensity:.5}),branco=new THREE.MeshStandardMaterial({color:0xeceff1,roughness:.7});
  const add=(m,ry)=>{if(ry)m.rotation.y=ry;m.castShadow=false;S3.add(m);return m;};
  // treliças sob o telhado (do muro de trás até a borda da frente)
  for(let x=-25;x<=300;x+=12.5){const v=add(caixa(.18,.18,9.2,aco,x,5.1,-12.4));v.rotation.x=-.33;add(caixa(.14,.14,8.6,aco,x,6.45,-12.3));}
  // cabine de narração e camarotes em cima do muro de trás
  add(caixa(42,3.2,3.4,branco,140,8.3,-15.2));add(caixa(41,1.6,.08,vidro,140,8.5,-13.48));add(caixa(43,.25,3.8,aco,140,10.0,-15.2));
  const placa=texCanvas(512,64,(c,w,h)=>{c.fillStyle='#0d47a1';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='900 38px sans-serif';c.textAlign='center';c.fillText('CABINE DE NARRAÇÃO · CAMAROTES',w/2,46);});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(20,2.4),new THREE.MeshStandardMaterial({map:placa,roughness:.6}));pl.position.set(140,11.4,-15.1);S3.add(pl);
  // torres de iluminação atrás da arquibancada
  for(let x=0;x<=300;x+=75){add(caixa(.5,22,.5,aco,x,11,-19));const l=add(caixa(4,1.4,.6,new THREE.MeshStandardMaterial({color:0xfffde7,emissive:0xfff8e1,emissiveIntensity:.7}),x,22,-18.6));}
 }catch(e){console.log('estrutura',e);}
 // pista de concreto na largada (como nas pistas de verdade)
 const conc=new THREE.MeshStandardMaterial({roughness:.8,map:texCanvas(256,256,(c,w,h)=>{ruido(c,w,h,'#8d8b86',32,5000,2);
  c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.beginPath();c.moveTo(1,0);c.lineTo(1,h);c.stroke();c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();},[12,1])});
 plano(64,12.4,conc,4.4+32,.012,0);
 // caixa de burnout molhada atrás da largada
 plano(15,12.4,new THREE.MeshStandardMaterial({color:0x1b1d20,roughness:.06,metalness:.4}),-5.6,.014,0);
 // área de escape depois da chegada: brita e rede de proteção
 plano(90,16,new THREE.MeshStandardMaterial({roughness:1,map:texCanvas(256,256,(c,w,h)=>ruido(c,w,h,'#b59b72',60,9000,3),[30,6])}),DIST+203,.006,0);
 const rede=new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,map:texCanvas(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(255,140,0,.9)';c.lineWidth=3;
  for(let i=0;i<=w;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}},[16,3])});
 const rd=new THREE.Mesh(new THREE.PlaneGeometry(16,3),rede);rd.rotation.y=Math.PI/2;rd.position.set(DIST+248,1.5,0);S3.add(rd);
 const poste=cor(0x777a80);for(let z=-8;z<=8;z+=4)bloco(.12,3.2,.12,poste,DIST+248,1.6,z);
 // bandeiras do Brasil em cima do muro
 const bTex=texCanvas(180,126,bandeiraBR),bMat=new THREE.MeshStandardMaterial({map:bTex,side:THREE.DoubleSide,roughness:.8});
 G3D.bandeiras=[];
 for(let x=15;x<=420;x+=30){bloco(.06,3.2,.06,poste,x,2.6,-6.95);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.9),bMat);f.geometry.translate(.65,0,0);f.position.set(x+.03,3.7,-6.95);S3.add(f);G3D.bandeiras.push(f);}
 // placar eletrônico perto da chegada
 const pc=document.createElement('canvas');pc.width=512;pc.height=256;
 const pt=new THREE.CanvasTexture(pc);pt.encoding=THREE.sRGBEncoding;
 const pm=new THREE.Mesh(new THREE.PlaneGeometry(10,5),new THREE.MeshBasicMaterial({map:pt,toneMapped:false}));
 const xp=DIST-28;pm.position.set(xp,7,-8.6);S3.add(pm);
 bloco(10.6,5.6,.4,cor(0x1a1a1a),xp,7,-8.85);bloco(.4,4.5,.4,poste,xp-3.5,2.25,-8.9);bloco(.4,4.5,.4,poste,xp+3.5,2.25,-8.9);
 G3D.placar={c:pc.getContext('2d'),tex:pt,ult:0};desenharPlacar(null);
 // torre de cronometragem
 const xt=DIST+30,vidro=new THREE.MeshStandardMaterial({color:0x10283c,metalness:.6,roughness:.1});
 bloco(7,6,6,cor(0xd8d4cc),xt,3,-15);bloco(7.4,2.2,6.4,vidro,xt,7.1,-15);bloco(8,.4,7,cor(0xc62828),xt,8.4,-15);
 const tTex=texCanvas(512,96,(c,w,h)=>{c.fillStyle='#c62828';c.fillRect(0,0,w,h);texto(c,'CRONOMETRAGEM',w/2,66,52,'#fff');});
 const tp=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:tTex}));tp.position.set(xt,9.3,-11.45);S3.add(tp);
 bloco(7,1.3,.1,cor(0xc62828),xt,9.3,-11.55);
 // área dos boxes: chão de terra, tendas e carros da equipe
 plano(250,26,new THREE.MeshStandardMaterial({roughness:1,map:texCanvas(256,256,(c,w,h)=>ruido(c,w,h,'#8a7350',50,7000,3),[40,5])}),430,-.05,-22);
 const lona=[0xe53935,0xfdd835,0x1e88e5,0x43a047,0xfb8c00,0x8e24aa];
 for(let i=0;i<8;i++){const x=318+i*26,z=i%2?-25:-14,tg=new THREE.Group();tg.position.set(x,0,z);
  for(const [a,b] of [[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]]){const p=new THREE.Mesh(new THREE.BoxGeometry(.08,2.4,.08),poste);p.position.set(a,1.2,b);tg.add(p);}
  const teto=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.1,4,1),new THREE.MeshStandardMaterial({color:lona[i%lona.length],roughness:.6,side:THREE.DoubleSide}));
  teto.rotation.y=Math.PI/4;teto.position.y=2.95;tg.add(teto);S3.add(sem(tg));}
 for(let i=0;i<5;i++){const c=CARROS[(i*2+1)%CARROS.length],u={motor:0,turbo:i%2,pneus:1,cambio:0,peso:0,nitro:1,vis:visPadrao(),num:10+i};
  try{const g=criarCarro3D(c,u,CORES[(i*3+2)%CORES.length]);const d=g.d;g.inner.position.set(-d.L/2,-d.r,0);
   g.root.position.set(330+i*42,d.r,-19.5);g.root.rotation.y=.4+i*.5;S3.add(sem(g.root));}catch(e){}}
 // carretas e caixas de ferramentas
 for(let i=0;i<4;i++){const x=345+i*52;bloco(6,2.6,2.4,cor([0xeeeeee,0x263238,0xb71c1c,0x0d47a1][i]),x,1.5,-29);bloco(.8,.8,.8,cor(0xc62828),x-4,.4,-27);}
}
function desenharPlacar(C){
 const P=G3D.placar;if(!P)return;const c=P.c,w=512,h=256;
 c.fillStyle='#050505';c.fillRect(0,0,w,h);c.fillStyle='#111';for(let x=0;x<w;x+=4)c.fillRect(x,0,1,h);
 texto(c,'ARRANCADA BRASIL',w/2,40,34,'#ffd23f');
 if(!C){texto(c,'400 METROS',w/2,140,60,'#ff6d00');}
 else{const ps=[C.pilotos[1],C.pilotos[0]];
  const ord=C.pilotos.filter(p=>p.fim!==null&&isFinite(p.fim)).sort((a,b)=>a.fim-b.fim);
  ps.forEach((p,i)=>{const y=110+i*80;let tempo;
   if(p.queimou)tempo='QUEIMOU';else if(p.saiu)tempo='SAIU';else if(p.fim!==null&&isFinite(p.fim))tempo=p.fim.toFixed(3);
   else if(C.fase==='verde'&&p.largou)tempo=Math.max(0,C.t-C.tVerde).toFixed(2);else tempo='--.--';
   const ganhou=ord[0]===p&&C.acabou;
   texto(c,(ganhou?'🏆 ':'')+String(p.nome).slice(0,11).toUpperCase(),18,y,30,ganhou?'#7CFC7C':'#fff','left');
   texto(c,tempo,w-18,y,44,'#ff6d00','right');
   texto(c,Math.round(p.vmaxAtingida*3.6)+' km/h',w-18,y+30,22,'#4fc3f7','right');});}
 P.tex.needsUpdate=true;
}
const _criarCena=criarCena;
window.criarCena=function(r){const S3=_criarCena(r);try{melhorarMapa(S3);}catch(e){console.log('mapa',e);}try{esticarPista(S3);}catch(e){console.log('pista',e);}return S3;};
function esticarPista(S3){if(DIST<=450)return;const fim=DIST+300,esc=(fim+100)/660;
 S3.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.parameters)return;const g=o.geometry.parameters;
  const ajusta=m=>{if(m&&m.map){m.map=m.map.clone();m.map.needsUpdate=true;m.map.repeat.x*=esc;}};
  if(o.geometry.type==='PlaneGeometry'&&g.width===660){o.scale.x=esc;o.position.x=(fim-100)/2;ajusta(o.material);}
  else if(o.geometry.type==='BoxGeometry'&&g.width===660){o.scale.x=esc;o.position.x=(fim-100)/2;(Array.isArray(o.material)?o.material:[o.material]).forEach(ajusta);}
  else if(o.geometry.type==='PlaneGeometry'&&g.width===2600){o.scale.x=(fim+700)/2600;o.position.x=(fim-700)/2;ajusta(o.material);}});
 if(S3.fog)S3.fog.far=Math.max(S3.fog.far,1200);
 S3.userData.dist=DIST;G3D.torcidasExtra=[];
 const cinza=new THREE.MeshStandardMaterial({color:0x8d8f94,roughness:.85}),telhado=new THREE.MeshStandardMaterial({color:0xd0d3d8,metalness:.6,roughness:.4});
 const estrutura=(L0,L1)=>{const m=(L0+L1)/2,w=L1-L0;for(let i=0;i<7;i++)S3.add(caixa(w,.5,1.0,cinza,m,.25+i*.5,-(9+i)));
  S3.add(caixa(w,4.6,.3,cinza,m,2.3,-16.2));S3.add(caixa(w,.12,8.6,telhado,m,6.6,-12.3));for(let x=L0;x<=L1;x+=25)S3.add(caixa(.25,6.6,.25,telhado,x,3.3,-15.9));
  arquibancada(S3,L0,L1,true);const T=G3D.torcidasExtra[G3D.torcidasExtra.length-1];if(T){T.x0=L0;T.x1=L1;}};
 // arquibancada do meio (meia milha) e a grande da chegada
 estrutura(Math.round(DIST/2)-60,Math.round(DIST/2)+60);
 estrutura(DIST-200,DIST+25);
 // bandeiras no muro a pista toda
 const poste=new THREE.MeshStandardMaterial({color:0xb0b5bb,metalness:.7,roughness:.35});
 const bMat=new THREE.MeshStandardMaterial({map:texCanvas(180,126,bandeiraBR),side:THREE.DoubleSide,roughness:.8});G3D.bandeiras=G3D.bandeiras||[];
 for(let x=450;x<=DIST+20;x+=60){S3.add(caixa(.06,3.2,.06,poste,x,2.6,-6.95));const f=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.9),bMat);f.geometry.translate(.65,0,0);f.position.set(x+.03,3.7,-6.95);S3.add(f);G3D.bandeiras.push(f);}
 // placas de distância do outro lado da pista
 const placa=(x,t,cor)=>{const tx=texCanvas(256,128,(c,w,h)=>{c.fillStyle=cor||'#111';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff';c.font='900 '+(t.length>6?40:56)+'px sans-serif';c.textAlign='center';c.fillText(t,w/2,h/2+18,236);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.6),new THREE.MeshStandardMaterial({map:tx,roughness:.7,side:THREE.DoubleSide}));m.position.set(x,2.15,-7.25);S3.add(m);S3.add(caixa(.12,1.4,.12,poste,x,.7,-7.3));};
 for(let x=100;x<DIST;x+=100){if(Math.abs(x-402)<30||Math.abs(x-805)<30)continue;placa(x,x+' m');}
 placa(402,'1/4 MILHA','#c62828');placa(805,'1/2 MILHA','#1565c0');if(DIST>1300)placa(1207,'3/4 MILHA','#2e7d32');
 // torres de luz
 for(let x=500;x<DIST+100;x+=120)for(const z of [-18,28]){S3.add(caixa(.35,14,.35,poste,x,7,z));const l=caixa(2.6,.6,.5,new THREE.MeshStandardMaterial({color:0xfffde7,emissive:0xfff3c4,emissiveIntensity:.6}),x,14,z);l.castShadow=false;S3.add(l);}
 // árvores dos dois lados
 const tronco=new THREE.CylinderGeometry(.18,.25,2.2,6);tronco.translate(0,1.1,0);const copa=new THREE.ConeGeometry(1.6,4.2,7);copa.translate(0,4,0);
 const pos=[];for(let x=560;x<DIST+250;x+=9+Math.random()*10)for(const lado of [-1,1])if(Math.random()<.75)pos.push([x+Math.random()*4,lado*(lado<0?24+Math.random()*30:24+Math.random()*30)]);
 const it=new THREE.InstancedMesh(tronco,new THREE.MeshStandardMaterial({color:0x6d4c41,roughness:.9}),pos.length),ic=new THREE.InstancedMesh(copa,new THREE.MeshStandardMaterial({roughness:.85}),pos.length);
 const mt=new THREE.Matrix4(),cc=new THREE.Color();pos.forEach((p,k)=>{const sc=.8+Math.random()*.6;mt.makeScale(sc,sc,sc).setPosition(p[0],0,p[1]);it.setMatrixAt(k,mt);ic.setMatrixAt(k,mt);cc.setHSL(.27+Math.random()*.07,.45,.22+Math.random()*.1);ic.setColorAt(k,cc);});
 it.castShadow=ic.castShadow=false;S3.add(it);S3.add(ic);}
const _atualizar3D=atualizar3D;
window.atualizar3D=function(C,dt){_atualizar3D(C,dt);
 // rodas: em alta velocidade a roda dá quase uma volta por quadro e parece parada (efeito estroboscópico); limita o giro visível por quadro
 try{for(const p of C.pilotos){const g=p.g3d;if(!g||!g.rodas||!g.rodas.length)continue;const dg=p.giro-(g._gAnt==null?p.giro:g._gAnt);g._gAnt=p.giro;g._ang=(g._ang||0)+Math.sign(dg)*Math.min(Math.abs(dg),.24)+(p.patinou>0&&p.largou&&p.fim===null?.18:0);/* pneu patinando gira mais rápido que o carro anda */for(const w of g.rodas)w.rotation.z=-g._ang;}}catch(e){}
 try{if(G3D.torcida2){const tv=C.t-C.tVerde;const anima=(tv>0&&tv<6)||C.acabou?1:(C.fase==='pre'?.25:0);if(anima||G3D.torcida2.animando){posicionarTorcida(G3D.torcida2,C.t,anima,false);G3D.torcida2.animando=anima>0;}}}catch(e){}
 try{if(G3D.torcidasExtra&&G3D.torcidasExtra.length&&G3D.cena&&G3D.cena.userData.dist===DIST){const lider=Math.max(...C.pilotos.map(p=>p.x));
  G3D.torcidasExtra.forEach(T=>{const perto=lider>T.x0-250&&lider<T.x1+60,anima=perto||C.acabou?1:0;if(anima||T.animando){posicionarTorcida(T,C.t,anima,false);T.animando=anima>0;}});}}catch(e){}
 try{if(G3D.bandeiras)G3D.bandeiras.forEach((f,i)=>{f.rotation.y=Math.sin(C.t*2.6+i*.9)*.35;});
  const agora=performance.now();if(G3D.placar&&agora-G3D.placar.ult>150){G3D.placar.ult=agora;desenharPlacar(C);}}catch(e){}};

// ================== ONLINE: conexão dupla ==================
// O anfitrião fica nos dois caminhos ao mesmo tempo (sala do Claude + conexão direta),
// assim o outro celular acha a corrida de qualquer jeito que tenha aberto o jogo.
let roomP2=null;
function obterRoom2(){
 if(roomP2)return roomP2;
 if(window.parent===window&&!(window.claude&&window.claude.use))return Promise.resolve(null);
 roomP2=new Promise(res=>{let n=0;const falhou=()=>{roomP2=null;res(null);};
  const tentar=()=>{if(window.claude&&typeof window.claude.use==='function'){
    Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),10000))]).then(r=>{if(r)res(r);else falhou();},falhou);}
   else if(n++<24)setTimeout(tentar,250);else falhou();};
  tentar();});
 return roomP2;
}
async function tentarRoom(codigo){const room=await obterRoom2();if(!room)return{erro:'indisponivel'};
 try{const s=await room.join('arrancada-'+codigo);return s?{sala:s}:{erro:'falhou'};}catch(e){return{erro:'falhou'};}}
function tentarPeer(codigo,host){if(!window.Peer)return Promise.resolve({erro:'nao-carregou'});
 return salaPeer(codigo,host).then(s=>({sala:s}),e=>({erro:(e&&e.type)||'rede'}));}
function combinar(salas){
 if(salas.length===1)return salas[0];
 const peers=()=>{const out=[];let eu=false;for(const s of salas){let ps=[];try{ps=s.peers()||[];}catch(e){}
   for(const p of ps){if(p.sameTab){if(eu)continue;eu=true;}out.push(p);}}return out;};
 return{name:salas[0].name,peers,
  presence:p=>Promise.all(salas.map(s=>Promise.resolve().then(()=>s.presence(p)).catch(()=>{}))),
  onPeers:(h,err)=>{const uns=salas.map(s=>s.onPeers(ch=>h({peers:peers(),joined:(ch.joined||[]).filter(p=>!p.sameTab),left:ch.left||[],updated:ch.updated||[]}),err));
   return()=>uns.forEach(u=>{try{u&&u();}catch(e){}});},
  leave:()=>Promise.all(salas.map(s=>Promise.resolve().then(()=>s.leave()).catch(()=>{}))),
  emit:async()=>{},on:()=>()=>{}};
}
function esperarAnfitriao(sala,ms){return new Promise(res=>{let fim=false,un=null,vistos=0;
 const ver=ps=>{if(fim)return;const outros=(ps||[]).filter(p=>!p.sameTab);vistos=Math.max(vistos,outros.length);
  if(outros.some(p=>p.presence&&p.presence.host)){fim=true;try{un&&un();}catch(e){}res({ok:true,vistos});}};
 try{un=sala.onPeers(ch=>ver(ch.peers));ver(sala.peers());}catch(e){}
 const iv=setInterval(()=>{try{ver(sala.peers());}catch(e){}},500);
 setTimeout(()=>{clearInterval(iv);if(!fim){fim=true;try{un&&un();}catch(e){}res({ok:false,vistos});}},ms);});}

// ---- terceiro caminho: servidor público de mensagens (funciona em qualquer rede, inclusive 4G) ----
function carregarScript(src){return new Promise((res,rej)=>{const e=document.createElement('script');e.src=src;e.onload=res;e.onerror=rej;document.head.appendChild(e);});}
let mqttLib=null;
function obterMqtt(){if(window.mqtt&&window.mqtt.connect)return Promise.resolve(window.mqtt);
 if(!mqttLib)mqttLib=carregarScript('mqtt.min.js').catch(()=>carregarScript('https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js')).then(()=>window.mqtt||null).catch(()=>{mqttLib=null;return null;});return mqttLib;}
const BROKERS=window.ARRANCADA_BROKERS||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
function salaMqtt(codigo){return new Promise(async(res,rej)=>{
 const lib=await obterMqtt();if(!lib||!lib.connect){rej({type:'nao-carregou'});return;}
 const eu='m'+Math.random().toString(36).slice(2,10),base='arrancadabr/v2/'+codigo+'/p/';
 let ok=false,my={},tmr=null,pend=false,ult=0,falhas=0;const clis=[],peers=new Map(),hs=[];const dec=new TextDecoder();
 const snap=()=>[Object.freeze({peer:eu,sameTab:true,isMe:true,presence:my})].concat([...peers.values()].map(p=>p.obj));
 const avisar=(j,l,u)=>{const ps=snap();hs.slice().forEach(h=>{try{h({peers:ps,joined:j||[],left:l||[],updated:u||[]});}catch(e){}});};
 const enviar=()=>{pend=false;ult=performance.now();const msg=JSON.stringify(my);clis.forEach(c=>{if(c.connected){try{c.publish(base+eu,msg,{qos:0});}catch(e){}}});};
 const agendar=()=>{const dt=performance.now()-ult;if(dt>=90)enviar();else if(!pend){pend=true;setTimeout(enviar,90-dt);}};
 const R={name:'mqtt-'+codigo,peers:()=>snap(),conectados:()=>clis.filter(c=>c.connected).length,
  presence:async p=>{const n=Object.assign({},my,p);for(const k in p)if(p[k]===null)delete n[k];my=n;agendar();},
  onPeers:h=>{hs.push(h);setTimeout(()=>{try{h({peers:snap(),joined:[],left:[],updated:[]});}catch(e){}},0);return()=>{const i=hs.indexOf(h);if(i>=0)hs.splice(i,1);};},
  leave:async()=>{clearInterval(tmr);clis.forEach(c=>{try{c.publish(base+eu,'null');}catch(e){}});setTimeout(()=>clis.forEach(c=>{try{c.end(true);}catch(e){}}),300);},
  emit:async()=>{},on:()=>()=>{}};
 const aoMsg=(top,msg)=>{const id=top.slice(base.length);if(!id||id===eu)return;let pr=null;try{pr=JSON.parse(typeof msg==='string'?msg:dec.decode(msg));}catch(e){return;}
  if(!pr||typeof pr!=='object'){const p=peers.get(id);if(p){peers.delete(id);avisar([],[p.obj],[]);}return;}
  const novo=!peers.has(id),obj=Object.freeze({peer:id,sameTab:false,isMe:false,presence:Object.freeze(pr)});peers.set(id,{obj,t:performance.now()});
  avisar(novo?[obj]:[],[],novo?[]:[obj]);};
 // conecta em TODOS os servidores ao mesmo tempo; basta um funcionar
 BROKERS.forEach((url,i)=>{let c;try{c=lib.connect(url,{clientId:eu+'_'+i,clean:true,connectTimeout:8000,reconnectPeriod:3000,keepalive:20,will:{topic:base+eu,payload:'null',qos:0,retain:false}});}catch(e){falhas++;return;}
  clis.push(c);
  c.on('connect',()=>{c.subscribe(base+'+',{qos:0});try{c.publish(base+eu,JSON.stringify(my),{qos:0});}catch(e){}
   if(!ok){ok=true;tmr=setInterval(()=>{enviar();const t=performance.now(),saiu=[];for(const [k,p] of peers)if(t-p.t>9000){peers.delete(k);saiu.push(p.obj);}if(saiu.length)avisar([],saiu,[]);},1500);res(R);}});
  c.on('message',aoMsg);c.on('error',()=>{});});
 setTimeout(()=>{if(!ok){clis.forEach(c=>{try{c.end(true);}catch(e){}});rej({type:'sem-conexao'});}},12000);
});}
window.ArrancadaNet={salaMqtt:(c)=>salaMqtt(c),esperar:(s,m)=>esperarAnfitriao(s,m)};
function tentarMqtt(codigo){return salaMqtt(codigo).then(s=>({sala:s}),e=>({erro:(e&&e.type)||'rede'}));}
function comTempo(p,ms,tarde){let fim=false;return Promise.race([p.then(r=>{if(fim&&r&&r.sala&&tarde)tarde(r.sala);fim=true;return r;}),new Promise(r=>setTimeout(()=>{if(!fim){fim=true;r({erro:'timeout'});}},ms))]);}
const NOME_ERRO={indisponivel:'indisponível',falhou:'falhou','nao-carregou':'não carregou',timeout:'sem resposta',network:'bloqueada',
 'server-error':'servidor fora do ar','socket-error':'bloqueada','socket-closed':'bloqueada','browser-incompatible':'navegador não suporta'};
function diag(rs,pr,ms){const t=(r)=>r.sala?'✅':'❌ '+(NOME_ERRO[r.erro]||r.erro||'?');
 return `<br><small style="opacity:.75">Claude: ${t(rs)} · Direta: ${t(pr)}`+(ms?` · Servidor: ${t(ms)}`:'')+`</small>`;}
const MSG_LOGIN='🔑 Para correr online, use o app novo: <b>celobuss-ctrl.github.io/arrancada-brasil</b> (não precisa de login). Ou faça login no Claude.<br><small>Toque em <b>Entrar</b> lá em cima, faça login e abra o jogo de novo. Precisa fazer isso <b>nos dois celulares</b> (pode ser a mesma conta).</small>';
const MSG_FALHA='😕 Não deu para conectar.<br><small>Confira se os dois celulares têm internet e se os dois abriram <b>celobuss-ctrl.github.io/arrancada-brasil</b> na versão mais nova.</small>';

function combinarDin(){const salas=[],hs=[];let pres={};
 const peers=()=>{const out=[];let eu=false;for(const s of salas){let ps=[];try{ps=s.peers()||[];}catch(e){}
   for(const p of ps){if(p.sameTab){if(eu)continue;eu=true;}out.push(p);}}return out;};
 const ligar=(rec,s)=>{try{rec.uns.push(s.onPeers(ch=>rec.h({peers:peers(),joined:(ch.joined||[]).filter(p=>!p.sameTab),left:ch.left||[],updated:ch.updated||[]}),rec.err));}catch(e){}};
 return{name:'combo',peers,salas,
  presence:p=>{pres=Object.assign({},pres,p);for(const k in p)if(p[k]===null)delete pres[k];
   return Promise.all(salas.map(s=>Promise.resolve().then(()=>s.presence(p)).catch(()=>{})));},
  onPeers:(h,err)=>{const rec={h,err,uns:[]};hs.push(rec);salas.forEach(s=>ligar(rec,s));
   return()=>{rec.uns.forEach(u=>{try{u&&u();}catch(e){}});const i=hs.indexOf(rec);if(i>=0)hs.splice(i,1);};},
  leave:()=>Promise.all(salas.map(s=>Promise.resolve().then(()=>s.leave()).catch(()=>{}))),
  add:s=>{salas.push(s);if(Object.keys(pres).length)Promise.resolve().then(()=>s.presence(pres)).catch(()=>{});hs.forEach(rec=>ligar(rec,s));},
  emit:async()=>{},on:()=>()=>{}};}
window.criarSala=async function(){
 guardarApelido();msgNet('Conectando...');
 for(let tent=0;tent<4;tent++){const c=String(1000+Math.floor(Math.random()*9000));
  const combo=combinarDin(),res={rs:{erro:'...'},pr:{erro:'...'},ms:{erro:'...'}};let entrou=false,acabou=false;
  await new Promise(done=>{let pend=3;
   const chegou=(k,r)=>{res[k]=r;
    if(r.sala){if(acabou&&!entrou){try{r.sala.leave();}catch(e){}}
     else{combo.add(r.sala);
      if(!entrou){entrou=true;entrar(c,true,combo).then(()=>{msgNet('🟢 Corrida aberta. Esperando o outro celular...'+diag(res.rs,res.pr,res.ms));try{presencaLobby();}catch(e){}});done();}
      else if(NET.sala===combo)msgNet('🟢 Corrida aberta. Esperando o outro celular...'+diag(res.rs,res.pr,res.ms));}}
    if(--pend===0)done();};
   tentarRoom(c).then(r=>chegou('rs',r));tentarPeer(c,true).then(r=>chegou('pr',r));tentarMqtt(c).then(r=>chegou('ms',r));
   setTimeout(done,16000);});
  acabou=true;
  if(entrou)return;
  if(res.pr.erro==='unavailable-id')continue;
  msgNet(MSG_FALHA+diag(res.rs,res.pr,res.ms));return;}
 msgNet(MSG_FALHA);
};
window.entrarSala=async function(){
 guardarApelido();const c=(document.getElementById('codigo').value||'').replace(/\D/g,'');
 if(c.length!==4){msgNet('Digite o código de 4 números.');return;}
 const semHost=w=>({erro:w.vistos?'não achou quem criou':'sala vazia'});
 msgNet('Procurando a corrida...');
 const rs=await tentarRoom(c);let rd=rs;
 if(rs.sala){const w=await esperarAnfitriao(rs.sala,6000);if(w.ok){await entrar(c,false,rs.sala);return;}rd=semHost(w);try{rs.sala.leave();}catch(e){}}
 msgNet('Procurando a corrida... (servidor)');
 const ms=await comTempo(tentarMqtt(c),16000,s=>{try{s.leave();}catch(e){}});let md=ms;
 if(ms.sala){const w=await esperarAnfitriao(ms.sala,8000);if(w.ok){await entrar(c,false,ms.sala);return;}md=semHost(w);try{ms.sala.leave();}catch(e){}}
 msgNet('Procurando a corrida... (conexão direta)');
 const pr=await tentarPeer(c,false);
 if(pr.sala){await entrar(c,false,pr.sala);return;}
 const base=pr.erro==='peer-unavailable'?MSG_SEM_CODIGO:pr.erro==='sem-conexao'?MSG_BLOQUEADO:MSG_FALHA;
 msgNet(base+diag(rd,pr,md));
};
// ================== QUEM ESTÁ ONLINE + CONVITES ==================
const LOBBY={sala:null,eu:null,vistos:{},convVisto:{},conectando:false};
const NO_CLAUDE=/claudeusercontent\.com$/.test(location.hostname)||(window.parent!==window&&!location.hostname.endsWith('github.io'));
async function entrarLobby(){
 if(LOBBY.sala||LOBBY.conectando||NO_CLAUDE)return;LOBBY.conectando=true;
 try{const sala=await salaMqtt('lobby');LOBBY.sala=sala;LOBBY.eu=(sala.peers().find(p=>p.sameTab)||{}).peer;
  presencaLobby();sala.onPeers(ch=>{verConvites(ch.peers);desenharLobby();});
  setInterval(presencaLobby,3000);setInterval(desenharLobby,3000);}catch(e){LOBBY.erro=true;LOBBY.conectando=false;desenharLobby();setTimeout(()=>{if(!LOBBY.sala){LOBBY.erro=false;entrarLobby();}},15000);return;}
 LOBBY.conectando=false;
}
function presencaLobby(extra){if(!LOBBY.sala)return;
 const ocupado=!!(corrida&&corrida.info&&corrida.info.tipo==='online');
 const aberta=!ocupado&&NET.sala&&NET.host&&oponentes().length===0?NET.codigo:null;
 LOBBY.sala.presence(Object.assign({nome:apelido(),carro:S.sel,ocupado,aberta},extra||{})).catch(()=>{});}
function jogadoresOnline(){if(!LOBBY.sala)return[];
 return LOBBY.sala.peers().filter(p=>!p.sameTab&&p.presence&&typeof p.presence.nome==='string');}
function desenharLobby(){
 const el=document.getElementById('listaOnline');if(!el)return;
 if(NO_CLAUDE){el.innerHTML='<small>Para ver e convidar quem está online, abra o app novo: <b>celobuss-ctrl.github.io/arrancada-brasil</b></small>';return;}
 if(!LOBBY.sala){el.innerHTML=LOBBY.erro?'<small>❌ Sem conexão com o servidor.</small><br><button class="btn peq cinza" id="lbTenta">🔄 Tentar de novo</button>':'<small>📡 Conectando ao servidor...</small>';
  const bt=el.querySelector('#lbTenta');if(bt)bt.onclick=()=>{LOBBY.erro=false;LOBBY.conectando=false;desenharLobby();entrarLobby();};return;}
 const js=jogadoresOnline();
 if(!js.length){el.innerHTML='<small>Ninguém online agora. Quando alguém abrir o jogo, aparece aqui.</small><div style="margin-top:8px;opacity:.6;font-size:12px"></div>';el.lastChild.textContent='📡 Conectado ('+(LOBBY.sala.conectados?LOBBY.sala.conectados():1)+' servidor) · Você aparece como: '+apelido()+' ✅';return;}
 el.innerHTML='';
 const peso=p=>convitePara(p)?2:(p.presence.aberta?1:0);js.sort((x,y)=>peso(y)-peso(x));
 js.forEach(p=>{const c=CARROS.find(c=>c.id===p.presence.carro);const d=document.createElement('div');const cv=convitePara(p);
  d.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0';
  const t=document.createElement('span');t.style.textAlign='left';t.innerHTML='🟢 <b></b> <small></small>';
  t.querySelector('b').textContent=String(p.presence.nome).slice(0,14);t.querySelector('small').textContent=(c?c.nome:'')+(p.presence.ocupado?' · correndo':'');
  const b=document.createElement('button');b.className='btn peq amarelo';b.textContent='Convidar';b.disabled=!!p.presence.ocupado;if(b.disabled)b.style.opacity=.5;
  b.onclick=()=>convidar(p.peer,b);
  const ab=p.presence.aberta;
  if(!cv&&typeof ab==='string'&&/^\d{4}$/.test(ab)&&!(NET.sala&&NET.codigo===ab)){t.querySelector('small').textContent='🏁 Desafio aberto!';b.textContent='🏁 Entrar';b.className='btn peq';b.disabled=false;b.style.opacity=1;b.onclick=()=>aceitarConvite({codigo:ab});d.style.background='#1f3a4d';d.style.borderRadius='10px';d.style.padding='4px 6px';}
  if(cv){t.querySelector('small').textContent='📨 te convidou!';b.textContent='✅ Aceitar';b.className='btn peq';b.disabled=false;b.style.opacity=1;b.onclick=()=>aceitarConvite(cv);d.style.background='#2e4d2e';d.style.borderRadius='10px';d.style.padding='4px 6px';}
  d.appendChild(t);d.appendChild(b);el.appendChild(d);});
 const st=document.createElement('div');st.style.cssText='margin-top:8px;opacity:.6;font-size:12px';st.textContent='📡 Conectado ('+(LOBBY.sala.conectados?LOBBY.sala.conectados():1)+' servidor'+((LOBBY.sala.conectados&&LOBBY.sala.conectados()>1)?'es':'')+') · Você aparece como: '+apelido()+' ✅';el.appendChild(st);
}
async function convidar(id,btn){
 btn.disabled=true;btn.textContent='Abrindo...';
 if(!NET.sala||!NET.host){msgNet('Abrindo a corrida para o convite...');await window.criarSala();}
 if(!NET.sala){btn.disabled=false;btn.textContent='Convidar';return;}
 presencaLobby({convite:{para:id,codigo:NET.codigo,t:Date.now(),de:apelido()}});
 msgNet('📨 Convite enviado! Esperando a pessoa aceitar...');
 setTimeout(desenharLobby,500);
}
function convitePara(p){const c=p&&p.presence&&p.presence.convite;
 return c&&c.para===LOBBY.eu&&typeof c.codigo==='string'&&/^\d{4}$/.test(c.codigo)?c:null;}
function aceitarConvite(c){fechar();
 const ir=()=>{abrirModo('online');setTimeout(()=>{const i=document.getElementById('codigo');if(i){i.value=c.codigo;window.entrarSala();}},150);};
 if(NET.sala){try{sairSala();}catch(e){}setTimeout(ir,300);}else ir();}
function verConvites(ps){
 for(const p of ps||[]){const c=convitePara(p);if(!c)continue;
  const chave=p.peer+'|'+c.codigo+'|'+c.t;if(LOBBY.convVisto[chave])continue;LOBBY.convVisto[chave]=1;
  if(NET.sala&&NET.codigo===c.codigo)continue;
  if(typeof corrida!=='undefined'&&corrida&&!corrida.acabou){LOBBY.convPend={c,de:String(c.de||p.presence.nome||'Alguém').slice(0,14)};continue;} // correndo: mostra só depois da corrida
  try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}
  try{if(AC||window.AudioContext){const ac=AC||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.25);}}catch(e){}
  const m=modal('<h3>🏁 Convite para correr!</h3><p class="dica" style="margin:0 auto 12px"><b id="mxDe"></b> te chamou para uma corrida online.</p><button class="btn" id="mxAceitar">✅ ACEITAR</button>');
  m.querySelector('#mxDe').textContent=String(c.de||p.presence.nome||'Alguém').slice(0,14);
  m.querySelector('#mxAceitar').onclick=()=>aceitarConvite(c);}
}

// convite que chegou durante a corrida aparece só depois que ela termina
setInterval(()=>{try{const P=LOBBY.convPend;if(!P)return;if(typeof corrida!=='undefined'&&corrida&&!corrida.acabou)return;
 const res=document.getElementById('resultado'),cx=document.getElementById('resCaixa');
 if(res&&res.style.display==='flex'&&cx){if(cx.querySelector('.convPos'))return;LOBBY.convPend=null;
  const d=document.createElement('div');d.className='convPos';d.style.cssText='background:rgba(76,175,80,.2);border:2px solid #4caf50;border-radius:10px;padding:8px;margin:8px 0';
  d.innerHTML='🏁 <b></b> te chamou para uma corrida online!<br><button class="btn peq" style="margin-top:6px">✅ ACEITAR</button>';d.querySelector('b').textContent=P.de;
  d.querySelector('button').onclick=()=>{try{pararSom();document.getElementById('resultado').style.display='none';corrida=null;}catch(e){}aceitarConvite(P.c);};
  const bt=cx.querySelector('.botoes');cx.insertBefore(d,bt||null);try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}return;}
 LOBBY.convPend=null;try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}
 const m=modal('<h3>🏁 Convite para correr!</h3><p class="dica" style="margin:0 auto 12px"><b id="mxDe"></b> te chamou para uma corrida online.</p><button class="btn" id="mxAceitar">✅ ACEITAR</button>');
 m.querySelector('#mxDe').textContent=P.de;m.querySelector('#mxAceitar').onclick=()=>aceitarConvite(P.c);}catch(e){}},1000);
const _renderOnline=renderOnline;
window.renderOnline=function(box){_renderOnline(box);
 const d=document.createElement('div');d.className='carreira';d.innerHTML='<b>👥 Jogadores online</b><div id="listaOnline" style="margin-top:8px"></div>';
 const ref=box.querySelector('#netMsg');box.insertBefore(d,ref||null);desenharLobby();entrarLobby();
 if(NO_CLAUDE&&!NET.sala){const av=document.createElement('div');av.className='carreira';av.style.cssText='border:3px solid #ffd23f;background:#3a3420';
  av.innerHTML='<b style="font-size:18px">⚠️ O online funciona no app novo</b><br><small>Aqui pelo Claude não dá para correr com outra pessoa. Abra no <b>Chrome</b>:</small><br><b style="color:#ffd23f">celobuss-ctrl.github.io/arrancada-brasil</b><br><br><button class="btn amarelo peq">📋 Copiar o link do app novo</button><div class="ok" style="margin-top:6px"></div><textarea readonly style="position:absolute;left:-9999px"></textarea>';
  const ta=av.querySelector('textarea'),ms=av.querySelector('.ok');ta.value=URL_APP_NOVO;
  av.querySelector('button').onclick=()=>copiar(URL_APP_NOVO,ta,ms,'Link copiado! Cole no Chrome.');box.insertBefore(av,box.firstChild);}};

// desafio: além do bot, correr contra quem está online
const _renderModo=renderModo;
window.renderModo=function(){_renderModo();try{if(modoAtual!=='bot')return;const box=document.getElementById('conteudoModo');
 const d=document.createElement('div');d.className='carreira';const n=jogadoresOnline().filter(p=>!p.presence.ocupado).length;
 d.innerHTML='<b style="font-size:18px">🌐 Desafiar jogador online</b><br><small></small><br><br><button class="btn" style="background:#6a1b9a;box-shadow:0 5px 0 #3d0f5a">👥 VER QUEM ESTÁ ONLINE</button>';
 d.querySelector('small').textContent=NO_CLAUDE?'Disponível no app novo (celobuss-ctrl.github.io/arrancada-brasil)':(n?n+' jogador(es) online agora':'Veja quem está online e mande um convite');
 d.querySelector('button').onclick=()=>abrirModo('online');box.insertBefore(d,box.children[1]||null);entrarLobby();}catch(e){}};
window.ArrancadaNet.lobby=LOBBY;
setTimeout(entrarLobby,1500);

obterRoom2();

// ================== PRÊMIOS MELHORES ==================
(function(){try{
 // campeonato: prêmios 3x maiores (só uma vez)
 if(typeof RIVAIS!=='undefined'&&!RIVAIS._x3){RIVAIS.forEach(r=>r.premio=Math.round(r.premio*3/50)*50);RIVAIS._x3=1;}
 const _mostrar=mostrarResultado;
 window.mostrarResultado=function(){
  if(!corrida)return _mostrar();
  const C=corrida,P=C.pilotos,info=C.info;let linhas=[],extra=0,ganhei=false;
  try{if(info.tipo!=='2p'&&!info._bonus){info._bonus=1;
   const ord=P.slice().sort((a,b)=>(a.queimou?1e9:a.fim??1e8)-(b.queimou?1e9:b.fim??1e8));
   const eu=info.tipo==='online'?P[1]:P.find(p=>!p.bot),ot=P.find(p=>p!==eu);ganhei=ord[0]===eu;
   if(ganhei){S.seq=(S.seq|0)+1;
    if(eu.reacao!=null&&eu.reacao>=0&&eu.reacao<.2){linhas.push(['⚡ Largada perfeita',800]);}
    else if(eu.reacao!=null&&eu.reacao>=0&&eu.reacao<.35)linhas.push(['🚦 Boa largada',300]);
    if(ot&&isFinite(eu.fim)&&isFinite(ot.fim)&&ot.fim-eu.fim<.1)linhas.push(['📸 Vitória no detalhe',600]);
    if(ot&&(ot.queimou||ot.fim===Infinity||(isFinite(eu.fim)&&ot.fim-eu.fim>2)))linhas.push(['💨 Vitória de lavada',400]);
    if(Math.round(eu.vmaxAtingida*3.6)>=250)linhas.push(['🚀 Passou de 250 km/h',700]);
    if(S.seq>=2)linhas.push(['🔥 '+S.seq+' vitórias seguidas',Math.round(info.premio*Math.min(.1*S.seq,.6)/10)*10]);
   }else{S.seq=0;linhas.push(['🤝 Ajuda do patrocinador',160]);}
   extra=linhas.reduce((a,l)=>a+l[1],0);}}catch(e){}
  const faseAntes=S.fase;
  _mostrar();
  try{if(!extra&&!(info.tipo==='camp'&&ganhei))return;
   S.grana+=extra;let html=linhas.map(l=>`<div>${l[0]}: <b>+ ${fmt(l[1])}</b></div>`).join('');
   if(info.tipo==='camp'&&ganhei&&S.fase!==faseAntes&&S.fase%RIVAIS.length===0){
    S.titulos=(S.titulos|0)+1;const b=25000+10000*Math.min(S.titulos-1,5);S.grana+=b;
    html+=`<div style="margin-top:6px;font-size:16px">👑 Bônus de CAMPEÃO (${S.titulos}º título): <b>+ ${fmt(b)}</b></div><div><small>Próximo campeonato: prêmios ${25*Math.min(S.titulos,8)}% maiores!</small></div>`;}
   salvar();const cx=document.getElementById('resCaixa'),bt=cx&&cx.querySelector('.botoes');
   if(cx&&html){const d=document.createElement('div');d.className='bonusPremio';d.style.cssText='background:rgba(255,215,0,.15);border-radius:10px;padding:8px;margin:8px 0;font-size:14px';d.innerHTML=html;cx.insertBefore(d,bt||null);}
  }catch(e){console.log('premios',e);}};
 // mostra o prêmio já com o bônus de campeão na tela do campeonato
 const _renderModoP=typeof renderModo==='function'?renderModo:null;
 if(_renderModoP)window.renderModo=function(){_renderModoP.apply(this,arguments);try{document.querySelectorAll('.carreira small').forEach(s=>{if(/prêmio R\$/.test(s.textContent))s.textContent=s.textContent.replace(/prêmio R\$ [\d.]+ por vitória/,'prêmio '+fmt([500,1000,2000,4000][dificuldade]||500)+' + bônus por vitória');});
  const v=S.titulos|0;if(!v)return;
  document.querySelectorAll('.carreira small').forEach(s=>{if(/Prêmio:/.test(s.textContent)&&!s.dataset.b){s.dataset.b=1;const rv=RIVAIS[S.fase%RIVAIS.length];s.textContent='Prêmio: '+fmt(Math.round(rv.premio*(1+.25*Math.min(v,8))))+' (👑 '+v+'x campeão)';}});}catch(e){}};
}catch(e){console.log('premios',e);}})();


// ================== TROCA DE MOTOR + SONS FIÉIS + DISTÂNCIA ==================
(function(){try{
 // ---- perfil de som de cada motor ----
 const TIPO={seal:'ele',dolphin:'ele',audiq8:'ele',geely:'ele',
  maverick:'v8x',camaro:'v8x',charger:'v8x',mustang:'v8x',challenger:'v8x',gto:'v8x',c63:'v8x',jaguar:'v8x',ferrari:'v8f'};
 const tipoDe=id=>{if(TIPO[id])return TIPO[id];if(/^drag/.test(id))return 'v8x';const M=MOTOR[id]||{};if(M.cil===3)return 'c3';if(M.cil===5)return 'c5';if(M.boxer)return 'box';if(M.cil===6)return 'c6';return 'c4';};
 window.tipoMotor=tipoDe;
 const NOME_T={ele:'Elétrico',v8x:'V8',v8f:'V8 esportivo',c3:'3 cilindros',c5:'5 cilindros',box:'Boxer',c6:'6 cilindros',c4:'4 cilindros'};
 const descMotor=id=>{const c=CARROS.find(x=>x.id===id),M=MOTOR[id]||{},t=tipoDe(id);
  return (t==='box'?'Boxer '+(M.cil||4)+' cil.':NOME_T[t])+(M.turbo&&t!=='ele'?' turbo':'')+' · '+c.cv+' cv';};
 // ---- troca de motor: o carro passa a usar potência, giro e som do doador ----
 const doador=(c,u)=>{const id=u&&u.motorDe;if(!id||id===c.id)return null;return CARROS.find(x=>x.id===id)||null;};
 const comMotor=(c,u)=>{const d=doador(c,u);if(!d||c.motorDe)return c;
  const kg=Math.max(c.kg*.75,c.kg+(d.kg-c.kg)*.18);
  return Object.assign({},c,{cv:d.cv,red:d.red||c.red,kg,vmax:c.vmax*Math.cbrt(d.cv/c.cv),motorDe:d.id});};
 window.comMotor=comMotor;
 const idSom=p=>p.c.motorDe||p.c.id;
 // ---- som ----
 const _iniSom=iniciarSom;
 window.iniciarSom=function(P){
  const guard={};try{P.forEach(p=>{if(p.c.motorDe&&MOTOR[p.c.motorDe]){guard[p.c.id]=MOTOR[p.c.id];MOTOR[p.c.id]=MOTOR[p.c.motorDe];}});}catch(e){}
  _iniSom(P);
  for(const k in guard){if(guard[k]===undefined)delete MOTOR[k];else MOTOR[k]=guard[k];}
  try{if(!AC||!motores.length)return;
   motores.forEach(m=>{const t=tipoDe(idSom(m.p));m.tipo=t;
    if(t==='ele'){ // motor elétrico: sem explosões, só o zumbido do motor e do inversor
     try{m.corpo.disconnect();}catch(e){}try{m.ng.disconnect();}catch(e){}if(m.tG)try{m.tG.disconnect();}catch(e){}
     const mk=(tipo,g)=>{const o=AC.createOscillator();o.type=tipo;const gg=AC.createGain();gg.gain.value=g;o.connect(gg);gg.connect(m.saida);o.start();m.stop.push(o);return{o,g:gg};};
     m.e1=mk('sine',.55);m.e2=mk('sine',.18);m.e3=mk('triangle',.35);
     const s=mk('sawtooth',0);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.Q.value=9;s.g.disconnect();s.g.connect(bp);bp.connect(m.saida);m.e4=s;m.e4bp=bp;
     m.turbo=false;m.esp=false;
    }else if(t==='v8x'||t==='c5'||t==='c3'||t==='v8f'){ // ronco característico: V8 americano "borbulha", 5 cil. "uiva", 3 cil. "bate"
     const o=AC.createOscillator();o.type=t==='v8f'?'square':'sawtooth';const g=AC.createGain();g.gain.value={v8x:.55,c5:.3,c3:.32,v8f:.22}[t];
     o.connect(g);g.connect(m.lp);o.start();m.stop.push(o);m.x1=o;m.x1g=g;
     if(t==='v8x'){const l=AC.createOscillator(),lg=AC.createGain();l.type='sine';lg.gain.value=.28;l.connect(lg);lg.connect(m.corpo.gain);l.start();m.stop.push(l);m.x2=l;}
    }});
  }catch(e){console.log('som',e);}};
 const _atuSom=atualizarSom;
 window.atualizarSom=function(C){_atuSom(C);try{if(!AC)return;const t=AC.currentTime;
  for(const m of motores){const p=m.p,M=m.M;if(!m.tipo)continue;
   if(m.tipo==='ele'){const v=Math.max(0,p.v),cor=p.largou&&p.fim===null&&!p.queimou;const thr=cor?1:(!p.largou?Math.min(1,p.rpm):.15);
    const f=90+v*26;m.e1.o.frequency.setTargetAtTime(f,t,.03);m.e2.o.frequency.setTargetAtTime(f*2.97,t,.03);m.e3.o.frequency.setTargetAtTime(45+v*4.5,t,.05);
    m.e1.g.gain.setTargetAtTime(.25+.45*thr,t,.05);m.e2.g.gain.setTargetAtTime(.05+.15*thr*Math.min(1,v/25),t,.05);
    m.e4.o.frequency.setTargetAtTime(1800+v*30,t,.05);m.e4bp.frequency.setTargetAtTime(5200-Math.min(v,60)*25,t,.05);m.e4.g.gain.setTargetAtTime(thr*.05*Math.max(0,1-v/40),t,.05);
    m.saida.gain.setTargetAtTime(p.queimou?0:m.vol*(.35+.5*thr)*(p.fim!==null?.5:1),t,.04);continue;}
   if(m.x1){const rpmAbs=Math.max(M.idle,p.rpm*p.c.red),f=rpmAbs/60*M.cil/2*M.grave;
    const k={v8x:.25,c5:.4,c3:.667,v8f:2}[m.tipo];m.x1.frequency.setTargetAtTime(f*k,t,.02);if(m.x2)m.x2.frequency.setTargetAtTime(f*.125,t,.03);}
  }}catch(e){}};
 const _troca=somTroca;window.somTroca=function(p){try{const m=motores.find(m=>m.p===p);if(m&&m.tipo==='ele')return;}catch(e){}return _troca(p);};

 // ---- carro elétrico: sem marcha e sem nitro, força cheia desde o zero ----
 const eEle=(c,u)=>tipoDe((u&&u.motorDe&&u.motorDe!==c.id)?u.motorDe:c.id)==='ele';
 window.ehEletrico=eEle;
 // ---- tela de troca de motor ----
 const precoMotor=d=>Math.max(1500,Math.round(d.cv*55/100)*100);
 window.abrirTrocaMotor=function(){const c=carro(S.sel),u=dadosCarro(S.sel),atual=u.motorDe&&u.motorDe!==c.id?u.motorDe:c.id;
  u.motoresComprados=u.motoresComprados||{};
  const lista=CARROS.slice().sort((a,b)=>a.cv-b.cv).map(d=>{const orig=d.id===c.id,inst=d.id===atual,comprado=orig||u.motoresComprados[d.id],pr=precoMotor(d);
   return `<div style="display:flex;align-items:center;gap:8px;padding:7px 4px;border-bottom:1px solid rgba(255,255,255,.08);${inst?'background:rgba(76,175,80,.18);border-radius:8px':''}">
    <div style="flex:1;text-align:left"><b>${orig?'Original — ':''}Motor do ${esc(d.nome.replace(' ⭐ 3D real',''))}</b><br><small style="opacity:.75">${descMotor(d.id)}</small></div>
    <button class="btn peq ${inst?'cinza':(comprado||S.grana>=pr?'':'cinza')}" onclick="instalarMotor('${d.id}')">${inst?'✔ Instalado':(comprado?'Instalar':fmt(pr))}</button></div>`;}).join('');
  modal(`<h3 style="margin:0 0 4px">🔧 Troca de motor — ${esc(c.nome.replace(' ⭐ 3D real',''))}</h3><small>Coloque o motor de qualquer carro no seu. Muda a potência, o giro e o ronco.<br>As peças (turbo, motor, nitro...) continuam valendo.</small>
   <div style="max-height:55vh;overflow:auto;margin-top:8px">${lista}</div>`);};
 window.instalarMotor=function(id){const c=carro(S.sel),u=dadosCarro(S.sel);u.motoresComprados=u.motoresComprados||{};
  const d=CARROS.find(x=>x.id===id);if(!d)return;
  if(id!==c.id&&!u.motoresComprados[id]){const pr=precoMotor(d);if(S.grana<pr){alertaM('Sem grana! Precisa de '+fmt(pr));return;}S.grana-=pr;u.motoresComprados[id]=1;}
  u.motorDe=id===c.id?null:id;salvar();renderGaragem();abrirTrocaMotor();};
 const alertaM=t=>{const b=document.querySelector('#modalX h3');if(b){const o=b.textContent;b.textContent='💸 '+t;setTimeout(()=>{b.textContent=o;},1500);}};
 const _rgM=renderGaragem;
 window.renderGaragem=function(){_rgM.apply(this,arguments);try{const ups=document.getElementById('ups');if(!ups)return;
  const c=carro(S.sel),u=dadosCarro(S.sel),d=doador(c,u);let box=document.getElementById('trocaMotorBox');
  if(!box){box=document.createElement('div');box.id='trocaMotorBox';box.className='up';ups.parentNode.insertBefore(box,ups);}
  box.innerHTML=`<div class="ico">🔩</div><div class="info"><b>Motor: ${d?'do '+esc(d.nome.replace(' ⭐ 3D real','')):'original'}</b><br><small style="opacity:.7">${descMotor(d?d.id:c.id)}</small></div><button class="btn peq amarelo" onclick="abrirTrocaMotor()">Trocar</button>`;}catch(e){console.log('motor',e);}};

 // ---- distância da corrida: 200 m, 402 m ou 1 milha ----
 const DISTS=[[201,'200 m'],[402,'402 m'],[1609,'1 milha']];
 const _mont=montar3D;
 window.montar3D=function(P){try{if(G3D.ok&&(G3D.distCena||402)!==DIST){G3D.carros=null;G3D.cena=criarCena(G3D.r);G3D.distCena=DIST;G3D.camInit=false;try{G3D.r.shadowMap.needsUpdate=true;}catch(e){}}}catch(e){console.log('dist',e);}return _mont.apply(this,arguments);};
 window.escolherDist=function(d){S.dist=d;salvar();renderModo();};
 const _rmD=renderModo;
 window.renderModo=function(){_rmD.apply(this,arguments);try{if(modoAtual==='online')return;const box=document.getElementById('conteudoModo');if(!box||box.querySelector('.distSel'))return;
  const el=document.createElement('div');el.className='distSel carreira';el.style.marginBottom='10px';
  el.innerHTML='<b>📏 Distância da corrida</b><div class="dif" style="margin-top:8px">'+DISTS.map(([d,n])=>`<button class="btn peq ${(S.dist||402)===d?'sel':'cinza'}" onclick="escolherDist(${d})">${n}</button>`).join(' ')+'</div>';
  box.insertBefore(el,box.firstChild);}catch(e){}};
}catch(e){console.log('motor/dist',e);}})();


// ================== ONLINE: carro do rival acompanhando de verdade ==================
// manda o tempo de corrida junto com a posição; quem recebe adianta o carro do rival pelo atraso da internet
// e usa sempre a mensagem mais nova, venha do caminho que vier (Claude, direta ou servidor).
(function(){try{
 let seq=0;
 window.enviarEstado=function(C){
  if(!NET.sala||C.info.tipo!=='online')return;const agora=performance.now();if(agora-NET.ultEnvio<45)return;NET.ultEnvio=agora;
  const me=C.pilotos[1];
  NET.sala.presence({r:{id:C.id,s:++seq,tt:+(C.t-C.tVerde).toFixed(3),x:+me.x.toFixed(2),v:+me.v.toFixed(2),g:me.g,rpm:+me.rpm.toFixed(3),l:me.largou,q:me.queimou,
   f:me.fim===null?null:(isFinite(me.fim)?+me.fim.toFixed(3):-1),n:!!(me.nitroOn&&me.nitroRest>0),re:me.reacao==null?null:+me.reacao.toFixed(3)}}).catch(()=>{});};
 window.aplicarRede=function(p,dt){
  const C=corrida;let r=null,best=-1;
  try{if(NET.sala)for(const q of NET.sala.peers()){if(q.isMe||q.sameTab)continue;const rr=q.presence&&q.presence.r;if(!rr||rr.id!==C.id)continue;
   const s=typeof rr.s==='number'?rr.s:(q.peer===p.peer?0:-1);if(s>best){best=s;r=rr;}}}catch(e){}
  if(r){
   if(r!==p.ultR){p.ultR=r;p.netAt=performance.now();}
   const tl=C.t-C.tVerde,desdeMsg=(performance.now()-p.netAt)/1000;
   const atraso=typeof r.tt==='number'?Math.max(desdeMsg,Math.min(1.2,tl-r.tt)):Math.min(.3,desdeMsg);
   const alvo=(+r.x||0)+(r.f==null&&r.l?(+r.v||0)*Math.min(1.2,Math.max(0,atraso)):0);
   const dif=alvo-p.x;if(Math.abs(dif)>25)p.x=alvo;else p.x+=dif*Math.min(1,dt*10);
   p.v=Math.max(0,+r.v||0);p.g=Math.max(0,Math.min(4,r.g|0));p.rpm=Math.max(0,Math.min(1.1,+r.rpm||0));
   if(r.l&&!p.largou){p.largou=true;p.reacao=typeof r.re==='number'?r.re:null;}
   if(r.q&&!p.queimou){p.queimou=true;p.fim=Infinity;p.msg='RIVAL QUEIMOU!';p.msgT=3;}
   if(typeof r.f==='number'&&p.fim===null)p.fim=r.f<0?Infinity:r.f;
   p.nitroOn=!!r.n;p.chama=r.n?.15:0;p.vmaxAtingida=Math.max(p.vmaxAtingida,p.v);
  }else if(!p.largou)p.rpm+=(.3+.15*Math.abs(Math.sin(C.t*2.5))-p.rpm)*Math.min(1,dt*5);
  p.giro+=p.v*dt/DES[p.c.id].r;
  if(p.msgT>0)p.msgT-=dt;};
}catch(e){console.log('rede',e);}})();


// ================== PARAQUEDAS, RODINHA E ESCADA NO UNO ==================
(function(){try{
 const ant=UPS.find(x=>x.id==='antiwheelie');if(ant){ant.nome='Rodinha (barra anti-empinada)';ant.ico='🛞';ant.desc='Rodinhas atrás do carro: segura a frente na largada e dá mais tração';}
 if(!UPS.some(x=>x.id==='paraquedas'))UPS.push({id:'paraquedas',nome:'Paraquedas',ico:'🪂',max:1,preco:900,desc:'Abre depois da chegada e para o carro rapidinho'});
 const temEscada=(c,u)=>c.id==='uno'&&!(u&&u.semEscada);
 const mat=(cor,o)=>new THREE.MeshStandardMaterial(Object.assign({color:cor,roughness:.5,metalness:.3},o||{}));
 const bx=(g,sx,sy,sz,m,x,y,z)=>{const k=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);k.position.set(x,y,z);k.castShadow=true;g.add(k);return k;};
 const cil=(g,r,l,m,x,y,z,rx,rz)=>{const k=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,8),m);k.position.set(x,y,z);if(rx)k.rotation.x=rx;if(rz)k.rotation.z=rz;k.castShadow=true;g.add(k);return k;};
 function acessorios(g,c,u){if(!g||!g.inner)return;const d=DES[c.id]||{L:4,r:.3};
  // carro elétrico não tem escapamento
  try{if(window.ehEletrico&&ehEletrico(c,u)){const tira=[];g.inner.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;if(o.isMesh&&o.geometry.type==='CylinderGeometry'&&p&&Math.abs(p.height-.32)<.001&&(Math.abs(p.radiusTop-.045)<.001||Math.abs(p.radiusTop-.065)<.001))tira.push(o);});tira.forEach(o=>g.inner.remove(o));if(g.chama)g.chama.scale.set(0,0,0);}}catch(e){}
  g.inner.updateMatrixWorld(true);const bb=new THREE.Box3(),W=(LARG[c.id]||1.75),iy=new THREE.Vector3().setFromMatrixPosition(g.inner.matrixWorld).y;
  const vis=o=>{for(let q=o;q&&q!==g.inner;q=q.parent)if(!q.visible)return false;return true;};
  g.inner.traverse(o=>{if(o.isMesh&&vis(o)){const b2=new THREE.Box3().setFromObject(o);if(b2.max.y-iy<3.2)bb.union(b2);}});
  let H=bb.isEmpty()?1.4:bb.max.y-iy;if(d.body&&d.body.length){const hb=Math.max(...d.body.map(p=>p[1]));if(!g.glb&&hb>.8&&hb<2.6)H=hb;}const L=d.L;const acc=new THREE.Group();acc.name='acessorios';g.inner.add(acc);
  const alu=mat(0xc9ced4,{metalness:.8,roughness:.3}),preto=mat(0x1a1a1a),aco=mat(0x2e3236,{metalness:.6,roughness:.45});
  // escada no teto do Uno (com o rack)
  if(temEscada(c,u)){let Ht=H;try{const rc=new THREE.Raycaster(new THREE.Vector3(0,6,0).applyMatrix4(g.inner.matrixWorld),new THREE.Vector3(0,-1,0));
    const ms=[];g.inner.traverse(o=>{if(o.isMesh&&o.parent!==acc)ms.push(o);});let best=null;
    for(const fx of [.45,.55,.6]){rc.ray.origin.set(0,6,0).applyMatrix4(new THREE.Matrix4().makeTranslation(L*fx,0,0)).applyMatrix4(g.inner.matrixWorld);const hit=rc.intersectObjects(ms,false)[0];if(hit){const yy=hit.point.y-iy;best=best==null?yy:Math.max(best,yy);}}
    if(best!=null&&best>.8&&best<2.4)Ht=best;}catch(e){}
   const y=Ht+.06,x0=L*.22,x1=L*.86,cmp=x1-x0+.5,xm=(x0+x1)/2;
   for(const xb of [L*.36,L*.66]){bx(acc,.05,.05,W*.82,preto,xb,Ht+.015,0);for(const s of [-1,1])bx(acc,.06,.07,.06,preto,xb,Ht-.02,s*W*.4);}
   for(const s of [-1,1])bx(acc,cmp,.045,.05,alu,xm,y+.03,s*.22);
   for(let x=xm-cmp/2+.15;x<xm+cmp/2-.05;x+=.3)cil(acc,.016,.44,alu,x,y+.03,0,Math.PI/2);
   for(const s of [-1,1])bx(acc,.03,.03,.03,mat(0xd32f2f),xm+cmp/2,y+.05,s*.22);}
  // rodinha: barra com duas rodinhas atrás
  if((u&&u.antiwheelie|0)>0){const y0=d.r*.9,xr=-1.15;
   for(const s of [-1,1]){const dx=xr+.08,dy=.09-y0,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
    const b=bx(acc,len,.045,.045,aco,dx/2,y0+dy/2,s*.28);b.rotation.z=ang;
    const rd=cil(acc,.085,.06,preto,xr,.085,s*.28,Math.PI/2);const ar=cil(acc,.045,.065,aco,xr,.085,s*.28,Math.PI/2);}
   bx(acc,.05,.05,.62,aco,xr+.12,.12,0);bx(acc,.4,.04,.04,aco,-.2,y0-.02,0);
   g.rodinha=acc;}
  // paraquedas: pacote atrás e o paraquedas aberto (aparece depois da chegada)
  if((u&&u.paraquedas|0)>0){const yp=Math.min(H*.62,1.0);bx(acc,.16,.14,.22,mat(0x7f1010,{roughness:.8}),-.05,Math.min(yp,.55),0);
   const pg=new THREE.Group();pg.position.set(-.15,yp,0);acc.add(pg);
   const cp=new THREE.Mesh(new THREE.SphereGeometry(1.3,16,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,side:THREE.DoubleSide,
     map:(()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=32;const x=cv.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#d32f2f';x.fillRect(i*32,0,32,32);}const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return t;})()}));
   cp.rotation.z=Math.PI/2;cp.position.x=-5.2;pg.add(cp);
   const linhas=new THREE.BufferGeometry(),pts=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2;pts.push(0,0,0,-5.2,Math.cos(a)*1.25,Math.sin(a)*1.25);}
   linhas.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));pg.add(new THREE.LineSegments(linhas,new THREE.LineBasicMaterial({color:0x333333})));
   pg.visible=false;g.para=pg;}
 }
 window.acessoriosCarro=acessorios;
 try{const _ag=atualizarGaragem3D;let kAnt='';window.atualizarGaragem3D=function(){try{const u=dadosCarro(S.sel),k=S.sel+'|'+(u.semEscada?1:0)+(u.antiwheelie|0)+(u.paraquedas|0);if(k!==kAnt){kAnt=k;GAR.chave='';}}catch(e){}return _ag.apply(this,arguments);};}catch(e){}
 const _a3=atualizar3D;window.atualizar3D=function(C,dt){_a3(C,dt);try{for(const p of C.pilotos){const g=p.g3d;if(!g||!g.para)continue;
   const tp=p.fim!==null&&!p.queimou?(p.tPara||((p.remoto)?(p.tParaR=(p.tParaR||0)+dt):0)):0;
   if(tp>.35){g.para.visible=true;const k=Math.min(1,(tp-.35)/.6);g.para.scale.set(.3+.7*k,.15+.85*k,.15+.85*k);g.para.rotation.x=Math.sin(C.t*3)*.05;}else g.para.visible=false;}}catch(e){}};
 // botão da escada na garagem do Uno
 const _rg=renderGaragem;window.renderGaragem=function(){_rg.apply(this,arguments);try{let b=document.getElementById('escadaBox');
  if(S.sel!=='uno'){if(b)b.remove();return;}const u=dadosCarro('uno'),ups=document.getElementById('ups');
  if(!b){b=document.createElement('div');b.id='escadaBox';b.className='up';ups.parentNode.insertBefore(b,ups);}
  b.innerHTML=`<div class="ico">🪜</div><div class="info"><b>Escada no teto</b><br><small style="opacity:.7">O clássico Uno com escada</small></div><button class="btn peq ${u.semEscada?'':'amarelo'}" onclick="(function(){const u=dadosCarro('uno');u.semEscada=!u.semEscada;salvar();renderGaragem();})()">${u.semEscada?'Colocar':'Tirar'}</button>`;}catch(e){}};
}catch(e){console.log('acessorios',e);}})();


// ================== DRAGSTER ==================
(function(){try{
 const cp=o=>JSON.parse(JSON.stringify(o));
 const base=DES.ferrari||DES[Object.keys(DES)[0]];
 const def={dragtf:{L:7.6,eixos:[.25,7.3],r:.6,larg:1.45,car:{nome:'🚀 Dragster Top Fuel',ano:2024,cv:11000,kg:1050,vmax:530,tipo:'dragster',cor:'#d50000',red:8400}},
            dragsc:{L:6.4,eixos:[.25,6.1],r:.48,larg:1.3,car:{nome:'🚀 Dragster Super Comp',ano:2022,cv:1200,kg:780,vmax:300,tipo:'dragster',cor:'#1565c0',red:7800}}};
 for(const id in def){const D=def[id];DES[id]=cp(base);Object.assign(DES[id],{L:D.L,eixos:D.eixos,r:D.r});LARG[id]=D.larg;if(FORMA[base===DES.ferrari?'ferrari':''])FORMA[id]=cp(FORMA.ferrari);
  MOTOR[id]={cil:8,idle:id==='dragtf'?1600:1000,grave:id==='dragtf'?.45:.55,turbo:id==='dragtf'?1:0,esportivo:1};
  window.DRAGS=window.DRAGS||[];if(!DRAGS.some(c=>c.id===id))DRAGS.push(Object.assign({id,drag:1},D.car));}
 // dragster não se mistura com os carros: se estava selecionado, volta para um carro normal
 if(S.sel&&DRAGS.some(c=>c.id===S.sel)){S.sel=CARROS[0].id;try{salvar();}catch(e){}}
 const ehDrag=c=>!!(c&&(c.drag||DRAGS.some(x=>x.id===c.id)));window.ehDragster=ehDrag;
 // modelo 3D do dragster
 function carroDragster(c,u,cor){const d=DES[c.id],L=d.L,tf=c.id==='dragtf',root=new THREE.Group(),inner=new THREE.Group();root.add(inner);
  const M=(col,o)=>new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.4,metalness:.3},o||{}));
  const tinta=new THREE.MeshPhysicalMaterial({color:corL(cor||c.cor),metalness:.5,roughness:.25,clearcoat:1,clearcoatRoughness:.05});
  const preto=M(0x111111,{roughness:.8}),cromo=M(0xdfe3e8,{metalness:.95,roughness:.15}),alu=M(0xaab0b8,{metalness:.8,roughness:.3}),borr=M(0x1b1b1b,{roughness:.95,metalness:0});
  const add=(geo,mat,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(o&&o.rx)m.rotation.x=o.rx;if(o&&o.ry)m.rotation.y=o.ry;if(o&&o.rz)m.rotation.z=o.rz;m.castShadow=true;(o&&o.pai||inner).add(m);return m;};
  const B=(w,h,dd)=>new THREE.BoxGeometry(w,h,dd),C=(r1,r2,h,n)=>new THREE.CylinderGeometry(r1,r2,h,n||16);
  const rT=d.r,rF=tf?.23:.21,xT=d.eixos[0]+.0,xF=d.eixos[1];
  // chassi (tubos) e bico fino
  for(const s of [-1,1]){const t=add(C(.025,.025,xF-xT+.2,6),alu,(xF+xT)/2,.32,s*.14,{rz:Math.PI/2});}
  const nariz=new THREE.CylinderGeometry(.06,.24,xF-1.4,10);nariz.rotateZ(Math.PI/2);nariz.scale(1,.75,1);add(nariz,tinta,(xF+1.4)/2+.25,.42,0,{});
  add(new THREE.ConeGeometry(.06,.5,10).rotateZ(-Math.PI/2),tinta,xF+.55,.42,0);
  // cockpit e santantônio
  add(B(1.1,.32,.62),tinta,1.25,.5,0);add(B(.5,.08,.5),preto,1.3,.67,0);
  for(const s of [-1,1])add(C(.025,.025,.75,6),cromo,1.0,.95,s*.22,{rz:.35});add(C(.025,.025,.45,6),cromo,.88,1.28,0,{rx:Math.PI/2});
  add(new THREE.SphereGeometry(.16,12,10),M(0xffffff,{roughness:.5}),1.12,1.0,0);add(B(.06,.1,.26),preto,1.25,1.0,0);
  // motor V8 com blower (compressor) em cima e escapes (zoomies)
  add(B(.7,.42,.5),M(0x2b2b2b,{metalness:.7}),2.05,.62,0);
  if(tf){add(B(.55,.22,.3),cromo,2.05,.95,0);add(B(.3,.32,.32),alu,2.05,1.2,0);add(B(.06,.2,.34),preto,2.25,1.35,0);}
  else{add(C(.12,.14,.25,12),alu,2.05,.95,0);}
  const chama=new THREE.Group();chama.visible=false;inner.add(chama);
  for(const s of [-1,1])for(let i=0;i<4;i++){const x=1.8+i*.16;add(C(.04,.045,.32,8),cromo,x,.86,s*.36,{rz:-.75,rx:s*-.35});
   const f=new THREE.Mesh(new THREE.ConeGeometry(.07,.8,8),new THREE.MeshBasicMaterial({color:i%2?0xff9800:0x64b5f6,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));
   f.position.set(x-.28,1.2,s*.5);f.rotation.z=.75;f.rotation.x=s*.35;chama.add(f);}
  // asa traseira grande e asa dianteira
  const yA=tf?2.35:1.6,xA=tf?-.55:-.35;add(B(.95,.06,1.55),tinta,xA,yA,0,{rz:.32});for(const s of [-1,1]){add(B(1.05,.55,.04),tinta,xA,yA-.05,s*.78);add(C(.03,.03,yA-.6,6),preto,xA+.35,(yA+.55)/2,s*.3);}
  add(B(.32,.04,1.05),tinta,xF+.15,.36,0,{rz:-.1});for(const s of [-1,1])add(B(.34,.16,.03),tinta,xF+.15,.38,s*.52);
  // número/adesivo lateral
  // rodas: slick traseiro largo e rodinhas dianteiras finas de bicicleta
  const rodas=[];const roda=(x,r,lg,z)=>{const g=new THREE.Group();g.position.set(x,r,z);inner.add(g);
   add(C(r,r,lg,28).rotateX(Math.PI/2),borr,0,0,0,{pai:g});add(C(r*.62,r*.62,lg+.01,24).rotateX(Math.PI/2),cromo,0,0,0,{pai:g});
   for(let i=0;i<(r>.4?8:12);i++){const a=i/(r>.4?8:12)*Math.PI*2;const sp=add(B(r*.06,r*1.15,.02),alu,0,0,(z>0?1:-1)*(lg/2+.012),{pai:g});sp.rotation.z=a;}
   rodas.push(g);};
  for(const s of [-1,1]){roda(xT,rT,tf?.46:.38,s*(LARG[c.id]/2-.22));roda(xF,rF,.08,s*.42);}
  for(const s of [-1,1])add(B(.06,.06,.84),alu,xF,rF,0);add(B(.08,.08,1.05),alu,xT,rT,0);
  root.traverse(o=>{if(o.isMesh&&o.parent!==chama)o.castShadow=true;});
  return{root,inner,rodas,chama,d,W:LARG[c.id],reb:0,glb:true};}
 window.carroDragster=carroDragster;
}catch(e){console.log('dragster',e);}})();


// ================== MODELOS 3D REAIS (lote 2) ==================
(function(){try{
 const m=(id,arq,o)=>{MODELOS[id]=Object.assign({arquivo:'modelos/'+arq+'.glb'},o);};
 const fusca={autor:'soujagah',fonte:'https://sketchfab.com/3d-models/beetlefusca-version-1-cb6e82e73386448fb3b4e2dd25255a5e',licenca:'CC BY 4.0',frente:'-z',pintura:/^$/,rodas:/x/,nos:/^Wheel_/};
 const uno={autor:'B.M.A',fonte:'https://sketchfab.com/3d-models/fiat-uno-2001-cf685e42e7b54f348f6d5c145f1175dc',licenca:'CC BY 4.0',frente:'+z',pintura:/^$/,rodas:/^Wheel$/,dividir:true};
 const gol={autor:'Ezo',fonte:'https://sketchfab.com/3d-models/1999-volkswagen-gol-2000-gti-g2-be772162e96746d0a4470e52dc7fbb1d',licenca:'CC BY-NC 4.0',frente:'-z',pintura:/^Paint$/,rodas:/^(material|Starlet_tire|Lettering)$/,ancora:/^Starlet_tire$/,dividir:true};
 m('fusca','fusca',fusca);m('uno','uno',uno);m('unoturbo','uno',uno);m('gol','gol',gol);m('golturbo','gol',gol);
 m('fiat147','f147',{autor:'lael.eugenio',fonte:'https://sketchfab.com/3d-models/fiat-147-6c643d284d144dcb8db46ab11285ec0b',licenca:'CC BY 4.0',frente:'-z',pintura:/^Body$/,rodas:/^(tyres|Silver)$/,ancora:/^tyres$/,dividir:true});
 m('ferrari','ferrari',{autor:'Black Snow',fonte:'https://sketchfab.com/3d-models/ferrari-f40-52a66c41cfcd4f999fb1b1c49bf24d70',licenca:'CC BY 4.0',frente:'+z',pintura:/^material$/,rodas:/^(F40_Rrims|Scene_-_Root\.002)$/,ancora:/^Scene_-_Root\.002$/,dividir:true});
 m('p911','p911',{autor:'Karol Miklas',fonte:'https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf',licenca:'CC BY-SA 4.0',frente:'+z',pintura:/^paint$/,rodas:/^(rubber|silver)$/,ancora:/^rubber$/,dividir:true});
}catch(e){console.log('lote2',e);}})();

(function(){try{MODELOS.kombi={arquivo:'modelos/kombi.glb',autor:'winterborn',fonte:'https://sketchfab.com/3d-models/volkswagen-kombi-micro-bus-d34fd744db1c4f84ad40c854ddbff9e9',licenca:'CC BY 4.0',frente:'+z',pintura:/^Car_Paint_MAT$/,rodas:/^$/,chao:/^Bottom/};}catch(e){}})();
// ================== RENAULT MÉGANE ==================
(function(){try{
 const cp=o=>JSON.parse(JSON.stringify(o));
 const add=(id,base,dim,larg,mot,car)=>{DES[id]=cp(DES[base]);Object.assign(DES[id],dim);LARG[id]=larg;if(FORMA[base])FORMA[id]=cp(FORMA[base]);MOTOR[id]=mot;
  if(LAT[base])LAT[id]=cp(LAT[base]);if(FACE[base])FACE[id]=cp(FACE[base]);if(!CARROS.some(c=>c.id===id))CARROS.push(Object.assign({id},car));};
 add('megane','p408',{L:4.50,eixos:[.86,3.55],r:.31,cint:1.02},1.78,{cil:4,idle:800,grave:1.05},
  {nome:'Renault Mégane 2.0 16V',ano:2010,cv:138,kg:1300,vmax:200,tipo:'sedan',cor:'#9e9e9e',red:6300});
 add('meganers','golf',{L:4.36,eixos:[.84,3.51],r:.34,cint:1.0},1.87,{cil:4,idle:850,grave:.85,turbo:1,esportivo:1},
  {nome:'Renault Mégane R.S. 300',ano:2019,cv:300,kg:1430,vmax:260,tipo:'hatch',cor:'#f9a825',red:6800});
}catch(e){console.log('megane',e);}})();

// ================== NÚCLEO DE REGRAS DOS CARROS ==================
// Junta num lugar só as regras que mudam ficha, piloto, física, largada e modelo 3D:
// troca de motor, carro elétrico, dragster, paraquedas, prêmios e distância da corrida.
(function(){try{
 const ele=window.ehEletrico,drag=window.ehDragster,comMotor=window.comMotor;
 // oficina: mais peças
 [{id:'velas',nome:'Velas e cabos de ignição',ico:'⚡',max:2,preco:250,desc:'Faísca mais forte: +2% de potência por nível'},
  {id:'bielas',nome:'Bielas forjadas',ico:'🔩',max:2,preco:700,desc:'Aguenta mais giro: +3% de potência por nível'},
  {id:'virabrequim',nome:'Virabrequim aliviado',ico:'⚙️',max:2,preco:650,desc:'Sobe de giro mais rápido: +2% e troca mais rápida'},
  {id:'arrefecimento',nome:'Radiador e arrefecimento',ico:'❄️',max:2,preco:350,desc:'Motor frio rende mais: +2% por nível'},
  {id:'wastegate',nome:'Válvula wastegate',ico:'💨',max:2,preco:550,desc:'Controla a pressão do turbo: +4% por nível (só com turbo)'},
  {id:'launch',nome:'Controle de largada',ico:'🚦',max:1,preco:900,desc:'Segura o giro certo na largada: mais tração'},
  {id:'slick',nome:'Pneus slick',ico:'🏁',max:2,preco:800,desc:'Pneu liso de pista: muito mais tração'},
  {id:'sequencial',nome:'Câmbio sequencial',ico:'🕹️',max:1,preco:1500,desc:'Troca de marcha quase instantânea'},
  {id:'fibra',nome:'Capô e portas de fibra',ico:'🪶',max:2,preco:600,desc:'Tira peso: -2% por nível'},
  {id:'policarbonato',nome:'Vidros de policarbonato',ico:'🪟',max:1,preco:400,desc:'Vidro leve: -1,5% de peso'},
  {id:'banco',nome:'Bancos concha',ico:'💺',max:1,preco:350,desc:'Banco de corrida leve: -1% de peso'},
  {id:'gaiola',nome:'Gaiola de proteção',ico:'🛡️',max:1,preco:700,desc:'Chassi mais firme: um pouco mais de tração'}]
  .forEach(p=>{if(!UPS.some(u=>u.id===p.id))UPS.push(p);});
 // ficha do carro
 const _stats=stats;
 window.stats=function(c,u){const st=_stats(comMotor(c,u),u);
  {const g=k=>(u&&u[k])|0;const f=(1+.02*g('velas'))*(1+.03*g('bielas'))*(1+.02*g('virabrequim'))*(1+.02*g('arrefecimento'))*(1+(g('turbo')>0?.04*g('wastegate'):0));
   st.pw*=f;st.vtop=Math.cbrt(st.pw*st.eff/st.k)*1.03;st.cvReal=st.pw/735.5;
   st.grip+=.06*g('launch')+.08*g('slick')+.02*g('gaiola');st.troca=Math.max(.06,st.troca-.02*g('virabrequim')-.08*g('sequencial'));
   const pm=(1-.02*g('fibra'))*(1-.015*g('policarbonato'))*(1-.01*g('banco'));st.m=(st.m-75)*pm+75;st.kg*=pm;}
  if(ele(c,u))st.nitro=0;
  if(drag(c)){st.grip=(c.id==='dragtf'?7.2:2.6)+.1*((u&&u.pneus)|0);st.nitro=0;}
  return st;};
 // piloto
 const _novo=novoPiloto;
 window.novoPiloto=function(c,u,nome,bot,hab){const p=_novo(c,u,nome,bot,hab);
  const c2=comMotor(c,u);if(c2!==c)p.c=c2;
  if(ele(c,u))p.ele=1;if(drag(c))p.unico=1;
  if(p.ele||p.unico){p.nitroRest=0;p.g=RAZOES.length-1;}
  return p;};
 // física: elétrico e dragster têm uma marcha só e força cheia desde o zero
 function passoUnico(p,dt,t){const st=p.st,vb=st.vtop*.5;p.g=RAZOES.length-1;p.troca=0;
  let P=st.pw*st.eff*Math.min(1,Math.max(p.v,2)/vb)*(p.v>st.vtop*.97?.2:1);if(p.bonus>0){P*=1.08;p.bonus-=dt;}
  const fT=st.grip*st.m*9.81*.6,fM=P/Math.max(p.v,2);let F;if(fM>fT){F=fT;if(fM>fT*1.3)p.patinou=.1;}else F=fM;
  F-=st.k*p.v*p.v+.012*st.m*9.81;p.v=Math.max(0,p.v+F/st.m*dt);p.x+=p.v*dt;
  p.rpm+=(Math.min(1,.15+p.v/st.vtop)-p.rpm)*Math.min(1,dt*10);
  p.giro+=p.v*dt/DES[p.c.id].r;if(p.patinou>0)p.patinou-=dt;p.vmaxAtingida=Math.max(p.vmaxAtingida,p.v);
  if(p.x>=DIST)p.fim=t-corrida.tVerde;}
 const _passo=passo;
 window.passo=function(p,dt,t){
  if((p.ele||p.unico)&&p.largou&&p.fim===null)passoUnico(p,dt,t);else _passo(p,dt,t);
  if(p.unico&&p.largou&&p.fim===null&&!p.queimou&&p.v<p.st.vtop*.85)p.chama=.12; // fogo nos escapes do dragster
  if(p.fim!==null&&p.v>0&&(p.unico||(p.u.paraquedas|0)>0)){p.tPara=(p.tPara||0)+dt;if(p.tPara>.35)p.v=Math.max(0,p.v-(2.5+p.v*.09)*dt);}};
 const _trocar=trocar;window.trocar=function(p){if(p&&(p.ele||p.unico))return;return _trocar.apply(this,arguments);};
 const _acao=acaoMarcha;window.acaoMarcha=function(p,bm){const r=_acao.apply(this,arguments);
  if((p.ele||p.unico)&&p.largou&&bm){bm.innerHTML=p.ele?'⚡':'🔥';bm.style.opacity=.6;}return r;};
 // largada: distância, prêmio e botão de nitro
 const _ini0=iniciar;
 window.iniciar=function(pil,info){
  if(info&&info.tipo!=='online'&&!NO_CLAUDE){const falta=[...new Set(pil.map(p=>p.c.id))].filter(id=>MODELOS[id]&&!GLB[id]&&!GLB_FALHOU[id]);
   if(falta.length){try{modal('<h3>🚗 Carregando os carros...</h3><p class="dica" style="margin:auto">Só demora na primeira vez de cada carro.</p>');}catch(e){}
    Promise.race([Promise.all(falta.map(id=>carregarGLB(id))),new Promise(r=>setTimeout(r,9000))]).then(()=>{try{fechar();}catch(e){}iniciarJa(pil,info);});return;}}
  return iniciarJa(pil,info);};
 const _ini=_ini0;
 const iniciarJa=function(pil,info){
  DIST=(info&&info.tipo==='online')?402:(S.dist||402);
  if(info){if(info.tipo==='rapida')info.premio=[500,1000,2000,4000][dificuldade]||500;
   if(info.tipo==='online')info.premio=1500;
   if(info.tipo==='drag')info.premio=[800,1600,3000,6000][dificuldade]||800;
   if(info.tipo==='camp')info.premio=Math.round(info.premio*(1+.25*Math.min(S.titulos|0,8)));}
  const r=_ini.apply(this,arguments);
  const semNitro=pil.filter(p=>!p.bot&&!p.remoto).map(p=>p.ele||p.unico);
  setTimeout(()=>document.querySelectorAll('.bNitro').forEach((b,i)=>{if(semNitro.length===1?semNitro[0]:semNitro[i])b.style.display='none';}),60);
  return r;};
 // modelo 3D: dragster próprio; todos ganham os acessórios (escada, rodinha, paraquedas)
 const _cc=criarCarro3D;
 window.criarCarro3D=function(c,u,cor){u=u||{};
  if(drag(c)){const g=carroDragster(c,u,cor);try{acessoriosCarro(g,c,Object.assign({},u,{antiwheelie:1,paraquedas:1,semEscada:1}));}catch(e){}return g;}
  const g=_cc(c,u,cor);try{acessoriosCarro(g,c,u);}catch(e){console.log('acess',String(e&&e.stack||e).slice(0,300));}return g;};
}catch(e){console.log('nucleo',e);}})();


// ================== MODO DRAGSTER (separado dos carros) ==================
(function(){try{
 S.selDrag=S.selDrag||'dragsc';
 const menu=document.querySelector("button[onclick=\"abrirModo('bot')\"]");
 if(menu&&!document.getElementById('btnDrag')){const b=document.createElement('button');b.id='btnDrag';b.className='btn';b.style.cssText='background:#e65100;box-shadow:0 5px 0 #8a3000';b.textContent='🚀 MODO DRAGSTER';b.onclick=()=>abrirModo('drag');menu.parentNode.insertBefore(b,menu.nextSibling);}
 window.escolherDragster=id=>{S.selDrag=id;salvar();renderModo();};
 window.correrDragster=function(){const meu=carro(S.selDrag),outros=DRAGS.filter(x=>x.id!==meu.id),op=Math.random()<.5?meu:outros[0]||meu;
  const um=Object.assign(upsBot(3),{cor:meu.cor}),ub=Object.assign(upsBot(3),{cor:op.id===meu.id?'#212121':op.cor});
  const nomes=['Bot Nitrometano','Bot Foguete','Bot 300 Milhas','Bot Paraquedas'];
  iniciar([novoPiloto(op,ub,nomes[Math.floor(Math.random()*nomes.length)],true,[.45,.72,.9,.985][dificuldade]),novoPiloto(meu,um,'Você',false)],{tipo:'drag',premio:0});};
 const _rev=revanche;window.revanche=function(){if(corrida&&corrida.info&&corrida.info.tipo==='drag'){pararSom();correrDragster();return;}return _rev.apply(this,arguments);};
 const _rm=renderModo;
 window.renderModo=function(){if(modoAtual!=='drag')return _rm.apply(this,arguments);
  document.getElementById('tituloModo').textContent='Modo Dragster';const box=document.getElementById('conteudoModo');
  const cards=DRAGS.map(c=>`<div class="cartao${S.selDrag===c.id?' sel':''}" style="flex:1;cursor:pointer;padding:10px;text-align:center" onclick="escolherDragster('${c.id}')"><b>${esc(c.nome.replace('🚀 ',''))}</b><br><small>${c.cv.toLocaleString('pt-BR')} cv · ${c.kg} kg · ${c.vmax} km/h</small></div>`).join('');
  const DIS=[[201,'200 m'],[402,'402 m'],[1609,'1 milha']];
  box.innerHTML=`<div class="carreira"><b style="font-size:18px">🚀 Escolha o seu dragster</b><div style="display:flex;gap:8px;margin-top:8px">${cards}</div>
   <small style="opacity:.75;display:block;margin-top:6px">Aqui só correm dragsters. Uma marcha, sem nitro, rodinha e paraquedas de fábrica.</small></div>
   <div class="carreira"><b>📏 Distância</b><div class="dif" style="margin-top:8px">${DIS.map(([d,n])=>`<button class="btn peq ${(S.dist||402)===d?'sel':'cinza'}" onclick="escolherDist(${d})">${n}</button>`).join(' ')}</div></div>
   <div class="carreira"><b>Dificuldade</b><div class="dif" style="margin-top:8px">${DIFS.map((n,i)=>`<button class="btn peq ${i===dificuldade?'sel':'cinza'}" onclick="dificuldade=${i};renderModo()">${n}</button>`).join(' ')}</div>
   <small style="opacity:.75">Prêmio: ${fmt([800,1600,3000,6000][dificuldade]||800)} + bônus por vitória</small></div>
   <button class="btn" style="background:#e65100;box-shadow:0 5px 0 #8a3000" onclick="correrDragster()">🏁 CORRER</button>`;};
}catch(e){console.log('modo dragster',e);}})();


// ================== MODELOS 3D REAIS (lote 3) ==================
(function(){try{
 const m=(id,arq,o)=>{MODELOS[id]=Object.assign({arquivo:'modelos/'+arq+'.glb',dividir:true},o);};
 const sf='https://sketchfab.com/3d-models/';
 m('escort','escort',{autor:'Ezo',fonte:sf+'1986-ford-escort-xr3-69eb711566834234b5dfbde3c6d4ee0a',licenca:'CC BY 4.0',frente:'+z',pintura:/^$/,rodas:/^(XR3_wheel|XR3_tire)$/,ancora:/^XR3_tire$/});
 m('unoturbo','unoturbo',{autor:'boitaloran',fonte:sf+'fiat-uno-turbo-ie-mk2-56df35ff788e4c2a8ca59fcec5fe7158',licenca:'CC BY 4.0',frente:'-x',pintura:/^Carrosserie$/,rodas:/^(pNEU|Argent)$/,ancora:/^pNEU$/});
 m('up','up',{autor:'esprit3d.website',fonte:sf+'volkswagen-up-65d0be2f60fe49e6bb7a016efc8e5cb3',licenca:'CC BY 4.0',frente:'+z',pintura:/^BodyPaint$/,rodas:/^(wheel|white)$/});
 m('onix','onix',{autor:'uzb_rx7',fonte:sf+'chevrolet-onix-bfd798c2695847b28ab681d42abc7056',licenca:'CC BY 4.0',frente:'-z',pintura:/^primary$/,rodas:/^wheel\.\d$/});
 m('fiesta','fiesta',{autor:'Ddiaz Design',fonte:sf+'2013-ford-fiesta-st-1baa5c512e3c4ac3af4131fce9557ebe',licenca:'CC BY-NC-SA 4.0',frente:'+z',pintura:/^fiestaphong3SG1$/,rodas:/^fiestaphong1[3-6]SG1$/,ancora:/^fiestaphong13SG1$/});
 m('supra','supra',{autor:'Martin Trafas',fonte:sf+'toyota-supra-mk-iv-1994-eb9bb1eb41db431cb078088ae1ce45f8',licenca:'CC BY 4.0',frente:'+z',pintura:/^TOYOTA_SUPRA_CAR_PAINT$/,rodas:/^TOYOTA_SUPRA_(RIM|TIRE|BRAKES)$/,ancora:/^TOYOTA_SUPRA_TIRE$/});
 m('seal','seal',{autor:'Ddiaz Design',fonte:sf+'2024-byd-seal-2e82d2aaaa3d47debf39b1160d3fe376',licenca:'CC BY-NC-SA 4.0',frente:'+z',pintura:/^Car_Paint$/,rodas:/^(tire|B_Rim|rim_Badges|rim_map)$/,ancora:/^tire$/});
 m('gtr','gtr34',{autor:'Pooya_dh',fonte:sf+'nissan-gtr-r34-skyline-gt-r-skyline-5eed440cfd094c5a8fdc9929eb43ab02',licenca:'CC BY 4.0',frente:'+z',pintura:/^Car_Paint_With_Flakes$/,rodas:/^(Tire|Material\.004|Air_Duct_Rubber)$/,ancora:/^Tire$/});
 m('camaro','camaro',{autor:'Ddiaz Design',fonte:sf+'2012-chevrolet-camaro-zl1-cf2c1a032fa14828b94176ad526821f3',licenca:'CC BY 4.0',frente:'+z',pintura:/^CMM_Paint_Metal_HighSG1$/,rodas:/^CMM_(Tire|Rim|BrakeDisc)_HighSG1$/,ancora:/^CMM_Tire_HighSG1$/});
 m('sti','sti',{autor:'Ddiaz Design',fonte:sf+'2018-subaru-wrx-sti-96a423cba0ff4a7f82aee9d885abb9af',licenca:'CC BY-NC-SA 4.0',frente:'+z',pintura:/PaintTNR_Material1$/,rodas:/^TNRRims_89A18Na(TNR_Rim89A|TireBlur|BrakeDisc_ForgedDrilled)_Material$/,ancora:/TireBlur_Material$/});
 m('typer','civictr',{autor:'Ddiaz Design',fonte:sf+'2023-honda-civic-type-r-8c9484184a2b4254aafd67418b8c18db',licenca:'CC BY-NC-SA 4.0',frente:'+z',pintura:/2023Paint_Material$/,rodas:/Wheel1A_3D_3DWheel1A_Material$/,ancora:/Wheel1A_3D_3DWheel1A_Material$/});
 m('m3','m3',{autor:'David_Holiday',fonte:sf+'bmw-m3-sedan-2013-3be9ac82a47e4639b7d0698e1697feb9',licenca:'CC BY 4.0',frente:'+x',pintura:/^body$/,rodas:/^(tire|alum)$/,ancora:/^tire$/});
}catch(e){console.log('lote3',e);}})();

// ================== FROTA SÓ COM CARROS 3D, SEPARADA POR MARCA ==================
(function(){try{
 const MARCA={fusca:'Volkswagen',gol:'Volkswagen',golturbo:'Volkswagen',kombi:'Volkswagen',up:'Volkswagen',golfvision:'Volkswagen',jetta:'Volkswagen',
  uno:'Fiat',unoturbo:'Fiat',fiat147:'Fiat',escort:'Ford',fiesta:'Ford',mustang:'Ford',onix:'Chevrolet / GM',camaro:'Chevrolet / GM',gto:'Chevrolet / GM',
  p307:'Peugeot',p407:'Peugeot',p408:'Peugeot',p3008:'Peugeot',seal:'BYD',dolphin:'BYD',geely:'Geely',supra:'Toyota',gtr:'Nissan',sti:'Subaru',typer:'Honda',
  m3:'BMW',z4:'BMW',ferrari:'Ferrari',p911:'Porsche',audiq8:'Audi',c63:'Mercedes-Benz',challenger:'Dodge',jaguar:'Jaguar'};
 const ORDEM=['Volkswagen','Fiat','Ford','Chevrolet / GM','Peugeot','BYD','Toyota','Honda','Nissan','Subaru','BMW','Mercedes-Benz','Audi','Porsche','Ferrari','Dodge','Jaguar','Geely'];
 window.MARCA=MARCA;
 // empinada realista: tração dianteira quase não empina; rodinha segura a frente; dragster pode empinar mais
 const DIANT=new Set(['up','onix','fiesta','escort','uno','unoturbo','fiat147','gol','golturbo','p307','p407','p408','p3008','jetta','typer','golfvision','dolphin']);
 const _a3e=atualizar3D;window.atualizar3D=function(C,dt){_a3e(C,dt);try{for(const p of C.pilotos){const g=p.g3d;if(!g||!g.root)continue;
   let lim=DIANT.has(p.c.id)?.012:.05;if(p.unico&&!p.ele)lim=.09;if((p.u.antiwheelie|0)>0)lim*=.45;if(g.root.rotation.z>lim)g.root.rotation.z=lim;}}catch(e){}};
 // motorização original de cada modelo (o carro 3D é desse ano/versão)
 const SPEC={escort:{nome:'Escort XR3 1.6',ano:1986,cv:83,kg:940,vmax:170,red:6000},
  fiesta:{nome:'Fiesta ST 1.6 EcoBoost',ano:2013,cv:182,kg:1170,vmax:223,red:6500,tipo:'hatch'},
  dolphin:{nome:'BYD Dolphin (elétrico)',ano:2024,cv:95,kg:1405,vmax:160},
  gtr:{nome:'Nissan Skyline GT-R R34',ano:1999,cv:280,kg:1560,vmax:250,red:8000},
  camaro:{nome:'Camaro ZL1 6.2 V8 Supercharged',ano:2012,cv:580,kg:1830,vmax:290,red:6200},
  sti:{nome:'Subaru WRX STI',ano:2018,cv:305,kg:1530,vmax:255},
  typer:{nome:'Civic Type R',ano:2023,cv:329,kg:1430,vmax:275,red:7000},
  m3:{nome:'BMW M3 4.0 V8',ano:2013,cv:420,kg:1655,vmax:290,red:8400},
  supra:{nome:'Toyota Supra MK IV Turbo',ano:1994,cv:330,kg:1510,vmax:250},
  unoturbo:{nome:'Uno Turbo i.e.',ano:1994,cv:118,kg:960,vmax:195}};
 for(const id in SPEC){const c=CARROS.find(x=>x.id===id);if(c)Object.assign(c,SPEC[id]);}
 Object.assign(MOTOR.escort||{},{cil:4,idle:900,grave:.95});
 MOTOR.fiesta={cil:4,idle:850,grave:.95,turbo:1,esportivo:1};
 MOTOR.camaro={cil:8,idle:700,grave:.55,turbo:1,esportivo:1};
 MOTOR.m3={cil:8,idle:900,grave:.62,esportivo:1};
 MOTOR.gtr={cil:6,idle:900,grave:.8,turbo:1,esportivo:1};
 MOTOR.typer={cil:4,idle:900,grave:.95,turbo:1,esportivo:1};
 CARROS.forEach(c=>{c.nome=c.nome.replace(' ⭐ 3D real','');});
 // carros sem modelo 3D saem do jogo (ficam guardados: o progresso não se perde)
 window.OCULTOS=window.OCULTOS||[];
 for(let i=CARROS.length-1;i>=0;i--)if(!MODELOS[CARROS[i].id]){OCULTOS.push(CARROS[i]);CARROS.splice(i,1);}
 const ordem=c=>{const m=ORDEM.indexOf(MARCA[c.id]||'');return(m<0?99:m)*1e5+c.cv;};
 CARROS.sort((a,b)=>ordem(a)-ordem(b));
 const maisPerto=(cv,usados)=>CARROS.filter(c=>!usados||!usados.has(c.id)).reduce((a,c)=>Math.abs(c.cv-cv)<Math.abs(a.cv-cv)?c:a,CARROS[0]);
 // rivais do campeonato que usavam carro sem 3D
 const usados=new Set(RIVAIS.map(r=>r.carro).filter(id=>MODELOS[id]));
 RIVAIS.forEach(r=>{if(!MODELOS[r.carro]){const o=OCULTOS.find(x=>x.id===r.carro);const n=maisPerto(o?o.cv:150,usados);usados.add(n.id);r.carro=n.id;}});
 // carro escolhido que saiu: vai para o 3D mais parecido, levando as peças se o novo ainda não tiver
 const migra=k=>{const id=S[k];if(!id||MODELOS[id]||(window.DRAGS||[]).some(d=>d.id===id))return;const o=OCULTOS.find(x=>x.id===id);const n=maisPerto(o?o.cv:100);
  try{const de=dadosCarro(id),para=dadosCarro(n.id);if(!UPS.some(u=>(para[u.id]|0)>0))UPS.forEach(u=>{para[u.id]=de[u.id]|0;});}catch(e){}
  S[k]=n.id;};
 migra('sel');migra('sel2');try{salvar();}catch(e){}
 // títulos por marca nas listas de carros
 const titulos=lista=>{if(!lista)return;let ant=null;[...lista.children].forEach((el,i)=>{const c=CARROS[i];if(!c)return;const m=MARCA[c.id]||'Outras';
  if(m!==ant){const h=document.createElement('div');h.className='marcaTit';h.style.cssText='grid-column:1/-1;font-weight:900;font-size:15px;margin:8px 2px 0;border-bottom:2px solid rgba(255,255,255,.15);padding-bottom:4px';h.textContent=m;lista.insertBefore(h,el);ant=m;}});};
 const _rg=renderGaragem;window.renderGaragem=function(){_rg.apply(this,arguments);try{titulos(document.getElementById('listaCarros'));}catch(e){}};
 const _rm=renderModo;window.renderModo=function(){_rm.apply(this,arguments);try{if(modoAtual==='2p'){titulos(document.getElementById('l1'));titulos(document.getElementById('l2'));}}catch(e){}};
}catch(e){console.log('frota',e);}})();


// ================== TORNEIO DE ARRANCADA (eliminatórias por sorteio) ==================
(function(){try{
 const NOMES=['Zé Turbinho','Marquinhos','Dona Neide','Tião Nitro','Bia Pé-de-Chumbo','Juca','Rafa 402','Léo Escapamento','Carlão','Paty Largada','Dudu Giro','Fernandinha','Seu Jorge','Toninho','Kiko','Luana Boost','Beto Biela','Gabi Câmbio','Nando','Vavá','Cris Slick','Pedrão','Lia Pistão','Rui Rodinha','Tati Turbo','Gui Arrancada','Mano Pneu','Nina Nitro','Edu Comando','Sol Barbosa','Zeca Blower','Malu Wastegate'];
 const FASE={32:'16 avos de final',16:'Oitavas de final',8:'Quartas de final',4:'Semifinal',2:'Final'};
 const PREMIO=[1000,2000,4000,8000,20000];
 const embaralha=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 // tempo estimado nos 402 m pela relação peso/potência (fórmula de Hale) + aderência
 // tempo da disputa simulado com a mesma física da corrida (troca de marcha do bot, nitro, tração)
 const cacheT={};
 const tempo=(e)=>{const c=carro(e.id),u=e.eu?dadosCarro(e.id):upsBot(e.nv),k=e.id+'|'+(e.eu?'eu':e.nv)+'|'+(S.dist||402);
  if(!cacheT[k]){const salva=corrida,distAnt=DIST;try{DIST=S.dist||402;const q=novoPiloto(c,u,'sim',true,.9);corrida={fase:'verde',tVerde:0,t:0,pilotos:[q],info:{tipo:'sim'}};q.botReacao=0;
    let t=0;const dt=1/60;while(q.fim===null&&!q.queimou&&t<90){corrida.t=t;logicaBot(q,t);passo(q,dt,t);t+=dt;}
    cacheT[k]=q.fim===null||!isFinite(q.fim)?60:q.fim;}catch(err){cacheT[k]=5.825*Math.cbrt(c.kg*2.2046/c.cv)*Math.pow((S.dist||402)/402,.62);}finally{corrida=salva;DIST=distAnt;}}
  return +(cacheT[k]*(.985+Math.random()*.03)+.12+Math.random()*.25).toFixed(3);};
 const T=()=>S.torneio;
 window.novoTorneio=function(){const meu=S.torneioCarro&&carro(S.torneioCarro)?S.torneioCarro:S.sel;
  const outros=embaralha(CARROS.map(c=>c.id).filter(id=>id!==meu));const n=CARROS.length>=32?32:16;
  const nomes=embaralha(NOMES.slice());const nvBase=[1,2,3,4][dificuldade]||2;
  const ents=[{id:meu,nome:apelido?apelido():'Você',eu:true}].concat(outros.slice(0,n-1).map((id,i)=>({id,nome:nomes[i%nomes.length],nv:nvBase})));
  embaralha(ents);const jogos=[];for(let i=0;i<n;i+=2)jogos.push({a:ents[i],b:ents[i+1],v:null});
  S.torneio={rodadas:[jogos],fora:[],data:Date.now(),dist:S.dist||402,dif:dificuldade,premios:0};salvar();renderModo();};
 const meuJogo=()=>{const t=T();if(!t)return null;const r=t.rodadas[t.rodadas.length-1];return r.find(j=>!j.v&&(j.a.eu||j.b.eu))||null;};
 const simula=j=>{if(j.v)return;j.ta=tempo(j.a);j.tb=tempo(j.b);j.v=j.ta<=j.tb?'a':'b';};
 // fecha a rodada: simula as outras disputas e monta a próxima
 function fecharRodada(){const t=T(),r=t.rodadas[t.rodadas.length-1];r.forEach(simula);
  r.forEach(j=>t.fora.push({e:j.v==='a'?j.b:j.a,fase:r.length*2,t:j.v==='a'?j.tb:j.ta}));
  if(r.length===1){t.campeao=r[0].v==='a'?r[0].a:r[0].b;terminar();return;}
  const vs=r.map(j=>j.v==='a'?j.a:j.b);const nx=[];for(let i=0;i<vs.length;i+=2)nx.push({a:vs[i],b:vs[i+1],v:null});
  // bots ficam mais fortes nas fases finais
  nx.forEach(j=>[j.a,j.b].forEach(e=>{if(!e.eu)e.nv=Math.min(5,(e.nv||2)+(r.length<=4?1:0));}));
  t.rodadas.push(nx);}
 function ranking(){const t=T();const lista=[];if(t.campeao)lista.push({e:t.campeao,pos:1});
  const fases=[...new Set(t.fora.map(f=>f.fase))].sort((a,b)=>a-b);let pos=2;
  fases.forEach(f=>{const g=t.fora.filter(x=>x.fase===f).sort((a,b)=>a.t-b.t);g.forEach(x=>lista.push({e:x.e,pos:pos++,t:x.t}));});return lista;}
 function terminar(){const t=T();t.fim=true;const rk=ranking(),eu=rk.find(x=>x.e.eu);
  S.historicoTorneios=S.historicoTorneios||[];
  S.historicoTorneios.unshift({data:t.data,campeao:t.campeao.nome,carro:carro(t.campeao.id).nome,eu:!!t.campeao.eu,minhaPos:eu?eu.pos:null,meuCarro:carro((rk.find(x=>x.e.eu)||{e:{id:S.sel}}).e.id).nome,dist:t.dist});
  S.historicoTorneios=S.historicoTorneios.slice(0,30);if(t.campeao.eu){S.titulosTorneio=(S.titulosTorneio|0)+1;S.grana+=25000;t.premios+=25000;}salvar();}
 window.correrTorneio=function(){const j=meuJogo();if(!j)return;const eu=j.a.eu?j.a:j.b,op=j.a.eu?j.b:j.a;
  const oc=carro(op.id),u=Object.assign(upsBot(op.nv||2),{cor:oc.cor});
  const t=T(),fase=t.rodadas[t.rodadas.length-1].length*2;
  iniciar([novoPiloto(oc,u,op.nome,true,[.55,.75,.9,.98][t.dif]||.8),novoPiloto(carro(eu.id),dadosCarro(eu.id),'Você',false)],{tipo:'torneio',premio:0,fase});};
 window.simularTorneio=function(){const t=T();if(!t||t.fim)return;let g=0;while(!t.fim&&g++<10){if(meuJogo()){simula(meuJogo());}fecharRodada();}salvar();renderModo();};
 window.abandonarTorneio=function(){if(!confirm||true){S.torneio=null;salvar();renderModo();}};
 window.abrirTorneio=()=>abrirModo('torneio');
 // resultado da minha corrida no torneio
 const _mr=mostrarResultado;
 window.mostrarResultado=function(){const C=corrida;if(!C||C.info.tipo!=='torneio')return _mr.apply(this,arguments);
  const t=T(),j=meuJogo();let ganhei=false;
  if(j&&!C.info._feito){C.info._feito=1;const eu=C.pilotos[1],op=C.pilotos[0];const te=eu.queimou?99:(eu.fim??99),to=op.queimou?99:(op.fim??99);
   ganhei=te<to;const euA=!!j.a.eu;j.ta=euA?te:to;j.tb=euA?to:te;j.v=(euA===ganhei)?'a':'b';
   const ri=t.rodadas.length-1,fase=t.rodadas[ri].length*2;
   if(ganhei){const p=PREMIO[Math.max(0,4-Math.log2(fase/2)|0)]||1000;C.info.premio=p;t.premios+=p;}
   fecharRodada();salvar();}
  _mr.apply(this,arguments);
  try{const cx=document.getElementById('resCaixa'),bt=cx.querySelector('.botoes');const d=document.createElement('div');d.style.cssText='margin:8px 0';
   const fim=T()&&T().fim;d.innerHTML=fim?(T().campeao.eu?'<h3>🏆 VOCÊ É O CAMPEÃO DO TORNEIO! +R$ 25.000</h3>':'<b>O torneio terminou.</b>'):(ganhei?'<b>✅ Você passou de fase!</b>':'<b>❌ Você foi eliminado.</b>');
   if(bt)bt.innerHTML='<button class="btn" onclick="pararSom();document.getElementById(\'resultado\').style.display=\'none\';corrida=null;abrirModo(\'torneio\')">🏆 Ver chaveamento</button>';cx.insertBefore(d,bt||null);}catch(e){}};
 const _rev=revanche;window.revanche=function(){if(corrida&&corrida.info&&corrida.info.tipo==='torneio'){pararSom();abrirModo('torneio');return;}return _rev.apply(this,arguments);};
 // botão no menu
 const ref=document.getElementById('btnDrag')||document.querySelector("button[onclick=\"abrirModo('bot')\"]");
 if(ref&&!document.getElementById('btnTorneio')){const b=document.createElement('button');b.id='btnTorneio';b.className='btn';b.style.cssText='background:#f9a825;color:#222;box-shadow:0 5px 0 #a87000';b.textContent='🏆 TORNEIO DE ARRANCADA';b.onclick=()=>abrirModo('torneio');ref.parentNode.insertBefore(b,ref.nextSibling);}
 // correção: até a versão 4.4 o resultado da disputa podia ser invertido; os registros daquela época não valem
 if(!S.torneioFix1){S.torneioFix1=1;if(S.historicoTorneios&&S.historicoTorneios.length){S.historicoTorneios=[];S.titulosTorneio=0;}if(S.torneio)S.torneio=null;try{salvar();}catch(e){}}
 window.escolherCarroTorneio=id=>{S.torneioCarro=id;salvar();renderModo();};
 const nomeE=e=>`${e.eu?'<b style="color:#ffd54f">⭐ ':''}${esc(e.nome)} — ${esc(carro(e.id).nome)}${e.eu?'</b>':''}`;
 const _rm=renderModo;
 window.renderModo=function(){if(modoAtual!=='torneio')return _rm.apply(this,arguments);
  document.getElementById('tituloModo').textContent='Torneio de Arrancada';const box=document.getElementById('conteudoModo'),t=T();let h='';
  if(!t){const sel=S.torneioCarro&&carro(S.torneioCarro)?S.torneioCarro:S.sel;
   h+=`<div class="carreira"><b style="font-size:17px">🏆 Eliminatórias com ${CARROS.length>=32?32:16} carros</b><br><small>Cada carro aparece uma vez só. O chaveamento é sorteado. Quem perde está fora; o campeão fica registrado.</small></div>
   <div class="carreira"><b>🚗 Seu carro (suas peças da Garagem valem)</b><select id="selTor" style="width:100%;margin-top:8px;padding:10px;border-radius:10px;font-size:15px" onchange="escolherCarroTorneio(this.value)">${CARROS.map(c=>`<option value="${c.id}" ${c.id===sel?'selected':''}>${esc((window.MARCA&&MARCA[c.id]?MARCA[c.id]+' · ':'')+c.nome)} (${c.cv} cv)</option>`).join('')}</select></div>
   <div class="carreira"><b>📏 Distância</b><div class="dif" style="margin-top:8px">${[[201,'200 m'],[402,'402 m'],[1609,'1 milha']].map(([d,n])=>`<button class="btn peq ${(S.dist||402)===d?'sel':'cinza'}" onclick="escolherDist(${d})">${n}</button>`).join(' ')}</div>
   <b style="display:block;margin-top:10px">Dificuldade</b><div class="dif" style="margin-top:8px">${DIFS.map((n,i)=>`<button class="btn peq ${i===dificuldade?'sel':'cinza'}" onclick="dificuldade=${i};renderModo()">${n}</button>`).join(' ')}</div></div>
   <button class="btn" style="background:#f9a825;color:#222;box-shadow:0 5px 0 #a87000" onclick="novoTorneio()">🎲 SORTEAR CHAVEAMENTO</button>`;}
  else{const r=t.rodadas[t.rodadas.length-1],fase=r.length*2,j=meuJogo();
   if(t.fim){const rk=ranking();
    h+=`<div class="carreira" style="text-align:center"><div style="font-size:42px">🏆</div><b style="font-size:18px">Campeão: ${nomeE(t.campeao)}</b><br><small>Você ganhou ${fmt(t.premios)} neste torneio</small></div>
    <div class="carreira"><b>📊 Ranking final</b><table style="width:100%;margin-top:6px;font-size:13px">${rk.map(x=>(x.pos<=8||x.e.eu)?`<tr${x.e.eu?' style="background:rgba(255,213,79,.15)"':''}><td>${x.pos}º</td><td>${nomeE(x.e)}</td><td style="text-align:right">${x.t&&x.t<90?x.t.toFixed(3)+'s':''}</td></tr>`:'').join('')}</table></div>
    <button class="btn" onclick="S.torneio=null;salvar();renderModo()">🎲 Novo torneio</button>`;}
   else{h+=`<div class="carreira"><b style="font-size:18px">${FASE[fase]||fase+' carros'}</b> <small>· ${t.dist===1609?'1 milha':t.dist+' m'}</small></div>`;
    if(j)h+=`<button class="btn" style="background:#2e7d32" onclick="correrTorneio()">🏁 CORRER MINHA DISPUTA</button>`;
    else h+=`<div class="carreira"><b>Você foi eliminado.</b><br><button class="btn peq" style="margin-top:8px" onclick="simularTorneio()">⏩ Ver o resto do torneio</button></div>`;
    h+=`<div class="carreira"><b>Chaveamento</b>${r.map(x=>`<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px">${nomeE(x.a)}<br><span style="opacity:.6">vs</span> ${nomeE(x.b)}${x.v?`<br><small>✅ ${esc((x.v==='a'?x.a:x.b).nome)} (${(x.v==='a'?x.ta:x.tb).toFixed(3)}s)</small>`:''}</div>`).join('')}</div>`;
    if(t.rodadas.length>1)h+=`<div class="carreira"><b>Fases anteriores</b>${t.rodadas.slice(0,-1).map(rr=>`<div style="margin-top:6px"><u>${FASE[rr.length*2]||''}</u>${rr.map(x=>`<div style="font-size:12px">${esc((x.v==='a'?x.a:x.b).nome)} venceu ${esc((x.v==='a'?x.b:x.a).nome)}</div>`).join('')}</div>`).join('')}</div>`;
    h+=`<button class="btn peq cinza" onclick="if(confirm('Abandonar o torneio?'))abandonarTorneio()">Abandonar torneio</button>`;}}
  const hist=S.historicoTorneios||[];
  if(hist.length)h+=`<div class="carreira"><b>🏅 Campeões registrados</b> <small>(seus títulos: ${S.titulosTorneio|0})</small>${hist.slice(0,10).map(x=>`<div style="font-size:12px;padding:3px 0">${new Date(x.data).toLocaleDateString('pt-BR')} · 🏆 ${esc(x.campeao)} (${esc(x.carro)})${x.minhaPos?` · você: ${x.minhaPos}º`:''}</div>`).join('')}</div>`;
  box.innerHTML=h;};
}catch(e){console.log('torneio',e);}})();


// ================== ONLINE ESTRUTURADO: status, procurar adversário, revanche ==================
(function(){try{
 const L=window.ArrancadaNet.lobby;
 // rival com carro que saiu do jogo (versão antiga) continua valendo
 window.oponentes=function(){if(!NET.sala)return[];return NET.sala.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.carro&&carro(p.presence.carro));};
 const MATCH={buscando:false,desde:0,criando:false,anfitriao:false,rival:''};window.ArrancadaNet.match=MATCH;
 const lobby=()=>L.sala;
 function status(){if(NO_CLAUDE)return{cor:'#9e9e9e',txt:'Online só no app novo'};const s=lobby();
  if(!s)return L.erro?{cor:'#e53935',txt:'Sem conexão com o servidor'}:{cor:'#fbc02d',txt:'Conectando...'};
  const c=s.conectados?s.conectados():1;if(!c)return{cor:'#fbc02d',txt:'Reconectando...'};
  const n=jogadoresOnline().length;return{cor:'#43a047',txt:'Conectado · '+(n?n+' jogador'+(n>1?'es':'')+' online':'ninguém online agora')};}
 window.procurarAdversario=function(){if(NO_CLAUDE||!lobby())return;MATCH.buscando=true;MATCH.desde=Date.now();MATCH.criando=false;presencaLobby({busca:1,convite:null});desenharBusca();};
 window.cancelarBusca=function(){MATCH.buscando=false;presencaLobby({busca:null});desenharBusca();};
 function desenharBusca(){const el=document.getElementById('cardBusca');if(!el)return;const st=status();
  const sEl=document.getElementById('statusOnline');if(sEl)sEl.innerHTML=`<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${st.cor};margin-right:6px"></span>${esc(st.txt)}`;
  if(NET.sala){el.style.display='none';return;}el.style.display='';
  if(MATCH.buscando){const s=Math.floor((Date.now()-MATCH.desde)/1000);const outros=jogadoresOnline().filter(p=>p.presence.busca&&!p.presence.ocupado).length;
   el.innerHTML=`<b style="font-size:18px">⚡ Procurando adversário... ${s}s</b><br><small>${outros?'Achei '+outros+' procurando, juntando vocês...':(s>40?'Ninguém procurando agora. Continue esperando ou convide alguém da lista abaixo.':'Quem apertar "Procurar" em outro celular cai com você.')}</small><br><br><button class="btn cinza peq" onclick="cancelarBusca()">Cancelar</button>`;}
  else el.innerHTML=`<b style="font-size:18px">⚡ Corrida rápida online</b><br><small>O jogo junta você com outra pessoa que também está procurando. Sem código.</small><br><br><button class="btn" style="background:#2e7d32;box-shadow:0 5px 0 #1b4d1f" onclick="procurarAdversario()">🔎 PROCURAR ADVERSÁRIO</button>`;}
 // a cada segundo: faz o par, aceita convite automático e começa a corrida
 setInterval(async()=>{try{
  desenharBusca();marcarBusca();
  if(MATCH.buscando&&!NET.sala&&lobby()){
   for(const p of jogadoresOnline()){const c=convitePara(p);if(c&&c.auto){MATCH.buscando=false;presencaLobby({busca:null});aceitarConvite(c);return;}}
   const outros=jogadoresOnline().filter(p=>p.presence.busca&&!p.presence.ocupado).map(p=>p.peer);
   const todos=[L.eu].concat(outros).sort(),i=todos.indexOf(L.eu),par=i%2===0?todos[i+1]:null;
   if(par&&!MATCH.criando){MATCH.criando=true;const nomeP=(jogadoresOnline().find(p=>p.peer===par)||{presence:{}}).presence.nome||'Rival';
    await window.criarSala();if(NET.sala){MATCH.buscando=false;MATCH.anfitriao=true;MATCH.rival=nomeP;presencaLobby({busca:null,convite:{para:par,codigo:NET.codigo,t:Date.now(),de:apelido(),auto:1}});msgNet('⚡ Adversário encontrado: '+esc(nomeP)+'! Entrando na sala...');}
    MATCH.criando=false;}}
  if(MATCH.anfitriao&&NET.sala&&NET.host&&oponentes().length&&!(corrida&&corrida.info&&corrida.info.tipo==='online')){MATCH.anfitriao=false;msgNet('🏁 Começando!');setTimeout(()=>{if(NET.sala&&oponentes().length)comecarOnline();},1500);}
  // revanche: o anfitrião vê o pedido do outro
  if(corrida&&corrida.info&&corrida.info.tipo==='online'&&corrida.acabou&&NET.sala){const op=oponentes()[0],cx=document.getElementById('resCaixa');
   if(NET.host&&op&&op.presence.revanche===corrida.id&&cx&&!cx.querySelector('.pedRev')){const d=document.createElement('div');d.className='pedRev';d.style.cssText='background:rgba(76,175,80,.2);border:2px solid #4caf50;border-radius:10px;padding:8px;margin:8px 0';
    d.innerHTML='🔁 <b></b> quer revanche!<br><button class="btn peq" style="margin-top:6px">🏁 Aceitar revanche</button>';d.querySelector('b').textContent=String(op.presence.nome||'O rival').slice(0,14);d.querySelector('button').onclick=()=>comecarOnline();cx.insertBefore(d,cx.querySelector('.botoes'));try{navigator.vibrate&&navigator.vibrate(150);}catch(e){}}}
 }catch(e){}},1000);
 // revanche online para os dois lados (antes só o anfitrião conseguia)
 const _rev=revanche;window.revanche=function(){const i=corrida&&corrida.info;if(i&&i.tipo==='online'){
   if(!NET.sala){pararSom();corrida=null;abrirModo('online');return;}
   if(NET.host){if(oponentes().length)comecarOnline();else{const cx=document.getElementById('resCaixa');if(cx&&!cx.querySelector('.semRival')){const d=document.createElement('div');d.className='semRival';d.textContent='O rival saiu da sala.';cx.appendChild(d);}}return;}
   minhaPresenca({revanche:corrida.id});const cx=document.getElementById('resCaixa');if(cx&&!cx.querySelector('.espRev')){const d=document.createElement('div');d.className='espRev';d.style.margin='8px 0';d.textContent='⏳ Pedido de revanche enviado. Esperando o outro aceitar...';cx.insertBefore(d,cx.querySelector('.botoes'));}return;}
  return _rev.apply(this,arguments);};
 // tela online organizada: status → procurar → quem está online → corrida com código
 const _ro=renderOnline;
 window.renderOnline=function(box){_ro(box);try{
  const topo=document.createElement('div');topo.className='carreira';topo.style.cssText='padding:8px 12px;font-size:14px';topo.innerHTML='<div id="statusOnline"></div>';
  box.insertBefore(topo,box.firstChild);
  if(NET.sala){desenharBusca();return;}
  const card=document.createElement('div');card.className='carreira';card.id='cardBusca';
  const ap=[...box.children].find(c=>c.querySelector&&c.querySelector('#apelido'));box.insertBefore(card,ap?ap.nextSibling:topo.nextSibling);
  const cri=[...box.children].find(c=>c.querySelector&&c.querySelector('button[onclick="criarSala()"]')),ent=[...box.children].find(c=>c.querySelector&&c.querySelector('#codigo'));
  if(cri&&ent){const det=document.createElement('details');det.className='carreira';det.innerHTML='<summary style="font-weight:900;cursor:pointer">🔒 Corrida com código (para um amigo)</summary>';
   box.insertBefore(det,cri);det.appendChild(cri);det.appendChild(ent);cri.classList.remove('carreira');ent.classList.remove('carreira');cri.style.marginTop='10px';ent.style.marginTop='14px';}
  desenharBusca();}catch(e){console.log('online2',e);}};
 // na lista: quem está procurando corrida aparece primeiro
 function marcarBusca(){try{const el=document.getElementById('listaOnline');if(!el)return;
  jogadoresOnline().filter(p=>p.presence.busca&&!p.presence.ocupado).forEach(p=>{const n=String(p.presence.nome).slice(0,14);[...el.querySelectorAll('b')].forEach(b=>{if(b.textContent===n&&!b.dataset.bz){b.dataset.bz=1;b.insertAdjacentHTML('afterend',' <small style="color:#81c784">⚡ procurando corrida</small>');}});});}catch(e){}}
}catch(e){console.log('online2',e);}})();


// ================== PAISAGEM E CÂMERA ==================
(function(){try{
 // câmera um pouco mais alta e mais aberta: aparece mais céu e o fundo, com os carros ainda grandes na tela
 window.camSeguir=function(cam,p,lado,C,dt,asp){
  const centro=q=>q.x+4.3-DES[q.c.id].L/2;const cx=centro(p);
  const dist=11.5+(asp<1.3?7:0); // câmera sempre no carro de quem joga
  const pos=new THREE.Vector3(cx-.8,2.6+dist*.15,p.laneZ*.2+dist),alvo=new THREE.Vector3(cx,2.1,-.8);
  if(!G3D.camInit||!cam.userData.alvo){cam.position.copy(pos);cam.userData.alvo=alvo.clone();}
  cam.position.x+=(pos.x-cam.position.x)*Math.min(1,dt*9);
  cam.position.y+=(pos.y-cam.position.y)*Math.min(1,dt*3);cam.position.z+=(pos.z-cam.position.z)*Math.min(1,dt*3);
  cam.userData.alvo.x+=(alvo.x-cam.userData.alvo.x)*Math.min(1,dt*9);cam.userData.alvo.y=alvo.y;cam.userData.alvo.z=alvo.z;
  const tre=(p.largou&&p.v<15&&p.fim===null?.015:0)+(p.nitroOn&&p.nitroRest>0?.012:0);
  cam.lookAt(cam.userData.alvo.x+(Math.random()-.5)*tre,cam.userData.alvo.y+(Math.random()-.5)*tre,cam.userData.alvo.z);
  cam.fov=46;cam.aspect=asp;if(cam.far<2500)cam.far=2500;cam.updateProjectionMatrix();};
 // cenário atrás da arquibancada: bairro, serra e nuvens
 window.paisagem=function(S3){
  const x0=-250,x1=Math.max(900,DIST+500);
  // bairro com casas e prédios
  const janelas=texCanvas(64,128,(c,w,h)=>{c.fillStyle='#d8d2c4';c.fillRect(0,0,w,h);for(let y=6;y<h;y+=16)for(let x=6;x<w;x+=14){c.fillStyle=Math.random()<.3?'#ffe9a8':'#5b6f80';c.fillRect(x,y,8,9);}});
  janelas.wrapS=janelas.wrapT=THREE.RepeatWrapping;
  const geo=new THREE.BoxGeometry(1,1,1);geo.translate(0,.5,0);
  const N=Math.round((x1-x0)/9);const pr=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({map:janelas,roughness:.9}),N);
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),cor=new THREE.Color();
  const tons=[0xe8e2d6,0xd7cfc0,0xc9c3b8,0xf0ece4,0xbfc7cc,0xe6d3b3,0xcfd8dc];
  for(let i=0;i<N;i++){const alto=Math.random()<.22;const w=alto?10+Math.random()*10:7+Math.random()*7,h=alto?22+Math.random()*38:5+Math.random()*7,d=alto?10+Math.random()*8:7+Math.random()*6;
   ps.set(x0+i*9+Math.random()*4,0,-(alto?70+Math.random()*60:34+Math.random()*30));q.setFromAxisAngle(new THREE.Vector3(0,1,0),(Math.random()-.5)*.25);sc.set(w,h,d);
   m.compose(ps,q,sc);pr.setMatrixAt(i,m);cor.setHex(tons[Math.floor(Math.random()*tons.length)]);pr.setColorAt(i,cor);}
  pr.castShadow=false;pr.receiveShadow=false;S3.add(pr);
  // telhados das casas baixas
  // serra ao fundo, com picos irregulares
  for(const [z,alt,cr] of [[-520,140,0x6f8f8a],[-380,85,0x57765e]]){const seg=180,g=new THREE.PlaneGeometry(x1-x0+1400,alt,seg,1);const pos=g.attributes.position;
   for(let i=0;i<=seg;i++){const k=i;const yTop=alt/2;const v=Math.sin(i*.21)*.35+Math.sin(i*.07+1.3)*.4+Math.sin(i*.53)*.12+Math.random()*.08;pos.setY(k,yTop+v*alt*.55);}
   pos.needsUpdate=true;g.computeVertexNormals();const s=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:cr,roughness:1,flatShading:true,fog:true}));
   s.position.set((x0+x1)/2,alt/2-8,z);S3.add(s);}
  // nuvens
  const nuv=texCanvas(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<14;i++){const x=40+Math.random()*176,y=50+Math.random()*40,r=18+Math.random()*30;const gr=c.createRadialGradient(x,y,1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}});
  const nm=new THREE.MeshBasicMaterial({map:nuv,transparent:true,depthWrite:false,fog:false});
  for(let i=0;i<16;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(160+Math.random()*140,60+Math.random()*40),nm);p.position.set(x0+Math.random()*(x1-x0+600),110+Math.random()*90,-420-Math.random()*300);S3.add(p);}
 };
 const _cc=criarCena;window.criarCena=function(r){const S3=_cc(r);try{paisagem(S3);}catch(e){console.log('paisagem',e);}return S3;};
}catch(e){console.log('paisagem',e);}})();


// ================== DESEMPENHO NA CORRIDA (qualidade automática) ==================
(function(){try{
 // cenário não projeta sombra (só os carros): a sombra é recalculada a cada quadro
 const _cc=criarCena;window.criarCena=function(r){const S3=_cc(r);try{S3.traverse(o=>{if(o.isMesh||o.isInstancedMesh)o.castShadow=false;});}catch(e){}return S3;};
 const Q={nivel:0,n:0,t0:0,bom:0};window.ArrancadaQualidade=Q;
 const pr0=Math.min(window.devicePixelRatio||1,1.5);
 function aplica(){const r=G3D.r;if(!r)return;r.setPixelRatio([pr0,Math.min(pr0,1.1),.8][Q.nivel]);try{ajustar();}catch(e){}
  const ms=Q.nivel>=1?1024:2048;if(G3D.cena)G3D.cena.traverse(o=>{if(o.isDirectionalLight&&o.castShadow&&o.shadow.mapSize.x!==ms){o.shadow.mapSize.set(ms,ms);if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null;}}});
  [G3D.torcida2].concat(G3D.torcidasExtra||[]).forEach(T=>{if(T&&T.cabelos)T.cabelos.visible=Q.nivel===0;});}
 window.qualidadeAuto=aplica;
 const _a3=atualizar3D;window.atualizar3D=function(C,dt){_a3(C,dt);
  const agora=performance.now();if(!Q.t0){Q.t0=agora;Q.n=0;return;}Q.n++;const passou=(agora-Q.t0)/1000;
  if(passou>=1.2){const fps=Q.n/passou;Q.t0=agora;Q.n=0;
   if(fps<42&&Q.nivel<2){Q.nivel++;Q.bom=0;aplica();}
   else if(fps>57&&Q.nivel>0){if(++Q.bom>=5){Q.bom=0;Q.nivel--;aplica();}}else Q.bom=0;}};
 // começa já mais leve em celular de tela muito densa
 if((window.devicePixelRatio||1)>2.5&&/Android|iPhone|iPad/i.test(navigator.userAgent))Q.nivel=1;
 const _mont=montar3D;window.montar3D=function(){const r=_mont.apply(this,arguments);try{Q.t0=0;aplica();G3D.r.compile(G3D.cena,G3D.cams[1]);}catch(e){}return r;};
}catch(e){console.log('desempenho',e);}})();


// ================== JOGO MAIS COMPETITIVO: bot do mesmo nível que o seu carro ==================
(function(){try{
 const cache={};
 // tempo da corrida com a física do jogo (piloto bot bom)
 function simET(c,u,chave){const k=chave?chave+'|'+DIST:null;if(k&&cache[k])return cache[k];
  const salva=corrida;let r=60;try{const q=novoPiloto(c,u,'sim',true,.97);corrida={fase:'verde',tVerde:0,t:0,pilotos:[q],info:{tipo:'sim'}};
   let t=0;const dt=1/50;while(q.fim===null&&!q.queimou&&t<80){corrida.t=t;logicaBot(q,t);passo(q,dt,t);t+=dt;}r=q.fim===null||!isFinite(q.fim)?60:q.fim;}catch(e){}finally{corrida=salva;}
  if(k)cache[k]=r;return r;}
 window.simET=simET;
 const FATOR=[1.06,1.0,.975,.955]; // bot mais lento / igual / mais rápido que o seu carro bem pilotado
 window.botAltura=function(meuC,meuU,opcoes){opcoes=opcoes||{};const distAnt=DIST;DIST=S.dist||402;
  try{const alvo=simET(meuC,meuU)*(opcoes.fator||FATOR[dificuldade]||1);
   const carros=opcoes.carro?[opcoes.carro]:CARROS.filter(c=>!c.drag&&(opcoes.semRepetir?c.id!==meuC.id:true));
   const res=[];for(const c of carros)for(let nv=0;nv<=5;nv++){const et=simET(c,upsBot(nv),c.id+'|'+nv);res.push({c,nv,et,d:Math.abs(et-alvo)});}
   res.sort((a,b)=>a.d-b.d);const lim=Math.max(alvo*.02,res[0].d*1.15);const top=opcoes.carro?res.slice(0,1):res.filter(r=>r.d<=lim).slice(0,6);const e=top[Math.floor(Math.random()*top.length)];return{c:e.c,nv:e.nv,et:e.et,alvo};}
  finally{DIST=distAnt;}};
 const NOMES=['Bot Turbinado','Bot Ligeirinho','Bot Pé-de-Chumbo','Bot Foguete','Bot Zé Ruela','Bot Relâmpago','Bot Nervoso','Bot Sem Freio'];
 const HAB=[.5,.8,.93,.99];
 // corrida rápida: rival escolhido pelo tempo, não só pela potência
 window.correrRapida=function(){const mc=carro(S.sel),mu=dadosCarro(S.sel);const b=botAltura(mc,mu);
  const u=upsBot(b.nv);u.cor=CORES[Math.floor(Math.random()*CORES.length)];
  iniciar([novoPiloto(b.c,u,NOMES[Math.floor(Math.random()*NOMES.length)],true,HAB[dificuldade]),novoPiloto(mc,mu,'Você',false)],{tipo:'rapida',premio:0});};
 // campeonato: cada rival acerta o carro dele para chegar perto do seu tempo (vai apertando a cada fase)
 const _camp=correrCampeonato;window.correrCampeonato=function(){try{const i=S.fase%RIVAIS.length,rv=RIVAIS[i];const f=(FATOR[dificuldade]||1)+.05-.08*(i/(RIVAIS.length-1));
   const b=botAltura(carro(S.sel),dadosCarro(S.sel),{carro:carro(rv.carro),fator:f});const nv0=rv.nv,h0=rv.hab;rv.nv=b.nv;rv.hab=Math.max(rv.hab||0,HAB[dificuldade]);try{return _camp.apply(this,arguments);}finally{rv.nv=nv0;rv.hab=h0;}}catch(e){}return _camp.apply(this,arguments);};
 // torneio: o rival da SUA disputa vem acertado para o seu nível (dentro do que o carro dele permite)
 const _ct=window.correrTorneio;if(_ct)window.correrTorneio=function(){try{const t=S.torneio,r=t.rodadas[t.rodadas.length-1],j=r.find(x=>!x.v&&(x.a.eu||x.b.eu));
   if(j){const op=j.a.eu?j.b:j.a,eu=j.a.eu?j.a:j.b;const fase=r.length;const f=(FATOR[dificuldade]||1)+(fase>=8?.03:fase>=4?0:-.02);
    const b=botAltura(carro(eu.id),dadosCarro(eu.id),{carro:carro(op.id),fator:f});op.nv=Math.max(op.nv||0,b.nv);}}catch(e){}return _ct.apply(this,arguments);};
}catch(e){console.log('competitivo',e);}})();

})();
