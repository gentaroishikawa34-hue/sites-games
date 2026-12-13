import {isLocal,installFont,checkLocal} from './local-font.js';
import {render,styles} from './engine.js';
import {output,download} from './export.js';
import {defaults,samples,icon,names} from './ui.js';
const $=id=>document.getElementById(id),copy=x=>JSON.parse(JSON.stringify(x)),seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const c=$('workcanvas'),phrase=$('phrase'),sheet=$('sheet'),fields=$('fields'),paper=$('paper'),status=$('status');
const whiteEdition = new URLSearchParams(location.search).get('edition') === 'white';
const draftKey = whiteEdition ? 'fudekotoba.white.v1' : 'fudekotoba.v1';
if (whiteEdition) {
 document.body.classList.add('white-edition');
 document.title = '筆ことば｜白文字・透過PNG制作室';
 document.querySelector('h1').textContent = '白文字の制作室。';
 document.querySelector('.intro p').textContent = '白い筆文字を、背景が透明なPNGに。市松模様はプレビュー用です。';
 const link = $('editionLink');
 link.href = './';
 link.textContent = '通常版を開く';
}
let s=copy(defaults),draft=s.text,advanced=false;
try{let d=JSON.parse(localStorage.getItem(draftKey));if(whiteEdition && !d){d=JSON.parse(localStorage.getItem('fudekotoba.v1'));s.stampOn=false;Object.assign(s,{color:'#ffffff',bg:'透過'});if(d?.state)Object.assign(d.state,{stampOn:false,color:'#ffffff',bg:'透過'})}if(d?.state){s={...s,...d.state};draft=d.draft??s.text;advanced=!!d.advanced}}catch{}

const fontNames={SumihaneJIS1:'墨はね 第一・第二水準',AoyagiReisho:'青柳隷書しも',KouzanGyosho:'衡山毛筆フォント行書',HeavyGyosho:'極太毛筆',PottaOne:'極太丸文字（Potta One）'};
try{const items=JSON.parse(localStorage.getItem('fudekotoba.fontNames')||'{}');for(const [id,label] of Object.entries(items))if(isLocal(id)&&typeof label==='string')fontNames[id]=label}catch{}
function savedFont(name){if(isLocal(name)){fontNames[name]??='端末の毛筆フォント';return name}return Object.hasOwn(fontNames,name)?name:defaults.font}
s.font=savedFont(s.font);if(!Object.hasOwn(styles,s.style))s.style=defaults.style;
let nodes=[],selected=-1,editing=false,loading=0,timer=0,undo=[],redo=[],panel='',coverage,fonts={},busy=false;
const panels=['書体','墨','構図','背景','落款'],icons=['brush','drop','layout','paper','stamp'];
const options={preset:'SNS正方形',w:1080,h:1080,format:'PNG',mmW:20,mmH:20,dpi:600,mirror:false,invert:false,clear:false,clean:true,keep:true,threshold:150};
const sizes={'SNS正方形':[1080,1080],'SNS縦長':[1080,1350],'スマートフォン壁紙':[1080,1920],'横長画像':[1920,1080],'Tシャツ印刷':[4500,5400]};
function persist(){try{localStorage.setItem(draftKey,JSON.stringify({state:s,draft,advanced}))}catch{status.textContent='端末保存の空き容量が不足しています'}}
function history(){undo.push(copy(s));if(undo.length>40)undo.shift();redo=[]}

