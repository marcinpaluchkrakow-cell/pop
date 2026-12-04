/* Sylwetki poglądowe pojazdu (widok z boku) do mapy grubości powłoki NexPTG.
   Elementy rysowane osobno, żeby można je było pokolorować. Przód z lewej (lewa strona), prawa strona = lustro. */
(function(){
// parametry nadwozi: x rośnie do tyłu, y w dół, ziemia y=146
const T={
 sedan:{n:'Sedan',f:[16,96],hf:[30,80],cw:[128,68],ws:[184,38],re:[270,36],rg:[322,64],dk:[370,68],r:[384,80],belt:72,sill:118,B:224,D:296,wf:80,wr:318,wr_:24,doors:4},
 hatch:{n:'Hatchback',f:[18,96],hf:[32,80],cw:[124,68],ws:[178,38],re:[296,38],rg:[334,70],dk:null,r:[340,84],belt:72,sill:118,B:216,D:286,wf:82,wr:296,wr_:24,doors:4},
 kombi:{n:'Kombi',f:[16,96],hf:[30,80],cw:[128,68],ws:[184,38],re:[350,38],rg:[376,70],dk:null,r:[380,84],belt:72,sill:118,B:224,D:298,wf:80,wr:322,wr_:24,doors:4},
 suv:{n:'SUV',f:[16,90],hf:[28,72],cw:[126,60],ws:[178,26],re:[334,26],rg:[362,58],dk:null,r:[368,74],belt:64,sill:112,B:220,D:292,wf:80,wr:308,wr_:28,doors:4},
 van:{n:'Van / dostawczy',f:[14,94],hf:[22,74],cw:[78,62],ws:[124,20],re:[372,18],rg:[384,60],dk:null,r:[386,70],belt:64,sill:116,B:150,D:300,wf:70,wr:322,wr_:26,doors:3},
 coupe:{n:'Coupé / 3-drzwiowy',f:[16,98],hf:[30,82],cw:[136,70],ws:[196,42],re:[262,40],rg:[324,66],dk:[372,70],r:[384,82],belt:74,sill:118,B:270,D:270,wf:82,wr:318,wr_:24,doors:2}};
const G=146;
const P=a=>a.map(p=>p.join(',')).join(' ');
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
// x na linii (a->b) dla danego y
const xAt=(a,b,y)=>a[0]+(b[0]-a[0])*((y-a[1])/(b[1]-a[1]||1));
function shapes(t){const S=[],belt=t.belt,sill=t.sill,bt=sill+8;
 const wsBase=t.cw,wsTop=t.ws,re=t.re,rg=t.rg,f=t.f,hf=t.hf,r=t.r;
 const A=xAt(wsBase,wsTop,belt)+2; // przód drzwi przednich
 const front=[[f[0],f[1]],[hf[0],hf[1]]];
 // zderzak przedni
 S.push({k:'zp',pts:[[f[0]+2,f[1]-6],[f[0]+22,f[1]-8],[f[0]+24,bt],[f[0]+6,bt-2],[f[0],f[1]+10]]});
 // maska (pas górny przodu)
 S.push({k:'ma',pts:[[hf[0],hf[1]],[wsBase[0],wsBase[1]],[wsBase[0]+2,wsBase[1]+5],[hf[0]+4,hf[1]+6]]});
 // błotnik przedni
 S.push({k:'bp',pts:[[f[0]+22,f[1]-8],[hf[0]+4,hf[1]+6],[wsBase[0]+2,wsBase[1]+5],[A,belt],[A-4,sill],[f[0]+24,sill]]});
 // drzwi
 const D=t.D,B=t.B;
 if(t.doors===2){S.push({k:'dp',pts:[[A,belt],[D,belt],[D-6,sill],[A-4,sill]]})}
 else{S.push({k:'dp',pts:[[A,belt],[B-2,belt],[B-2,sill],[A-4,sill]]});S.push({k:'dt',pts:[[B+2,belt],[D,belt],[D-6,sill],[B+2,sill]]})}
 // próg
 S.push({k:'pr',pts:[[A-4,sill],[D-6,sill],[D-8,bt],[A-2,bt]]});
 // dach
 S.push({k:'da',pts:[[wsTop[0],wsTop[1]],[re[0],re[1]],[re[0],re[1]+4],[wsTop[0]+2,wsTop[1]+4]]});
 // słupki (A + pas dachowy + B)
 const wTop=[wsTop[0]+2,wsTop[1]+4],rTop=[re[0],re[1]+4];
 S.push({k:'sl',pts:[[wsBase[0]+2,wsBase[1]+5],wTop,rTop,[re[0]-2,re[1]+8],[wTop[0]+3,wTop[1]+4],[A+8,belt],[A,belt]]});
 if(t.doors>2)S.push({k:'sl',pts:[[B-4,wTop[1]+4],[B+4,wTop[1]+4],[B+4,belt],[B-4,belt]]});
 // błotnik tylny / ściana boczna (z tylnym słupkiem)
 const rear=t.dk?[[rg[0],rg[1]],[t.dk[0],t.dk[1]],[r[0],r[1]]]:[[rg[0],rg[1]],[r[0],r[1]]];
 S.push({k:'bt',pts:[[D,belt],[re[0]-2,re[1]+8]].concat(t.dk?[[rg[0],rg[1]+2],[t.dk[0],t.dk[1]+5]]:[[rg[0]-4,rg[1]+4]]).concat([[r[0]-6,r[1]+8],[r[0]-8,f[1]-6],[r[0]-26,sill],[D-6,sill]])});
 // klapa / pokrywa bagażnika
 if(t.dk)S.push({k:'kt',pts:[[rg[0],rg[1]],[t.dk[0],t.dk[1]],[t.dk[0],t.dk[1]+5],[rg[0],rg[1]+2]]});
 else S.push({k:'kt',pts:[[re[0],re[1]+4],[rg[0],rg[1]],[r[0],r[1]],[r[0]-6,r[1]+8],[rg[0]-4,rg[1]+4],[re[0]-2,re[1]+8]]});
 // zderzak tylny
 S.push({k:'zt',pts:[[r[0]-8,f[1]-6],[r[0],f[1]-8],[r[0]+1,bt-4],[r[0]-6,bt],[r[0]-26,bt],[r[0]-26,sill]]});
 // szyby
 const g=[];const gy=belt-2;
 if(t.doors===2)g.push([[A+10,gy],[wTop[0]+5,wTop[1]+6],[re[0]-6,re[1]+10],[D-8,gy]]);
 else{const q=!t.dk&&re[0]-D>30;g.push([[A+10,gy],[wTop[0]+5,wTop[1]+6],[B-5,wTop[1]+6],[B-5,gy]]);
  g.push(q?[[B+5,gy],[B+5,wTop[1]+6],[D-4,wTop[1]+6],[D-4,gy]]:[[B+5,gy],[B+5,wTop[1]+6],[re[0]-(t.dk?28:10),re[1]+10],[D-(t.dk?14:2),gy]]);
  if(q){const top=wTop[1]+6;g.push([[D+5,gy],[D+5,top],[xAt(re,rg,top)-10,top],[xAt(re,rg,gy)-10,gy]])}}
 return{S,g,ws:[[wsBase[0]+4,wsBase[1]+3],[wsTop[0]+2,wsTop[1]+6],[A+8,belt-4]]}}
const NOCOL='#eef1f4';
// cols: {bp:'#..',dp:..,...}; lab: {bp:'98',...}
function vsvg(type,side,cols,lab,o={}){const t=T[type]||T.sedan,{S,g,ws}=shapes(t),W=400,H=154,mir=side==='p';
 const tx=x=>mir?W-x:x;
 let s=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"${o.w?` width="${o.w}" height="${Math.round(o.w*H/W)}"`:''} font-family="Arial, sans-serif">`;
 if(o.bg)s+=`<rect width="${W}" height="${H}" fill="#fff"/>`;
 const poly=(pts,fill,st,sw)=>`<polygon points="${P(pts.map(p=>[tx(p[0]),p[1]]))}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 S.forEach(e=>{s+=poly(e.pts,(cols&&cols[e.k])||NOCOL,'#2b3038',1.1)});
 g.forEach(p=>s+=poly(p,'#cfd8e1','#2b3038',1));s+=poly(ws,'#b9c6d3','#2b3038',.8);
 // nadkola i koła
 [t.wf,t.wr].forEach(x=>{const cx=tx(x),cy=G-t.wr_;s+=`<circle cx="${cx}" cy="${cy}" r="${t.wr_+6}" fill="#ffffff" stroke="#2b3038" stroke-width="1.1"/><circle cx="${cx}" cy="${cy}" r="${t.wr_}" fill="#2f343b"/><circle cx="${cx}" cy="${cy}" r="${t.wr_*.6}" fill="#aeb6bf" stroke="#ffffff" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${t.wr_*.18}" fill="#59616b"/>`});
 // klamki, lusterko, lampy
 const dh=(x)=>s+=`<rect x="${tx(x)-(mir?10:0)}" y="${t.belt+8}" width="10" height="3" rx="1.5" fill="#4a525c"/>`;
 if(t.doors===2)dh(t.D-26);else{dh(t.B-24);dh(t.D-20)}
 const m=[t.cw[0]+12,t.belt-4];s+=poly([[m[0],m[1]],[m[0]+14,m[1]-2],[m[0]+12,m[1]+7],[m[0]-2,m[1]+7]],'#9aa3ad','#2b3038',.8);
 s+=poly([[t.f[0]+3,t.f[1]-8],[t.hf[0]+16,t.hf[1]+8],[t.hf[0]+18,t.hf[1]+14],[t.f[0]+5,t.f[1]-3]],'#fff6c8','#2b3038',.8);
 s+=poly([[t.r[0]-1,t.r[1]+3],[t.r[0]-10,t.r[1]+5],[t.r[0]-10,t.r[1]+12],[t.r[0]-1,t.r[1]+12]],'#e25b4a','#2b3038',.8);
 // etykiety (wartości)
 if(lab)S.forEach(e=>{if(!lab[e.k]||e.done)return;S.filter(x=>x.k===e.k).forEach(x=>x.done=1);
  const big=e.pts.reduce((a,p)=>a,0);const xs=e.pts.map(p=>p[0]),ys=e.pts.map(p=>p[1]);let cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  if(e.k==='bp'||e.k==='bt'){cy=Math.min(cy,G-t.wr_*2-14)}if(e.k==='da'||e.k==='ma'||e.k==='kt'||e.k==='pr'||e.k==='sl'||e.k==='zp'||e.k==='zt')return;
  const dark=lab['_d_'+e.k];s+=`<rect x="${tx(cx)-16}" y="${cy-8}" width="32" height="15" rx="7.5" fill="#ffffff" fill-opacity=".9" stroke="#2b3038" stroke-width=".6"/><text x="${tx(cx)}" y="${cy+3.5}" font-size="10.5" font-weight="700" fill="#111" text-anchor="middle">${lab[e.k]}</text>`});
 S.forEach(e=>delete e.done);
 if(o.title)s+=`<text x="${mir?W-8:8}" y="12" font-size="11" font-weight="700" fill="#111" text-anchor="${mir?'end':'start'}">${o.title}</text>`;
 return s+'</svg>'}

// ---- sylwetki rastrowe (grafiki z ChatGPT, kolorowane wg mapy elementów) ----
const KEYS=['zp','ma','bp','dp','dt','bt','zt','pr','da','sl','lu','kt'];
const IMG={},CACHE={};
function ld(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function px(i){const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)}
// jeden plik na typ: wartość piksela = nr elementu*4 + poziom szarości (0..3)
const LV=[24,112,205,255];
async function load1(t){const b=await ld('syl_'+t+'.png');if(!b)return;
 const B=px(b),w=B.width,h=B.height,n=w*h,g=new Uint8Array(n),k=new Uint8Array(n),sx=new Float64Array(13),sy=new Float64Array(13),sn=new Float64Array(13);
 for(let p=0;p<n;p++){const c=B.data[p*4],v=c>>2;g[p]=LV[c&3];k[p]=v>12?0:v;if(v&&v<=12){sx[v]+=p%w;sy[v]+=(p/w)|0;sn[v]++}}
 // punkt etykiety: piksel elementu najbliższy środkowi ciężkości
 const cen={};for(let v=1;v<=12;v++){if(!sn[v])continue;const cx=sx[v]/sn[v],cy=sy[v]/sn[v];let best=1e18,bp=null;
  for(let p=0;p<n;p+=3){if(k[p]!==v)continue;const x=p%w,y=(p/w)|0,d=(x-cx)**2+(y-cy)**2;if(d<best){best=d;bp=[x,y]}}cen[KEYS[v-1]]=bp}
 IMG[t]={w,h,g,k,cen}}
const ready=Promise.all(Object.keys(T).map(load1)).then(()=>{try{window.dispatchEvent(new Event('syl-ready'))}catch(e){}});
function hex(c){c=String(c||'').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const v=parseInt(c,16);return isNaN(v)?null:[v>>16&255,v>>8&255,v&255]}
function paint(t,side,cols){const D=IMG[t],key=t+side+JSON.stringify(cols||{});if(CACHE[key])return CACHE[key];
 const{w,h,g,k}=D,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),o=x.createImageData(w,h),d=o.data,cc=[null];
 KEYS.forEach(kk=>cc.push(hex(cols&&cols[kk])));const mir=side==='p';
 for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const p=y*w+xx,q=(y*w+(mir?w-1-xx:xx))*4,v=g[p],col=cc[k[p]];
  if(col){d[q]=col[0]*v/255;d[q+1]=col[1]*v/255;d[q+2]=col[2]*v/255}else{d[q]=d[q+1]=d[q+2]=v}d[q+3]=255}
 x.putImageData(o,0,0);const u=c.toDataURL('image/png');const ks=Object.keys(CACHE);if(ks.length>24)delete CACHE[ks[0]];return CACHE[key]=u}
