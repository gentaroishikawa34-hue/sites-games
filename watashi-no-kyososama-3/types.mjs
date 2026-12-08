// Descriptions and wardrobe are independent from the hidden recognition rules.
export const types = [
 ['普通の人','私服','誰かが椅子を用意したので、ひとまず座っています。','#e4ddcb','plain'],
 ['凡人教祖','普段着と名札','信者は「どこにでもいそうなところが、他にない」と言います。','#b6b7a2','tag'],
 ['カリスマ教祖','赤いマントと宝石','振り返るたび、後ろにいた人まで拍手を浴びます。','#b83d46','gem'],
 ['神秘教祖','紫衣と水晶玉','返事に迷った間まで、信者の速記には残ります。','#715387','orb'],
 ['金満教祖','金鎖と腕時計','会計係は先生の腕を見るたび、時刻より時価が気になります。','#bc903a','chain'],
 ['貧乏教祖','継ぎ当ての上着','擦り切れた袖に感動する人は多く、繕ってくれる人は一人です。','#886b55','patch'],
 ['インチキ教祖','縞の上着とお守り','本人の種明かしまで、信者には芸のうちです。','#b55281','charm'],
 ['大衆教祖','法被とたすき','商店街では先生の名前より、いつもの注文が通ります。','#417789','sash'],
 ['孤高の教祖','黒衣と一本杖','ひとり分の足跡に、あとから解説板が立ちます。','#333448','staff'],
 ['アイドル教祖','舞台衣装とマイク','咳払いにもアンコールがかかります。','#c75792','mic'],
 ['謎の教祖','紋章入りのフード','知り合いが増えるほど、素性をめぐる説も増えます。','#4c526d','sigil'],
 ['清貧教祖','麻の衣と木の数珠','信者が見習ったのは質素さでした。専用の通販誌が出ました。','#ac976b','beads'],
 ['黄金教祖','金衣と冠','照明係は眩しいのが先生か衣装か知っています。','#d39b27','crown'],
 ['忘れられた教祖','色褪せた上着','古い会報の宛先に、いまも本人だけが住んでいます。','#87918b','faded'],
 ['裸の王様','式典の王冠とマント','採寸に来た仕立屋だけが、本当の寸法を知っています。','#9d4859','royal'],
 ['聖人','白い衣と光輪','後光を取り付けた電気屋にも、丁寧に頭を下げます。','#f5edda','ring'],
 ['現人神','祭礼衣装と放射光','式典の最前列で、本人が進行表を読み直しています。','#886645','sun'],
 ['絶対教祖','儀礼用の冠と笏','通達の末尾には先生の名。先生の机にも一部届きます。','#565381','scepter'],
 ['宇宙教祖','星図の衣と惑星飾り','夜空を見上げただけで、観測班が徹夜を決めました。','#304370','planet'],
 ['伝説の凡人','いつもの私服と大後光','国中が知る顔なのに、証明写真にはいつもの人が写ります。','#a69a75','ordinary']
].map(([name,outfit,description,color,prop],id)=>({id,name,outfit,description,color,prop}));

// Decimal logs keep all BigInts representable, even beyond the Number range.
function magnitude(n) {
 const str=String(n), lead=str.slice(0,12);
 return Math.log10(Number(lead)||1)+str.length-lead.length;
}
export function recognize(s) {
 if(s.month<3)return 0;
 const f=magnitude(s.f), money=magnitude(s.m)-5;
 const [ch,my,su]=[s.c,s.y,s.s].map(magnitude);
 // Compare the three meters to their common floor as their absolute scales grow.
 const floor=Math.max(0,Math.min(ch,my,su)-1.15);
 const c=ch-floor,y=my-floor,d=su-floor;
 const wealth=money-Math.max(0,.67*(f-1),Math.max(ch,my,su)-2);
 if(f>=7&&Math.max(ch,my,su)<1.04)return 19;
 if(c>1.68&&y>1.68&&Math.abs(c-y)<.6)return 16;
 if(y>2.04&&y>Math.max(c,d)+.32)return 18;
 if(f>4&&c>1.48&&wealth>1.45)return 17;
 if(wealth>.88&&d>1.48)return 14;
 if(y>1.4&&d>1.42)return 10;
 if(y>1.4&&wealth<-.56)return 11;
 if(c>1.36&&wealth>.8)return 12;
 if(y>1.42&&f<1.19)return 8;
 if(y>1.48&&d<.90)return 15;
 if(c>1.38&&f>2.4)return 9;
 if(f<.65)return 13;
 if(d>1.38)return 6;
 if(y>1.36)return 3;
 if(c>1.32)return 2;
 if(wealth>.75)return 4;
 if(wealth<-.55&&money<.35)return 5;
 if(f>2.55&&d<.96)return 7;
 return 1;
}
export function restoreTypes(s) {
 if(!s.discovered){s.discovered={0:0};s.guruType=recognize(s);s.discovered[s.guruType]=s.month;s.discovered[0]=0;}
 return s;
}
export function judge(s){
 const next=recognize(s);
 if(next===s.guruType){delete s.candidate;return null;}
 if(s.candidate?.type!==next){s.candidate={type:next,month:s.month};return null;}
 if(s.month<=s.candidate.month)return null;
 const first=!(next in s.discovered);
 s.guruType=next;s.discovered[next]??=s.month;delete s.candidate;
 return {id:next,first};
}