function changed(){persist();queue();sync()}
function queue(){if(!timer)timer=setTimeout(()=>{timer=0;draw()},40)}
async function fontReady(font,txt){
 if(isLocal(font))return checkLocal(font,txt);
 if(!Object.hasOwn(fontNames,font))throw Error('書体を選び直してください。');
 coverage??=await fetch('./fonts/coverage.json').then(r=>{if(!r.ok)throw Error('書体情報を取得できません。');return r.json()});
 const sourceFont=font==='HeavyGyosho'?'KouzanGyosho':font;
 let miss=[...new Set(Array.from(txt.replace(/\s/g,'')))].filter(ch=>!coverage[sourceFont].some(([a,b])=>ch.codePointAt(0)>=a&&ch.codePointAt(0)<=b));
 if(miss.length)throw Error('この書体にない文字：'+miss.join('')+'。入力を変更してください。');
 // Keep the original family key for saved projects.
 const file=sourceFont==='SumihaneJIS1'?'SumihaneV4.woff2':sourceFont+'.ttf';
 if(!fonts[font])fonts[font]=new FontFace(font,'url("./fonts/'+file+'")').load().then(face=>{document.fonts.add(face);return face}).catch(()=>{delete fonts[font];throw Error('書体を読み込めません。再読み込みをお試しください。')});await fonts[font]
}
function sizePaper(){const stage=paper.parentElement,css=getComputedStyle(stage),w=stage.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),h=stage.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom),dw=Math.min(w,h*s.ratio);paper.style.width=dw+'px';paper.style.height=dw/s.ratio+'px';return [dw,dw/s.ratio]}
async function draw(){let epoch=++loading;try{await fontReady(s.font,s.text+(s.stampOn?s.stampText:''));if(epoch!==loading)return;let [w,h]=sizePaper(),d=Math.min(window.devicePixelRatio||1,1.7);c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));nodes=await render(c,s);if(epoch!==loading)return;outline();status.textContent=editing?'文字を選んで編集':'プレビュー';$('retry').hidden=true;$('save').disabled=false;$('share').disabled=false}catch(e){if(epoch!==loading)return;status.textContent=e.message;$('retry').hidden=false;$('save').disabled=true;$('share').disabled=true;c.getContext('2d').clearRect(0,0,c.width,c.height);nodes=[];outline()}}
function outline(){let n=nodes[selected],el=$('outline');el.hidden=!editing||!n;if(el.hidden)return;Object.assign(el.style,{left:(n.x-n.sz*.5)/c.width*100+'%',top:(n.y-n.sz*.5)/c.height*100+'%',width:n.sz/c.width*100+'%',height:n.sz/c.height*100+'%',transform:'rotate('+n.rot+'rad)'})}
const workSize=$('workSize');
let sizeGesture=false;
if(workSize)workSize.oninput=()=>{
 if(!sizeGesture){history();sizeGesture=true}
 s.textScale=Number(workSize.value)/100;
 changed();
};
if(workSize)workSize.onchange=workSize.onblur=()=>{sizeGesture=false};
function sync(){
 if(workSize){workSize.value=Math.round((s.textScale??1)*100);
 $('workSizeValue').textContent=workSize.value+'%';
 workSize.setAttribute('aria-valuetext',workSize.value+'%')}
 $('manualBreaks').checked=!!s.manualBreaks;$('stampYes').setAttribute('aria-pressed',String(s.stampOn));$('stampNo').setAttribute('aria-pressed',String(!s.stampOn));$('easy').classList.toggle('active',!advanced);$('detail').classList.toggle('active',advanced);$('advanced').hidden=!advanced;$('counter').textContent=Array.from(draft).length+' 文字';$('orientation').textContent=s.vertical?'縦書き':'横書き';$('paperName').textContent=s.bg;c.style.touchAction=editing?'none':'pan-y'}