const LABK=['bp','dp','dt','bt'];
function svg(type,side,cols,lab,o={}){type=T[type]?type:'sedan';const D=IMG[type];if(!D)return vsvg(type,side,cols,lab,o);
 const W=D.w,TH=34,H=D.h+TH,mir=side==='p',tx=x=>mir?W-1-x:x;
 let s=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"${o.w?` width="${o.w}" height="${Math.round(o.w*H/W)}"`:''} font-family="Arial, sans-serif">`;
 s+=`<rect width="${W}" height="${H}" fill="#fff"/>`;
 s+=`<image x="0" y="${TH}" width="${W}" height="${D.h}" href="${paint(type,side,cols)}" xlink:href="${paint(type,side,cols)}"/>`;
 if(lab)LABK.forEach(kk=>{const v=lab[kk],p=D.cen[kk];if(!v||!p)return;const cx=tx(p[0]),cy=p[1]+TH,pw=Math.max(64,String(v).length*15+20);
  s+=`<rect x="${cx-pw/2}" y="${cy-16}" width="${pw}" height="32" rx="16" fill="#ffffff" fill-opacity=".92" stroke="#2b3038" stroke-width="1.4"/><text x="${cx}" y="${cy+8}" font-size="23" font-weight="700" fill="#111" text-anchor="middle">${v}</text>`});
 if(o.title)s+=`<text x="${mir?W-14:14}" y="26" font-size="24" font-weight="700" fill="#111" text-anchor="${mir?'end':'start'}">${o.title}</text>`;
 return s+'</svg>'}
// rozpoznanie typu nadwozia z tekstu (NexPTG „Typ”, model)
function guess(txt){txt=String(txt||'').toLowerCase();
 if(/van|bus|transit|sprinter|crafter|ducato|boxer|jumper|master|vito|trafic|vivaro|kangoo|berlingo|partner|caddy|dostaw/.test(txt))return 'van';
 if(/suv|crossover|terenow|4x4|jeep|x[1-7]\b|q[2-8]\b|tiguan|kuga|rav4|sportage|tucson|qashqai/.test(txt))return 'suv';
 if(/kombi|estate|touring|avant|variant|sw\b|wagon|tourer|sportbreak/.test(txt))return 'kombi';
 if(/hatch|liftback|3d|5d/.test(txt))return 'hatch';
 if(/coup|cabrio|kabriolet/.test(txt))return 'coupe';
 if(/sedan|limuzyna|saloon/.test(txt))return 'sedan';return ''}
window.SYL={T,svg,vsvg,guess,ready,types:Object.keys(T)}})();
