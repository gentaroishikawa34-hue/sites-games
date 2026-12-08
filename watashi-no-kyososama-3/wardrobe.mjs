import {types} from './types.mjs';
const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const diamond=(x,y,r,color)=>path(`M${x} ${y-r}l${r} ${r} -${r} ${r} -${r} -${r}z`,color);
const gold='#eac268',ivory='#fbf0c4';
const beads=(color)=>Array.from({length:9},(_,i)=>dot(147+3*i,178+7*Math.sin(i*Math.PI/8),1.8,color)).join('');
const crown=path('M140 108l-3-12 11 5 9-13 7 12 12-7-3 15z',gold)+diamond(157,103,3,'#a64851');
const props={
 plain:'',tag:path('M164 181h10v6h-10z',ivory),
 gem:diamond(160,184,5,'#cd4c49'),orb:dot(192,205,10,'#ada2db')+dot(189,201,2,'white')+path('M184 216h16l-3-4h-10z',gold),
 chain:beads(gold),patch:path('M146 191l8 2-1 8-8-2z','#bd9f77')+path('M148 193l4 5m-5-1 5-3','none'),
 charm:path('M162 179l9 2-2 12-9-2z','#f4bd80')+diamond(165,186,2,'#a64b4e'),
 sash:path('M146 176l6-4 25 30-6 3z','#f7e5b4'),
 staff:path('M188 216l7-54q6-6 7 1l-4 3-7 51z','#826347'),
 mic:path('M184 207l9-16 3 2-9 17z','#444957')+dot(195,188,5.5,'#bbb8bf'),
 sigil:diamond(159,188,8,'#a6a0bc')+diamond(159,188,4,'#4a405a'),
 beads:beads('#856142'),crown,faded:path('M145 181l7 2-4 3zm18 14l8-3-2 4z','#c3c5b4'),
 royal:crown+beads(gold),ring:'',sun:diamond(160,186,6,gold),
 scepter:crown+path('M188 214l4-45 3 1-4 44z',gold)+diamond(194,166,6,ivory),
 planet:dot(190,201,7,'#cea478')+'<ellipse cx="190" cy="201" rx="12" ry="3" fill="none" stroke="#e2c588" transform="rotate(-25 190 201)"/>',
 ordinary:''
};
const svg=(content,layer)=>`<svg class="costume ${layer}" width="320" height="280" viewBox="0 0 320 280" aria-hidden="true"><g stroke="#453746" stroke-width="1.15" stroke-linejoin="round">${content}</g></svg>`;
export function wardrobe(id,stage){
 const {prop,color}=types[id]||types[0], plain=['plain','tag','ordinary'].includes(prop);
 const count=Math.min(10,stage+1),before=[],after=[];
 if(stage>=6){before.push(path('M115 243v-68q0-14 12-15v-15q33-32 66 0v15q12 1 12 15v68z',stage>7?'#c29648':'#93694e'),path('M123 236v-58q0-11 10-11v-14q26-25 54 0v14q10 0 10 11v58z','#845963'));}
 if(stage>1||['ordinary','ring','sun','planet'].includes(prop)){
 const r=prop==='ordinary'?68:40+2*stage;
 before.push(`<circle cx="159" cy="145" r="${r}" fill="none" stroke="${gold}" stroke-width="${2+stage/3}"/>`);
 for(let i=0;i<(stage+4)*2;i++){const a=i*Math.PI/(stage+4);before.push(diamond(159+(r+7)*Math.sin(a),145+(r+7)*Math.cos(a),2+stage/4,gold));}
 }
 if(prop==='sigil')before.push(path('M127 170q-12-43 9-59 31-21 49 14l9 50-19 16-31-5z',color));
 if(!plain){
 const cape=['gem','royal','sun','crown','scepter','orb','staff','sigil','planet'].includes(prop);
 if(cape)before.push(path('M144 171q14 5 30 0l21 67q-32-9-64 0z',color));
 after.push(path('M148 173q11 7 22 0l8 12-5 4-3-5 4 20q-16 5-31 0l3-20-3 5-5-3z',color));
 if(stage>1)after.push(path('M145 200q15 5 28 0v3q-12 5-29 0z',gold));
 if(prop==='planet'||prop==='mic'||stage>=5)for(let i=0;i<count;i++)after.push(diamond(149+(i*11)%19,187+(i*7)%12,1.4,ivory));
 }
 after.push(prop==='orb'&&stage<2?beads('#ae86bc'):props[prop]||'');
 if(prop==='orb'&&stage>=4)after.push(props.staff);
 if(prop==='ring')before.push('<ellipse cx="158" cy="98" rx="28" ry="6" fill="none" stroke="#ffe29a" stroke-width="3"/>');
 if(prop==='chain'&&stage>=2)after.push(dot(183,202,3.3,gold)+dot(183,202,1.7,ivory));
 if(prop==='chain'&&stage>=6)after.push(crown);
 if(stage>2&&!plain)after.push(diamond(148,179,2.3,gold),diamond(171,179,2.3,gold));
 return {back:svg(before.join(''),'behind'),front:svg(after.join(''),'over')};
}
