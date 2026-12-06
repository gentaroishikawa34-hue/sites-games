export function randomBelow(n){const limit=2**32-(2**32%n),word=new Uint32Array(1);do{crypto.getRandomValues(word)}while(word[0]>=limit);return word[0]%n}
export function shuffled(){const deck=Array.from({length:22},(_,i)=>i);for(let i=deck.length-1;i>0;i--){const j=randomBelow(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}return deck}
