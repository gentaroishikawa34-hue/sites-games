export const axes = ['行動・意志','内省・精神性','愛情・人間関係','安定・秩序','変化・変容','自由・可能性','執着・束縛','不安・葛藤','希望・回復','完成・達成'];
const short = ['行動','内省','つながり','安定','変化','自由','執着','迷い','希望','実り'];
const titles=['意志が形になるとき','静けさの中の答え','結び直す縁','足場を整えるとき','変わり目に立つ','未知への一歩','結び目をほどく','霧の中の道標','希望に水を注ぐ','実りを受け取る'];
const opposites=[[3,5],[4,3],[0,1],[5,6],[7,8]];
const links=[[0,1],[2,3],[4,0],[0,5],[6,7],[8,9],[5,9]];
const readings={
 '共鳴':'同じ力を重ねるほど、その働きが強まりすぎる場面にも気づけます。',
 '補完':'片方で足りない視点をもう片方が補い、選べる応じ方が増えます。',
 '対立':'同時には満たしにくい二つの基準です。どこまでなら両立するかが焦点です。',
 '葛藤':'期待とためらいが別々の方向を指しています。ためらいにも理由がありそうです。',
 '停滞':'急ぐ動きに待つ力が重なります。何を待てば再開できるかが焦点です。',
 '発展':'最初の働きで用意した足場を、次の一歩に使える並びです。',
 '転換':'これまでと同じ方法を続けるより、扱う順序を変える余地があります。',
 '解放':'繰り返していた形に例外を作ることで、選び直す余地が生まれます。',
 '回復':'張りつめた部分を休めることで、先に残したいものが見えそうです。',
 '統合':'異なる働きを一つの形にまとめる段階として読めます。'};
function ranked(a){return a.map((v,i)=>i).sort((i,j)=>a[j]-a[i]||i-j)}
export function relationship(db,a,b){
 const x=db.attributes[a],y=db.attributes[b];
 const [u]=ranked(x),[v]=ranked(y);
 const specific=db.combinations.find(([i,j])=>(+i===a&&+j===b)||(+i===b&&+j===a));
 if(specific)return {type:specific[2],text:+specific[0]===a?specific[3]:specific[4],strength:9};
 const diff=x.reduce((s,n,i)=>s+Math.abs(n-y[i]),0);
 const rules=[
 [x[6]>=4&&y[5]>=3,'解放'],[x[7]>=3&&y[8]>=4,'回復'],[y[9]>=4&&x[9]<4,'統合'],
 [x[0]>=3&&y[0]<=1&&y[1]>=4,'停滞'],[opposites.some(([i,j])=>x[i]>=4&&y[j]>=4||x[j]>=4&&y[i]>=4),'対立'],
 [x[7]+y[7]>=6,'葛藤'],[u===v||diff<=9,'共鳴'],[y[4]-x[4]>=2,'転換'],[y[0]-x[0]>=2||y[9]-x[9]>=2,'発展']];
 const type=rules.find(([match])=>match)?.[1]||'補完';
 return {type,text:'「'+short[u]+'」を起点に、次の札では「'+short[v]+'」が前面に出ます。'+readings[type],strength:Math.min(8,2+diff/7)};
}
const arcs=[
 ['停滞から前進へ',c=>5-c[0],c=>c[0]],['安定から変化へ',c=>c[3],c=>c[4]],
 ['葛藤から調和へ',c=>c[7],c=>(c[2]+c[3])/2],['執着から解放へ',c=>c[6],c=>c[5]],['不安から希望へ',c=>c[7],c=>c[8]],
 ['成長から完成へ',c=>c[0],c=>c[9]],['完成から新たな始まりへ',c=>c[9],c=>c[5]],
 ['混乱から自己理解へ',c=>c[7],c=>c[1]],['行動から内省へ',c=>c[0],c=>c[1]],['安定の継続',c=>c[3],c=>c[3]]];