function btn(label,fn,cls='choice'){let b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=fn;return b}
function append(...els){fields.append(...els)}
function note(t){let p=document.createElement('p');p.className='hint';p.textContent=t;append(p);return p}
function row(label,el){el.setAttribute('aria-label',label);let l=document.createElement('label');l.className='formrow';let sp=document.createElement('span');sp.textContent=label;l.append(sp,el);append(l);return el}
function control(label,key,type='range',choices=null,obj=s,cb=null,min=0,max=1,step=.01,defaultValue=''){
 let el=document.createElement(type==='select'?'select':'input');if(type==='select'){for(let it of choices){let o=document.createElement('option');o.value=Array.isArray(it)?it[0]:it;o.textContent=Array.isArray(it)?it[1]:it;el.append(o)}}else el.type=type;
 if(type==='range'||type==='number'){el.min=min;el.max=max;el.step=step}if(type==='checkbox')el.checked=obj[key];else el.value=obj[key]??defaultValue;if(key==='stampText')el.maxLength=8;
 let recorded=false;el.onfocus=()=>recorded=false;el.onpointerdown=()=>recorded=false;
 el.oninput=()=>{if(obj!==options&&!recorded){history();recorded=true}let val=type==='checkbox'?el.checked:['range','number'].includes(type)?Number(el.value):el.value;if(key==='stampText')val=Array.from(val).slice(0,4).join('');obj[key]=val;if(obj!==options){changed()}cb?.(val)};return row(label,el)
}
function mode(v){advanced=v;if(!v){editing=false;selected=-1}persist();sync();outline()}
function panelOpen(name){if(innerWidth<681&&panels.includes(name))paper.scrollIntoView({block:'start'});panel=name;$('sheetTitle').textContent=name;fields.replaceChildren();if(!sheet.open)sheet.showModal();switch(name){
case '言葉の例':samples.forEach(t=>append(btn(t,()=>{setDraft(t);sheet.close();phrase.focus()})));break;
case '書体':{
 control('筆文字スタイル','style','select',Object.keys(styles).map((key,i)=>[key,key+' — '+names[i]]));
 control('作品の書体','font','select',Object.entries(fontNames),s,()=>panelOpen(name));
 const sample=document.createElement('img');
 sample.src=s.font==='SumihaneJIS1'?'./assets/sumihane-sample.png':s.font==='PottaOne'?'./assets/potta-sample.png':s.font==='HeavyGyosho'?'./assets/heavy-sample.png':s.font==='KouzanGyosho'?'./assets/gyosho-sample.png':'./assets/reisho-sample.png';
 sample.className='font-sample';sample.alt=s.font==='SumihaneJIS1'?'墨はね 第一・第二水準の漢字とかなの見本':s.font==='HeavyGyosho'?'極太毛筆の字形見本。獄、水、炎、露、義、恋':fontNames[s.font]+'の漢字・かな・数字の見本';if(!isLocal(s.font))append(sample);
 if(s.font==='SumihaneJIS1')note('第4版。漢字の線に厚みを加え、かなと大きさを揃えました。JIS第1・第2水準の漢字6,355字に対応。英数字は使えません。');
 const file=document.createElement('input');file.type='file';file.accept='.ttf,.otf';row('端末の毛筆を読み込む',file);
 const guide=note('「玉ねぎ楷書『激』」はZIPを展開し、中のTTFを選んでください。');
 const link=document.createElement('a');link.href='https://booth.pm/ja/items/2929647';link.target='_blank';link.rel='noopener noreferrer';link.textContent='「激」無料版の配布ページ';append(link);
 file.onchange=async()=>{if(!file.files[0])return;file.disabled=true;try{
  const {id,label}=await installFont(file.files[0]);fontNames[id]=label;
  try{localStorage.setItem('fudekotoba.fontNames',JSON.stringify(Object.fromEntries(Object.entries(fontNames).filter(([key])=>isLocal(key)))))}catch{}
  history();s.font=id;changed();if(sheet.open&&panel===name)panelOpen(name);
 }catch(error){guide.textContent=error.message||'フォントを読み込めませんでした。'}finally{file.disabled=false}};
 if(s.font==='HeavyGyosho')note('行書をもとに、筆を押した部分に墨を重ねます。');control('文字の太さ','weight');control('不揃い感','irregular');break;
}
case '墨':control('墨の濃さ','density');control('かすれ','dry');control('にじみ','bleed');control('筆勢','energy');control('墨の飛沫','splash');control('文字色','color','color');break;
case '構図':control('構図','layout','select',['正統派縦書き','自由縦書き','横書き','中央配置','一文字強調','二行構成','三行構成','禅語風','格言ポスター風','自由構図'],s,v=>{if(['横書き','正統派縦書き','自由縦書き','格言ポスター風'].includes(v)){s.vertical=!['横書き','格言ポスター風'].includes(v);changed();panelOpen(name)}});control('縦書き','vertical','checkbox');control('強調する文字','emphasis','text');control('字間','spacing','range',null,s,null,-1,1,.01);control('行間','lineGap','range',null,s,null,-1,1,.01);note('左へ動かすほど間隔が詰まります。文字や行が重なるところまで調整できます。');control('余白','margin');break;
case '背景':control('用紙','bg','select',['白','生成り','和紙','古紙','黒','任意','透過'],s,v=>{if(v==='黒'&&[defaults.color,'#24251f'].includes(s.color))s.color='#faf5e7';if(v!=='黒'&&s.color==='#faf5e7')s.color=defaults.color;changed()});control('任意の背景色','bgColor','color',null,s,()=>{s.bg='任意';fields.querySelector('select').value='任意';changed()});control('文字色','color','color');break;
case '落款':control('落款を表示','stampOn','checkbox');control('印の文字（1〜4文字）','stampText','text');control('印の形','stampShape','select',['正方形','長方形','円形']);control('印文','stampType','select',['朱文印','白文印']);control('枠','stampFrame','checkbox');for(let [l,k] of [['かすれ','stampDry'],['濃さ','stampDensity'],['サイズ','stampSize'],['左右位置','stampX'],['上下位置','stampY']])control(l,k);note(fontNames[s.font]+'を使った印章風の落款です。');break;
case '一文字編集':characterPanel();break;
case 'SNSで共有':sharePanel();break;
case '画像を保存':exportPanel();break;
case '作品データ':append(btn('作品JSONを書き出す',()=>download(new Blob([JSON.stringify({version:1,state:s,draft},null,2)],{type:'application/json'}),'筆ことば.json')));let file=document.createElement('input');file.type='file';file.accept='.json,application/json';row('作品JSONを読み込む',file);file.onchange=async()=>{try{let d=JSON.parse(await file.files[0].text());if(d.version!==1||typeof d.state?.text!=='string'||!d.state.text.trim()||!Number.isFinite(d.state.seed))throw Error();let next={...copy(defaults),...d.state,font:savedFont(d.state.font),style:Object.hasOwn(styles,d.state.style)?d.state.style:defaults.style};if(!Number.isFinite(next.ratio)||next.ratio<=0||!next.edits||typeof next.edits!=='object')throw Error();await fontReady(next.font,next.text);history();s=next;setDraft(typeof d.draft==='string'?d.draft:s.text);selected=-1;changed();sheet.close()}catch{note('作品を読み込めません。筆ことばから保存したJSONを選んでください。')}};note('入力した言葉や作品は、この端末内に保存されます。');break;
case '使い方':note('① 好きな言葉を入力します。Enterまたは「ここで改行」で区切ると、縦書きは次の列、横書きは次の行に移ります。');note('② 落款のあり・なしを選び「筆文字を生成」を押します。「再生成」で、同じ言葉の筆運びや構図が変わります。');if(whiteEdition)note('③ 「画像を保存」でサイズを選び、透過PNGを書き出します。');else note('③ 「画像を保存」で用途と形式を選びます。印章・木札は「印刷サイズ」と「白黒二値化PNG」を選んでください。');note('「こだわり」の一文字編集では、文字をタップして移動でき、二本指で拡大・回転できます。');note('筆ことばは無料の筆文字メーカーです。毛筆文字や手書き風文字への筆文字変換、名言画像作成、格言画像作成、命名書作成、背景透過の筆文字Tシャツづくりに使える筆文字ジェネレーターです。');break}}
for(const [id,enabled] of [['stampYes',true],['stampNo',false]]){
 $(id).onclick=()=>{if(s.stampOn===enabled)return;history();s.stampOn=enabled;changed()}
}
$('share').onclick=()=>panelOpen('SNSで共有');
let previewUrl;
sheet.addEventListener('close',()=>{if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}});
async function sharePanel(){
 const state=copy(s);
 const message=note('共有用の画像を作成しています…');
 try{
  await fontReady(state.font,state.text+(state.stampOn?state.stampText:''));
  const side=state.ratio===1?1080:1350;
  const w=Math.max(1,Math.round(side*Math.min(1,state.ratio)));
  const h=Math.max(1,Math.round(side/Math.max(1,state.ratio)));
  const {blob,name}=await output(state,{w,h,format:'PNG'},null,true);
  if(!sheet.open||!message.isConnected)return;
  const img=document.createElement('img');img.alt='SNSで共有する作品';img.className='share-preview';
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  img.src=previewUrl=URL.createObjectURL(blob);fields.prepend(img);
  let file,data,native=false;
  try{file=new File([blob],name,{type:'image/png'});data={files:[file]};native=!!navigator.share&&!!navigator.canShare?.(data)}catch{}
  const actions=document.createElement('div');actions.className='share-actions';append(actions);
  const save=btn('作品画像を保存',()=>download(blob,name));
  if(native){
   message.textContent='共有先の一覧からInstagramやXを選べます。表示されるアプリは端末によって異なります。';
   const send=btn('共有先を選ぶ',async()=>{
    try{await navigator.share(data)}
    catch(e){if(e.name!=='AbortError')message.textContent='画像を保存して、投稿画面から添付してください。'}
   },'generate');actions.append(send)
  }else message.textContent='作品画像を保存し、InstagramやXの投稿画面で画像を選んでください。';
  actions.append(save);
  const link=document.createElement('a');link.href='https://twitter.com/intent/tweet?text='+encodeURIComponent(state.text);link.target='_blank';link.rel='noopener noreferrer';link.textContent='作品の言葉を入れてXの投稿画面を開く';append(link);
  note('Xの投稿画面を開くリンクを使う場合は、保存した画像を添付してください。')
 }catch(e){message.textContent=e.message||'共有用の画像を作成できませんでした。'}
}
$('manualBreaks').onchange=()=>{
 history();s.manualBreaks=$('manualBreaks').checked;changed();
};
$('insertBreak').onclick=()=>{
 const position=phrase.selectionStart;
 phrase.setRangeText('\n',position,position,'end');
 phrase.focus();phrase.dispatchEvent(new Event('input'));
};
function inputChanged(){
 draft=phrase.value;phrase.setCustomValidity('');
 // Updating only the breaks keeps stroke seeds and per-character edits.
 if(draft!==s.text && draft.trim() && draft.replaceAll('\n','')===s.text.replaceAll('\n','')){
  history();s.text=draft;changed();
 }else{persist();sync()}
}
function setDraft(t){draft=phrase.value=t;persist();sync()}
function generate(useDraft){if(useDraft&&!draft.trim()){phrase.setCustomValidity('言葉を入力してください。');phrase.reportValidity();return}history();if(useDraft&&s.text!==draft){s.text=draft;s.edits={}}s.seed=seed();selected=-1;changed();if(innerWidth<681)c.scrollIntoView({behavior:'smooth',block:'center'})}
function characterPanel(){editing=true;sync();if(selected<0&&nodes.length)selected=0;outline();append(btn('作品上で文字を選ぶ・動かす',()=>sheet.close()));if(selected<0)return;
 let picker=document.createElement('select');nodes.forEach(n=>picker.add(new Option((n.idx+1)+'　'+n.ch,n.idx)));picker.value=selected;picker.onchange=()=>{selected=Number(picker.value);panelOpen(panel)};row('選択文字',picker);
 const e=s.edits[selected]??={};for(const [l,k,min,max,def] of [['左右位置','dx',-.8,.8,0],['上下位置','dy',-.8,.8,0],['大きさ','scale',.25,2.5,1],['回転','rot',-3.14,3.14,0],['太さ','weight',0,1,s.weight],['かすれ','dry',0,1,s.dry],['濃さ','density',0,1,s.density]]){control(l,k,'range',null,e,null,min,max,.01,def)}
 for(const [l,fn] of [['この字を再生成',()=>e.seed=seed()],['最前面へ',()=>e.z=Math.max(0,...nodes.map(n=>n.z))+1],['最背面へ',()=>e.z=Math.min(0,...nodes.map(n=>n.z))-1]])append(btn(l,()=>{history();fn();changed()}));
 append(btn('取り消す',()=>travel(false)),btn('やり直す',()=>travel(true)),btn('編集を終える',()=>{editing=false;selected=-1;sync();outline();sheet.close()}))}
