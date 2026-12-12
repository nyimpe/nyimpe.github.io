const guides = [
  {
    author: '푸른모자', opening: 2,
    title: '입구 먹점이, 첫 박자만 피하세요',
    body: '문 열자마자 별이 쏟아져요. 책장 뒤에 숨었다가 두 번째에 별비를 쓰세요.',
    reply: '첫 박자에 숨었는데 먹물 한 방울 날아옴. 이 글 이제 안 됩니다.',
  },
  {
    author: '밤샘사서', opening: 0,
    title: '수정합니다. 숨지 말고 들어가자마자 별비!',
    body: '저 녀석 이제 먹물부터 튀겨요. 한 방울은 그냥 맞고 첫 박자에 끝내세요.',
    reply: '제가 별비 쓰는 순간 책 속으로 쏙 들어가던데요? 진짜로 글 읽는 거 아님?',
  },
  {
    author: '세번째별', opening: 1,
    title: '첫 수는 불씨로 떠보세요. 별비는 맨 끝에',
    body: '입구에서 책 속으로 숨더라고요. 가볍게 불씨부터 써요. 두 번째에 피하고 마지막에 별비!',
    reply: '잠깐만요. 저 책갈피, 아까 게시판 옆에서 봤어요.',
  },
];

const byId = id => document.getElementById(id);
const moves = [...document.querySelectorAll('#duel [data-move]')];
const fight = byId('fight');
const spells = ['별비', '먹물', '숨기'];
const magic = ['별비', '불씨', '숨기'];
const order = first => [first, (first + 1) % 3, (first + 2) % 3];
const describe = (first, names) => order(first).map(i => names[i]).join(' → ');
let page = 0;
let first = 0;
let cleared = false;

function showHealth(ink, hero) {
  byId('ink-hp').textContent = '체력 ' + ink + ' / 6';
  byId('hero-hp').textContent = '체력 ' + hero + ' / 6';
}

function prepare(message) {
  cleared = false;
  const guide = guides[page];
  byId('byline').textContent = '공략 ' + (page + 1) + ' · ' + guide.author;
  byId('subject').textContent = guide.title;
  byId('post').textContent = guide.body;
  byId('progress').textContent = '폐기한 공략 ' + page + ' / 3';
  byId('hero-order').textContent = describe(guide.opening, magic);
  byId('ink-order').textContent = describe(first, spells);
  moves.forEach((button, i) => {
    button.disabled = false;
    button.setAttribute('aria-pressed', String(i === first));
  });
  showHealth(6, 6);
  byId('events').replaceChildren();
  byId('batch').hidden = true;
  byId('comment').hidden = true;
  byId('verdict').textContent = message;
  fight.textContent = '재대결';
}

function duel(opening, rival) {
  const mine = order(opening);
  const theirs = order(rival);
  const log = [];
  let ink = 6;
  let hero = 6;
  for (let i = 0; i < 3 && ink && hero; i++) {
    const a = mine[i];
    const b = theirs[i];
    let result = '피해 없음';
    if (a !== 2 && b !== 2) {
      ink = Math.max(0, ink - (b === 0 ? 6 : 1));
      hero = Math.max(0, hero - (a === 0 ? 6 : 1));
      result = '남은 체력 ' + ink + ' 대 ' + hero;
    }
    log.push(spells[a] + ' 대 ' + magic[b] + ' · ' + result);
  }
  return { ink, hero, log };
}

function play() {
  const guide = guides[page];
  const { ink, hero, log } = duel(first, guide.opening);
  byId('events').replaceChildren(...log.map(line => {
    const turn = document.createElement('li');
    turn.textContent = line;
    return turn;
  }));
  showHealth(ink, hero);
  let wins = 0;
  let draws = 0;
  for (const { opening } of guides) {
    const count = guide.opening === opening ? 8 : 2;
    const result = duel(first, opening);
    if (result.hero === 0 && result.ink > 0) wins += count;
    else if ((result.hero > 0) === (result.ink > 0)) draws += count;
  }
  byId('batch').textContent = '10분 운용 결과 · ' + wins + '승 ' + draws + '무 ' + (12 - wins - draws) + '패 · 잉크 +' + wins;
  byId('batch').hidden = false;
  cleared = wins >= 8;
  if (!cleared) {
    byId('verdict').textContent = ink === 0 && hero > 0
      ? '패배. 용사의 별비가 오는 박자에 숨을 수 있을까?'
      : '무승부. 서로 같은 행동을 골랐다. 첫 행동을 바꿔 보자.';
    return;
  }
  const promoted = page === guides.length - 1;
  moves.forEach(button => { button.disabled = true; });
  byId('progress').textContent = '폐기한 공략 ' + (page + 1) + ' / 3';
  byId('verdict').textContent = promoted
    ? '1층 보스 승격! 이제 던전 지도에 먹점이의 이름이 뜬다.'
    : '먹점이 승리! 공략이 폐기되고 새 댓글이 달렸다.';
  byId('comment').textContent = '↳ ' + guide.reply;
  byId('comment').hidden = false;
  fight.textContent = promoted ? '다시 도전' : '새 공략 읽기';
}

function restart() {
  first = 0;
  page = 0;
  prepare('용사가 공략대로 움직인다. 첫 행동을 고르고 재대결을 눌러 보자.');
}

moves.forEach((button, i) => button.addEventListener('click', () => {
  first = i;
  prepare('먹점이가 ' + spells[first] + '부터 시작한다.');
}));
fight.addEventListener('click', () => {
  if (!cleared) return play();
  if (page === guides.length - 1) return restart();
  page++;
  prepare('새 공략이 올라왔다. 용사의 첫 행동이 바뀌었다.');
  byId('duel').scrollIntoView({ block: 'nearest' });
  moves[first].focus();
});
byId('restart').addEventListener('click', restart);
restart();
