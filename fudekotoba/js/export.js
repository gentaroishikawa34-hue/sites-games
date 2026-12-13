import {render} from './engine.js';
export function download(blob,name){if(!blob)throw Error('画像を書き出せませんでした。サイズを下げてください。');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
async function phys(blob,dpi){
 const bytes=new Uint8Array(await blob.arrayBuffer()),chunk=new Uint8Array(21),view=new DataView(chunk.buffer);view.setUint32(0,9);chunk.set([112,72,89,115],4);view.setUint32(8,Math.round(dpi/.0254));view.setUint32(12,Math.round(dpi/.0254));chunk[16]=1;let crc=-1;for(const byte of chunk.slice(4,17)){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}view.setUint32(17,(crc^-1)>>>0);
 const parts=[bytes.slice(0,8)],src=new DataView(bytes.buffer);for(let i=8;i<bytes.length;){let end=i+12+src.getUint32(i),tag=String.fromCharCode(...bytes.slice(i+4,i+8));if(tag!=='pHYs')parts.push(bytes.slice(i,end));if(tag==='IHDR')parts.push(chunk);i=end}return new Blob(parts,{type:'image/png'})
}
export async function output(state,opt,progress,returnFile=false){
 const w=opt.w,h=opt.h;if(!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<1||w*h>48000000||Math.max(w,h)>16384)throw Error('幅・高さを見直してください。上限は各16,384px、合計4,800万画素です。');
 let c=document.createElement('canvas');try{c.width=w;c.height=h;let s=structuredClone(state);const binary=opt.format==='白黒二値化PNG',jpeg=opt.format==='JPEG';
 if(opt.format==='背景透過PNG'||(binary&&opt.clear))s.bg='透過';if(jpeg&&s.bg==='透過')s.bg='白';
 if(binary&&!opt.keep){s.dry=0;s.stampDry=0;Object.values(s.edits).forEach(e=>e.dry=0)}
 await render(c,s,{asyncDraw:true,progress});let g=c.getContext('2d',{willReadFrequently:true});
 if(binary||opt.mirror){for(let y=0;y<h;y+=64){let data=g.getImageData(0,y,w,Math.min(64,h-y)),d=data.data,temp=binary&&opt.clean?new Uint8Array(w*(data.height+2)):null;
 if(binary){let from=Math.max(y-1,0),to=Math.min(y+data.height+1,h),raw=temp?g.getImageData(0,from,w,to-from).data:d;
 const bit=i=>(255-(255-(raw[i]*.2126+raw[i+1]*.7152+raw[i+2]*.0722))*raw[i+3]/255)<opt.threshold;
 if(temp)for(let j=0;j<to-from;j++)for(let x=0;x<w;x++)temp[(j+from-y+1)*w+x]=bit((j*w+x)*4);
 for(let j=0;j<data.height;j++)for(let x=0;x<w;x++){let i=(j*w+x)*4,t=(j+1)*w+x,ink=temp?temp[t]:bit(i);if(ink&&temp&&!((x&&temp[t-1])||(x<w-1&&temp[t+1])||temp[t-w]||temp[t+w]))ink=0;let v=(Boolean(ink)!==Boolean(opt.invert))?0:255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=opt.clear&&!ink?0:255}}
 if(opt.mirror)for(let j=0;j<data.height;j++)for(let x=0;x<Math.floor(w/2);x++){let i=(j*w+x)*4,k=(j*w+w-1-x)*4;for(let t=0;t<4;t++){let tmp=d[i+t];d[i+t]=d[k+t];d[k+t]=tmp}}g.putImageData(data,0,y)}}
 let blob=await new Promise(resolve=>c.toBlob(resolve,jpeg?'image/jpeg':'image/png',.95));if(!blob)throw Error('メモリ不足です。画像サイズを小さくしてください。');if(opt.print&&!jpeg)blob=await phys(blob,opt.dpi);const name='筆ことば_'+s.text.trim().replace(/[^ぁ-ゖァ-ヺ一-龯a-zA-Z0-9々ー]/g,'').slice(0,14)+(jpeg?'.jpg':'.png');if(returnFile)return {blob,name};download(blob,name)
 }finally{c.width=c.height=1}
}
