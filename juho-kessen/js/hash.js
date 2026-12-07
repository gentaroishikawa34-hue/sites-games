export function normalize(text) {
  const value=text.normalize('NFC').trim();
  if(!value || [...value].length>200) throw Error('呪文は1〜200文字で入力してください。');
  return value;
}
export async function hashBytes(domain,bytes){
  const prefix=new TextEncoder().encode(domain+'\0');
  const data=new Uint8Array(prefix.length+bytes.length);
  data.set(prefix);data.set(bytes,prefix.length);
  return new Uint8Array(await crypto.subtle.digest('SHA-256',data));
}
export async function inscription(text,mode){
  const word=normalize(text);
  const bytes=await hashBytes('JUHO_V1_'+mode,new TextEncoder().encode(word));
  return {word,bytes,hex:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()};
}