export function interpret(db,ids,topic){
 const C=ids.map(i=>db.cards[i]),A=ids.map(i=>db.attributes[i]),P=db.positions;
 const role=i=>P[i][0]+'の「'+C[i].name+'」', line=i=>db.interpretations[ids[i]][i]+'。';
 const scores=axes.map((_,k)=>A.reduce((s,row,i)=>s+row[k]*P[i][2],0));
 const top=ranked(scores).slice(0,3), themes=top.map(i=>axes[i]);
 const tension=opposites.find(([i,j])=>top.includes(i)&&top.includes(j));
 const title=tension?short[tension[0]]+'と'+short[tension[1]]+'のあいだで':titles[top[0]];
 const pair=(a,b)=>relationship(db,ids[a],ids[b]);
 const relations=links.map(([a,b],i)=>({a,b,...pair(a,b),label:role(a)+' × '+role(b),context:[
 '現状に重なる課題として読むと、','目標とその奥の動機を照らすと、','以前の経験が今に残すものとして、','今から次の局面へ目を移すと、','自分の姿勢を外の条件に重ねると、','期待している姿と行き先を比べると、','次の一歩が結ぶ先として、'][i]}));
 const timeIds=[4,0,5,9];
 const arc=arcs.map(([name,start,end])=>({name,score:1.2*start(A[4])+start(A[0])+end(A[5])+1.2*end(A[9])})).sort((a,b)=>b.score-a.score)[0].name;
 const timeline=timeIds.map(i=>role(i)+'では、'+line(i)).join('')+'この四つを通して読むと、「'+arc+'」という流れが浮かびます。';
 const profiles=[
 ['自由と安定の葛藤',Math.max(A[2][5]+A[3][3],A[2][3]+A[3][5])+A[8][7]*.25],
 ['自立と依存の葛藤',Math.max(A[6][5]+A[8][6],A[6][6]+A[8][5])],
 ['変化への期待と恐れ',A[2][4]+Math.max(A[3][7],A[8][7])],['行動と感情のずれ',A[2][0]+A[3][7]],
 ['理想と現実の距離',A[8][8]+A[6][3]],['意識と無意識の一致',Math.max(...A[2].map((v,i)=>Math.min(v,A[3][i])*2))],
 ['意識と無意識の食い違い',Math.min(10,A[2].reduce((s,v,i)=>s+Math.abs(v-A[3][i]),0)/2.7)]];
 const psych=profiles.sort((a,b)=>b[1]-a[1])[0][0];
 const psyche=role(2)+'が示す表向きの目標に対して、'+role(3)+'には「'+C[3].meaning+'」という動機が重なります。'+relations[1].text+'そこに'+role(6)+'の姿勢と'+role(8)+'の期待を重ねると、「'+psych+'」が問いとして残ります。';
 const focus=db.themes[topic], hinge=pair(1,9);
 const strain=t=>['対立','葛藤','停滞'].includes(t);
 const bridge=strain(relations[0].type)&&!strain(hinge.type)?'最初に足を止めた要素を、次の段階では支えとして使い直す読みです。':!strain(relations[0].type)&&strain(hinge.type)?'目先では両立して見える二つも、行き先を選ぶ段階では優先順位を問われそうです。':relations[0].type===hinge.type?'同じ関係が二度現れます。今の応じ方が、その先でも繰り返されるかに注目できます。':'真ん中の課題は、今までの応じ方から別の応じ方へ移る接点になっています。';
 const triad=role(0)+'に'+role(1)+'が重なると、'+relations[0].text+role(9)+'へ視線を移すと、課題から行き先への関係は「'+hinge.type+'」です。'+hinge.text+bridge;
 const lens=db.lenses[topic];
 const hints=['「'+lens[ranked(A[0])[0]]+'」を思い浮かべると、いまの自分に合う具体例は何でしょう。',C[1].name+'が表す「'+C[1].meaning+'」に気づいたとき、誰に何を確かめたいでしょう。',C[5].name+'から'+C[9].name+'へ向かう間に、一度だけ試して振り返れることは何でしょう。'];
 const intro='今回の相談を「'+focus+'」から見てみましょう。'+role(0)+'の絵では、'+C[0].symbol+'この位置では、'+line(0);
 const issue='そこへ横から作用するのが'+role(1)+'です。'+line(1)+relations[0].text;
 const social=role(6)+'では、'+line(6)+'その姿勢を取り巻く'+role(7)+'では、'+line(7)+relations[4].text+'この相談では「'+lens[ranked(A[7])[0]]+'」が、周囲の状況を確かめる手がかりです。';
 const future='これまでを表す「'+C[4].name+'」から近未来の「'+C[5].name+'」を経て、'+role(9)+'に至る道筋には「'+arc+'」という読みが成り立ちます。'+relations[6].text;
 const close='全体で繰り返されるのは「'+themes.join('」「')+'」です。'+(tension?'とりわけ'+short[tension[0]]+'と'+short[tension[1]]+'の両方を残すには、条件をどこまで動かせるかが手がかりになります。':'一枚ずつでは見えにくいこの重なりを、今日の小さな選択に照らしてみてください。')+hints[0];
 const hard=['対立','葛藤','停滞'].includes(relations[0].type);
 const paragraph=hard?[intro+issue,psyche,social,future+close]:[intro,issue+social,psyche,future+close];
 return {title,themes,paragraph,relations,triad,timeline,psyche,hints,arc,important:[0,1,9],summary:issue+' '+future};
}
