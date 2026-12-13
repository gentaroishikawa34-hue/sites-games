// Local font bytes stay in this origin's IndexedDB. Project JSON stores only the identifier.
export const isLocal=id=>typeof id==='string' && /^Local_[0-9a-f]{64}$/.test(id);
let database;
function openDB(){
 if(!database)database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('fudekotoba-user-fonts',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('fonts',{keyPath:'id'});
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 }).catch(error=>{database=null;throw error});
 return database;
}
async function transact(mode,operation){
 const db=await openDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('fonts',mode),request=operation(tx.objectStore('fonts'));
  tx.oncomplete=()=>resolve(request.result);
  tx.onabort=tx.onerror=()=>reject(tx.error||new Error('端末のフォント保存領域を開けません。'));
 });
}
export function glyphChecker(buffer){
 const v=new DataView(buffer),u16=p=>v.getUint16(p),u32=p=>v.getUint32(p);
 const tables=u16(4);let cmap;
 for(let i=0;i<tables;i++){const p=12+i*16;if(u32(p)===0x636d6170)cmap=u32(p+8)}
 if(cmap===undefined)throw Error('文字対応表を読み込めません。');
 const checks=[];
 for(let i=0;i<u16(cmap+2);i++){
  const entry=cmap+4+i*8,platform=u16(entry),encoding=u16(entry+2);
  if(platform!==0 && !(platform===3&&[1,10].includes(encoding)))continue;
  const p=cmap+u32(entry+4),fmt=u16(p);
  if(fmt===12){const groups=u32(p+12);checks.push(cp=>{
    let l=0,r=groups;while(l<r){const m=(l+r)>>>1,b=p+16+m*12;if(cp>u32(b+4))l=m+1;else r=m}
    const b=p+16+l*12;return l<groups && cp>=u32(b)&&u32(b+8)+cp-u32(b)>0;
  })}
  if(fmt===4){const n=u16(p+6)/2,end=p+14,start=end+2*n+2,delta=start+2*n,offset=delta+2*n;
   checks.push(cp=>{if(cp>=65535)return false;let l=0,r=n;while(l<r){let m=(l+r)>>>1;if(cp>u16(end+m*2))l=m+1;else r=m}
    if(l===n||cp<u16(start+2*l))return false;const q=offset+2*l,o=u16(q),d=u16(delta+2*l);
    if(!o)return ((cp+d)&65535)!==0;const glyph=u16(q+o+2*(cp-u16(start+2*l)));return glyph!==0&&((glyph+d)&65535)!==0;
   })}
 }
 if(!checks.length)throw Error('日本語Unicode対応のTTFまたはOTFを選んでください。');
 return ch=>checks.some(check=>check(ch.codePointAt(0)));
}
const loaded=new Map();
async function activate(record){
 const supports=glyphChecker(record.bytes);
 const face=await new FontFace(record.id,record.bytes).load();
 document.fonts.add(face);return supports;
}
export async function installFont(file){
 const bytes=await file.arrayBuffer(),hash=await crypto.subtle.digest('SHA-256',bytes);
 const id='Local_'+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
 const record={id,label:file.name.replace(/\.(ttf|otf)$/i,''),bytes};
 const supports=await activate(record);
 await transact('readwrite',store=>store.put(record));loaded.set(id,Promise.resolve(supports));return {id,label:record.label};
}
export async function checkLocal(id,text){
 if(!loaded.has(id))loaded.set(id,transact('readonly',store=>store.get(id)).then(record=>{
  if(!record)throw Error('「書体」から元のフォントファイルを選んでください。');return activate(record)
 }).catch(error=>{loaded.delete(id);throw error}));
 const supports=await loaded.get(id);
 const miss=[...new Set(Array.from(text.replace(/\s/g,'')))].filter(ch=>!supports(ch));
 if(miss.length)throw Error('この書体にない文字：'+miss.join(''));
}
