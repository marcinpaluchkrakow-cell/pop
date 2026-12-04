/* Odczyt raportu PDF z miernika NexPTG (offline, pdf.js) */
(function(){
const DEF={ext:[70,166,301,501],int:[40,91,151,351]};
const CLS=[
 {k:'n0',n:'wyłączony / brak',c:'#c3cad3',dark:1},
 {k:'n1',n:'za cienka warstwa',c:'#e9df28',dark:1},
 {k:'n2',n:'oryginalna',c:'#55d37a',dark:1},
 {k:'n3',n:'druga warstwa',c:'#deb50a',dark:1},
 {k:'n4',n:'cienka szpachla',c:'#ec4a08'},
 {k:'n5',n:'gruba szpachla',c:'#af0025'}];
let lib=null;
const CDN='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
const addScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Brak biblioteki PDF (pierwsze użycie wymaga internetu)'));document.head.appendChild(s)});
// pdf.js z CDN (zapamiętany przez service worker – potem działa offline); parser w głównym wątku
function loadLib(){if(lib)return lib;lib=(async()=>{if(!window.pdfjsLib)await addScript(CDN+'pdf.min.js');if(!window.pdfjsWorker)await addScript(CDN+'pdf.worker.min.js');
 pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.worker.min.js';return pdfjsLib})().catch(e=>{lib=null;throw e});return lib}
const toBytes=d=>{if(d instanceof ArrayBuffer)return new Uint8Array(d);const s=atob(String(d).split(',')[1]);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const num=s=>{s=String(s).trim();if(s==='∞')return Infinity;if(!/^\d+([.,]\d+)?$/.test(s))return null;return Number(s.replace(',','.'))};
const near=(a,b,t)=>Math.abs(a-b)<=t;
const SECS=['LEWA STRONA','PRAWA STRONA','GÓRA','TYŁ','PRZÓD','KOMORA SILNIKA','BAGAŻNIK'];

async function parse(data){const L=await loadLib();const pdf=await L.getDocument({data:toBytes(data),isEvalSupported:false}).promise;
 const R={veh:{},info:{},ext:[],int:[],thr:{ext:DEF.ext.slice(),int:DEF.int.slice()},pages:pdf.numPages};
 for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p);const tc=await pg.getTextContent();
  const it=tc.items.filter(t=>t.str&&t.str.trim()).map(t=>({x:t.transform[4],y:t.transform[5],s:t.str.trim()}));
  const has=re=>it.some(i=>re.test(i.s));
  // dane ogólne i pojazd (etykieta, wartość w tej samej linii lub pod spodem)
  const lab=(name,below)=>{const l=it.find(i=>i.s===name);if(!l)return '';
   const c=below?it.filter(i=>near(i.x,l.x,4)&&i.y<l.y-2&&i.y>l.y-26).sort((a,b)=>b.y-a.y)[0]:it.filter(i=>near(i.y,l.y,2)&&i.x>l.x+20).sort((a,b)=>a.x-b.x)[0];
   const v=c?c.s:'';return v==='-'?'':v};
  if(has(/^DANE POJAZDU$/)){[['typ','Typ'],['marka','Marka'],['model','Model'],['vin','VIN'],['rok','Rok produkcji'],['rej','Nr rej.'],['paliwo','Rodzaj paliwa'],['poj','Pojemność silnika [ccm]']].forEach(([k,n])=>{const v=lab(n);if(v)R.veh[k]=v})}
  if(has(/^DANE OGÓLNE$/)){[['nazwa','Nazwa raportu'],['data','Data odczytu'],['sn','Numer seryjny'],['jedn','Jednostka miary']].forEach(([k,n])=>{const v=lab(n,1);if(v)R.info[k]=v})}
  // progi z wykresów
  if(has(/^WYKRESY$/)){const hz=it.filter(i=>/^POMIARY (ZEWNĘTRZNE|WEWNĘTRZNE)$/.test(i.s)).sort((a,b)=>b.y-a.y);
   hz.forEach((h,ix)=>{const lo=hz[ix+1]?hz[ix+1].y:-1;const v=it.filter(i=>i.x<80&&i.y<h.y&&i.y>lo&&num(i.s)!=null).map(i=>num(i.s)).sort((a,b)=>a-b);
    if(v.length>=4)R.thr[/ZEWN/.test(h.s)?'ext':'int']=v.slice(0,4)})}
  // tabele pomiarów
  const heads=it.filter(i=>i.s==='Podłoże');if(!heads.length)continue;
  const inner=has(/Wew\. elementy/i);
  const secs=it.filter(i=>SECS.includes(i.s));
  heads.forEach((h,hi)=>{const nextH=heads.filter(x=>x.y<h.y-5).sort((a,b)=>b.y-a.y)[0];const lo=nextH?nextH.y:-1;
   const col=n=>{const c=it.find(i=>i.s===n&&near(i.y,h.y,3));return c?c.x:null};const mx=col('Minimum'),Mx=col('Maksimum'),av=col('Średnia');if(av==null)return;
   const sec=secs.filter(s=>s.y>h.y).sort((a,b)=>a.y-b.y)[0];
   it.filter(i=>near(i.x,h.x,4)&&i.y<h.y-4&&i.y>lo+12).forEach(r=>{
    const nm=it.filter(i=>i.x<h.x-5&&near(i.y,r.y,8)&&!SECS.includes(i.s)).sort((a,b)=>b.y-a.y).map(i=>i.s).join(' ').replace(/\s+/g,' ').trim();if(!nm)return;
    const cell=x=>{const c=it.find(i=>x!=null&&near(i.x,x,4)&&near(i.y,r.y,2));return c?num(c.s):null};
    const vs=it.filter(i=>i.x>av+25&&near(i.y,r.y,12));
    const row=f=>vs.filter(f).sort((a,b)=>a.x-b.x).map(i=>num(i.s));
    const top=row(i=>i.y>r.y+2),bot=row(i=>i.y<r.y-2),mid=row(i=>near(i.y,r.y,2));
    const vals=(mid.length?mid:top.concat(bot)).filter(v=>v!=null);
    const e={sec:sec?sec.s:'',name:nm,sub:r.s==='-'?'':r.s,min:cell(mx),max:cell(Mx),avg:cell(av),vals};
    if(e.max==null&&!vals.length)return;
    (inner?R.int:R.ext).push(e)})})}
 return R}

function cls(v,thr){if(v==null||!isFinite(v))return v===Infinity?5:0;let i=0;while(i<4&&v>=thr[i])i++;return i+1}
function elCls(e,R,inner){const t=(R&&R.thr&&R.thr[inner?'int':'ext'])||DEF[inner?'int':'ext'];const m=e.max!=null?e.max:(e.vals.length?Math.max(...e.vals):null);return cls(m,t)}
function ranges(R,inner){const t=(R&&R.thr&&R.thr[inner?'int':'ext'])||DEF[inner?'int':'ext'];
 return[`< ${t[0]}`,`${t[0]}–${t[1]-1}`,`${t[1]}–${t[2]-1}`,`${t[2]}–${t[3]-1}`,`≥ ${t[3]}`]}
// nazwa elementu NexPTG -> klucz schematu nadwozia
function key(n){n=n.toLowerCase();const s=/lew/.test(n)?'l':/praw/.test(n)?'p':'';const fr=/przed/.test(n),rr=/tyl|tył/.test(n);
 if(/błotnik|blotnik/.test(n)&&s)return(rr&&!fr?'bt':'bp')+s;
 if(/drzwi/.test(n)&&s)return(rr&&!fr?'dt':'dp')+s;
 if(/słupek|slupek/.test(n)&&s)return 'sl'+s;
 if(/próg|prog/.test(n)&&s)return 'pr'+s;
 if(/lusterk/.test(n)&&s)return 'lu'+s;
 if(/zderzak/.test(n))return rr?'zt':'zp';
 if(/pokrywa silnika|maska/.test(n))return 'ma';
 if(/dach/.test(n))return 'da';
 if(/pokrywa bagażnika|bagażnika|klapa|drzwi tylne/.test(n))return 'kt';
 return ''}
function merge(list){const R={veh:{},info:{},ext:[],int:[],thr:null,files:0};list.filter(Boolean).forEach(x=>{R.files++;Object.assign(R.veh,x.veh);Object.assign(R.info,x.info);if(!R.thr)R.thr=x.thr;
 x.ext.forEach(e=>{const i=R.ext.findIndex(y=>y.name===e.name);if(i>=0)R.ext[i]=e;else R.ext.push(e)});x.int.forEach(e=>{const i=R.int.findIndex(y=>y.name===e.name);if(i>=0)R.int[i]=e;else R.int.push(e)})});
 if(!R.thr)R.thr={ext:DEF.ext.slice(),int:DEF.int.slice()};return R}
window.NEX={CDN,parse,cls,elCls,ranges,key,merge,CLS,loadLib}})();
