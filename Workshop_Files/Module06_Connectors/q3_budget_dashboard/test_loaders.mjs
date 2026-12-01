import fs from 'fs';
// minimal XML DOM shim
class El{constructor(n,a,p){this.tagName=n;this.localName=n.includes(':')?n.split(':')[1]:n;this.attrs=a;this.children=[];this.text='';this.parent=p}
 getAttribute(k){return this.attrs[k]??null} get attributes(){return Object.entries(this.attrs).map(([k,v])=>({localName:k.includes(':')?k.split(':')[1]:k,value:v}))}
 getElementsByTagName(){const o=[];const w=e=>{for(const c of e.children){o.push(c);w(c)}};w(this);return o}
 get textContent(){return this.text+this.children.map(c=>c.textContent).join('')}}
const ent=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
globalThis.DOMParser=class{parseFromString(s){const root=new El('#doc',{},null);let cur=root;const re=/<(\/?)([\w:]+)([^>]*?)(\/?)>|([^<]+)/g;let m;
 s=s.replace(/<\?[^>]*\?>/g,'');
 while((m=re.exec(s))){if(m[5]){cur.text+=ent(m[5]);continue}if(m[1]){cur=cur.parent;continue}const a={};m[3].replace(/([\w:]+)="([^"]*)"/g,(_,k,v)=>{a[k]=ent(v)});const e=new El(m[2],a,cur);cur.children.push(e);if(!m[4])cur=e}
 return {documentElement:root.children[0]}}};
const html=fs.readFileSync(new URL('./index.html', import.meta.url),'utf8');
const s0=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const L={},C={};globalThis.dash={loader:(id,o)=>L[id]=o,calc:(id,o)=>C[id]=o};
eval(s0);
const b64=fs.readFileSync(new URL('../../../GoogleDrive_Lab_Pack/Drive_Content/04_Budget/Q3_Budget_Draft_v2.xlsx', import.meta.url)).toString('base64');
const answer={content:[{type:'resource',resource:{uri:'x',mimeType:'app',blob:b64}}]};
const cats=await L.categories.fn({answer,items:[answer],args:{fileId:'x'}});
const deps=await L.departments.fn({answer,items:[answer],args:{fileId:'x'}});
console.log(cats.data,deps.data,cats.meta);
const fin=L.financials.fn({answer:{fileContent:"Quarter,Revenue,Cost\\_of\\_Goods  \nQ1 2025,4500000,1  \nQ2 2025,5200000,1  \nQ3 2025,6100000,1  \nQ4 2025,7800000,1  ",title:'x'},items:[]});
console.log(fin.data);
console.log(C.kpi.fn(cats.data,deps.data));
console.log(C.budget_vs_rev.fn(cats.data,fin.data));