function travel(forward){let from=forward?redo:undo,to=forward?undo:redo;if(!from.length)return;to.push(copy(s));s=from.pop();selected=-1;setDraft(s.text);changed();draw().then(()=>{if(sheet.open)panelOpen(panel)})}
function exportPanel(){const update=()=>{if(sizes[options.preset])[options.w,options.h]=sizes[options.preset];if(options.preset==='印刷サイズ'){options.w=Math.round(options.mmW/25.4*options.dpi);options.h=Math.round(options.mmH/25.4*options.dpi)}if(options.w>0&&options.h>0){s.ratio=options.w/options.h;changed()}let out=$('dimensions');if(out)out.textContent=options.w+' × '+options.h+' px'};
 control('用途・サイズ','preset','select',[...Object.keys(sizes),'カスタム','印刷サイズ'],options,()=>{update();panelOpen(panel)});
 if(options.preset==='カスタム'){control('幅（px）','w','number',null,options,update,1,16384,1);control('高さ（px）','h','number',null,options,update,1,16384,1)}
 if(options.preset==='印刷サイズ'){control('幅（mm）','mmW','number',null,options,update,.1,2000,.1);control('高さ（mm）','mmH','number',null,options,update,.1,2000,.1);control('解像度（dpi）','dpi','select',[300,600],options,update)}
 if(whiteEdition)note(s.bg==='透過'?'保存形式：背景透過PNG':'保存形式：背景付きPNG');else control('形式','format','select',['PNG','JPEG','背景透過PNG','白黒二値化PNG'],options,()=>panelOpen(panel));if(options.format==='白黒二値化PNG'){control('二値化しきい値','threshold','range',null,options,null,1,255,1);for(const [l,k] of [['背景を透過','clear'],['白黒反転','invert'],['微小ノイズを除去','clean'],['かすれを保持','keep']])control(l,k,'checkbox',null,options)}
 control('左右反転','mirror','checkbox',null,options);let n=note('');n.id='dimensions';update();let b=btn('画像を書き出す',async()=>{if(busy)return;busy=b.disabled=true;try{await fontReady(s.font,s.text+(s.stampOn?s.stampText:''));await output(s,{...options,print:options.preset==='印刷サイズ'},p=>b.textContent='描画中 '+Math.round(p*100)+'%');b.textContent='もう一度書き出す';n.textContent='書き出しました。'}catch(e){n.textContent=e.message+' サイズを小さくして再度お試しください。';b.textContent='再試行'}finally{busy=b.disabled=false}},'generate');append(b)}
