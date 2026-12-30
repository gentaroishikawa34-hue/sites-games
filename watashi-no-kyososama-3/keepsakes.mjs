// A gift belongs to one playthrough. Its acquisition month is stored with the game.
export const gifts = [
  {id:'bulletin', name:'会報・創刊号', sender:'広報係より', hint:'最初の活動を終える', note:'の一言が、さっそく一面を飾りました。先生が目を通すころには、もう増刷です。', earned:s=>s.month>=1},
  {id:'chair', name:'先生のパイプ椅子', sender:'会場係より', hint:'信者が20人に達する', note:'立って話すのも大変でしょう、と椅子が一脚届きました。裏にはもう「先生専用」とあります。', earned:s=>s.f>=20n},
  {id:'cup', name:'おそろいの湯のみ', sender:'お茶当番より', hint:'信者が100人に達する', note:'先生がいつも飲んでいるお茶、という触れ込みです。中身は近所のスーパーの特売品です。', earned:s=>s.f>=100n},
  {id:'cake', name:'一周年のカステラ', sender:'台所の信者一同より', hint:'教団が一周年を迎える', note:'一切れだけ厚いのが、先生の分です。切り分けた人は「たまたまですよ」と言いました。', earned:s=>s.month>=12},
  {id:'cushion', name:'金の座布団', sender:'千人目の信者より', hint:'信者が1,000人に達する', note:'千人の前に置かれた、ふかふかの特等席。先生はまず、洗濯表示を確かめました。', earned:s=>s.f>=1000n},
  {id:'ribbon', name:'式典の紅いリボン', sender:'実行委員会より', hint:'大型プロジェクトを初めて完成させる', note:'初めての式典で切ったリボン。先生はハサミを返すタイミングを、最後まで逃しました。', earned:s=>Object.values(s.projectCounts||{}).some(n=>n>0)}
];

export function collectGifts(s) {
  s.gifts ??= {};
  const found = gifts.filter(gift => !(gift.id in s.gifts) && gift.earned(s));
  for (const gift of found) s.gifts[gift.id] = s.month;
  return found.map(gift => gift.id);
}

// Older records can prove some past milestones even after the follower count dropped.
// A null date means the original month is unknown. Do not replay past celebrations.
export function restoreGifts(s) {
  if (s.gifts && typeof s.gifts === 'object' && !Array.isArray(s.gifts)) return s;
  s.gifts = {};
  const ranks = ['f-0','f-1','f-2','f-3','f-4','f-5','f-6','f-7'];
  for (const gift of gifts) if (gift.earned(s)) s.gifts[gift.id] = null;
  for (const [i,id] of ['chair','cup','cushion'].entries()) {
    if (ranks.slice(i).some(rank=>s.achievements?.[rank])) s.gifts[id] = null;
  }
  if ('bulletin' in s.gifts) s.gifts.bulletin = 1;
  if ('cake' in s.gifts) s.gifts.cake = 12;
  return s;
}