const pointers=new Map();let gesture;
function pt(e){let r=c.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
function measure(){let [a,b]=[...pointers.values()];if(!b)return {...a,dist:1,angle:0};let dx=(b.x-a.x)*c.width,dy=(b.y-a.y)*c.height;return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)}}
function anchor(){gesture={...measure(),e:{...s.edits[selected]}}}
c.onpointerdown=e=>{if(!editing||pointers.size>1)return;let p=pt(e);if(!pointers.size){let hit=[...nodes].sort((a,b)=>b.z-a.z).find(n=>Math.abs(n.x-p.x*c.width)<n.sz*.6&&Math.abs(n.y-p.y*c.height)<n.sz*.6);if(!hit)return;selected=hit.idx;s.edits[selected]??={};history();outline()}pointers.set(e.pointerId,p);c.setPointerCapture(e.pointerId);anchor()};
c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,pt(e));let p=measure(),orig=gesture.e,ed=s.edits[selected];ed.dx=(orig.dx||0)+p.x-gesture.x;ed.dy=(orig.dy||0)+p.y-gesture.y;if(pointers.size===2){ed.scale=Math.max(.2,Math.min(3,(orig.scale||1)*p.dist/Math.max(1,gesture.dist)));ed.rot=(orig.rot||0)+p.angle-gesture.angle}queue()};
c.onpointerup=c.onpointercancel=e=>{if(!pointers.delete(e.pointerId))return;if(pointers.size)anchor();persist();queue()};
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));panels.forEach((t,i)=>{let b=btn('',()=>panelOpen(t),'');b.innerHTML='<i>'+icon(icons[i])+'</i>'+t;$('tools').append(b)});
$('advanced').append(btn('一文字編集',()=>panelOpen('一文字編集')),btn('取り消す',()=>travel(false)),btn('やり直す',()=>travel(true)));
$('guide').onclick=()=>panelOpen('使い方');$('studio').onclick=()=>phrase.focus();$('close').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet&&!(e.clientX>=sheet.getBoundingClientRect().left&&e.clientX<=sheet.getBoundingClientRect().right&&e.clientY>=sheet.getBoundingClientRect().top&&e.clientY<=sheet.getBoundingClientRect().bottom))sheet.close()};
$('expand').onclick=()=>{document.querySelector('.art').classList.toggle('full');queue()};$('easy').onclick=()=>mode(false);$('detail').onclick=()=>mode(true);$('retry').onclick=()=>{coverage=null;draw()};$('regen').onclick=()=>generate(false);$('generate').onclick=()=>generate(true);$('save').onclick=()=>panelOpen('画像を保存');$('data').onclick=()=>panelOpen('作品データ');$('more').onclick=()=>panelOpen('言葉の例');document.querySelectorAll('.samples button:not(#more)').forEach(b=>b.onclick=()=>setDraft(b.textContent));phrase.value=draft;phrase.oninput=inputChanged;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.art.full'))$('expand').click()});
sync();draw();new ResizeObserver(queue).observe(paper.parentElement);if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

