const shop = document.querySelector('.shop');
const seats = [...shop.querySelectorAll('.seats button')];
const recipes = [...shop.querySelectorAll('#recipes button')];
const names = ['버터', '소금이', '깨'];
const plate = shop.querySelector('.bun');
const memo = shop.querySelector('#memo');
const storageKey = 'catnap-bakery:v1';
const interval = 10000;
const numberIn = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
const label = i => recipes[i].querySelector('span').textContent;
const savedNotice = () => {
  shop.parentElement.querySelector('#save-info').textContent = '브라우저에서 저장을 사용할 수 없어 이번 방문 동안만 모을 수 있어요.';
};

function readShop() {
  try {
    const s = JSON.parse(localStorage.getItem(storageKey));
    if (s && numberIn(s.seat, 3) && numberIn(s.cat, 3)
        && Array.isArray(s.found) && new Set(s.found).size === s.found.length
        && s.found.every(i => numberIn(i, 9))
        && Number.isSafeInteger(s.since) && s.since > 0 && s.since <= Date.now()
        && (s.last === null || s.found.includes(s.last))) return s;
  } catch {
    savedNotice();
  }
  return { seat: 0, cat: 0, found: [], last: null, since: Date.now() };
}

const state = readShop();
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    savedNotice();
  }
}

function render() {
  const { seat, cat, found, last } = state;
  // Keep the baker next to its matching bread until the next nap.
  const ready = last !== null && Math.floor(last / 3) === seat;
  const sleeping = ready ? last % 3 : cat;
  shop.dataset.seat = seat;
  shop.dataset.cat = sleeping;
  seats.forEach((button, i) => button.setAttribute('aria-pressed', String(seat === i)));
  const cats = seat === 2 ? [sleeping, (sleeping + 1) % 3].sort() : [sleeping];
  shop.querySelector('#sleeping').textContent = cats.map(i => names[i]).join(' · ') + '의 낮잠';
  plate.hidden = !ready;
  if (ready) {
    plate.src = recipes[last].querySelector('img').src;
    shop.querySelector('#plated').textContent = label(last) + (last >= 6 ? ' 뜯어빵' : '');
  } else {
    shop.querySelector('#plated').textContent = '반죽이 부푸는 중';
  }
  for (const [i, button] of recipes.entries()) {
    button.disabled = !found.includes(i);
    button.classList.toggle('latest', i === last);
  }
  const count = shop.querySelector('#count');
  const total = found.length + ' / 9';
  if (count.textContent !== total) count.textContent = total;
  shop.querySelector('#gift').hidden = found.length !== 9;
}

function bake(turns) {
  // Three turns at any bed exhaust all variants, even after a long absence.
  const previous = state.found.length;
  const base = state.seat * 3;
  for (let i = 0; i < Math.min(turns, 3); i++) {
    const index = base + (state.cat + i) % 3;
    if (!state.found.includes(index)) state.found.push(index);
  }
  state.cat = (state.cat + turns) % 3;
  state.last = base + (state.cat + 2) % 3;
  save();
  render();
  if (previous < 9 && state.found.length === 9) {
    memo.textContent = '마감 사진이 도착했어요! 아래에서 열어 보세요.';
  } else if (state.found.length > previous) {
    memo.textContent = turns > 1
      ? '그동안 처음 보는 빵이 ' + (state.found.length - previous) + '가지 생겼어요. 빵을 눌러 일지를 읽어 보세요.'
      : recipes[state.last].dataset.note;
  }
}

function settle(now) {
  const turns = Math.floor((now - state.since) / interval);
  if (turns > 0) {
    state.since += turns * interval;
    bake(turns);
  }
}

function tick() {
  const now = Date.now();
  settle(now);
  const seconds = Math.min(10, Math.ceil((state.since + interval - now) / 1000));
  shop.querySelector('#timer').textContent = seconds + '초 후 완성';
  shop.querySelector('progress').value = 10 - seconds;
}

seats.forEach((button, i) => button.addEventListener('click', () => {
  settle(Date.now());
  state.seat = i;
  save();
  render();
}));
shop.querySelector('#wake').addEventListener('click', () => {
  state.since = Date.now();
  bake(1);
  tick();
});
recipes.forEach(button => button.addEventListener('click', () => {
  memo.textContent = button.dataset.note;
}));

const purr = shop.querySelector('#purr');
let quiet;
shop.querySelector('#pat').addEventListener('click', () => {
  clearTimeout(quiet);
  purr.hidden = false;
  purr.textContent = state.seat === 2 ? '골골 ♡ 골골' : ['고로롱 ♡', '새근새근', '꾸르릉 ♡'][shop.dataset.cat];
  shop.classList.add('purring');
  quiet = setTimeout(() => {
    shop.classList.remove('purring');
    purr.hidden = true;
  }, 1500);
});

render();
if (state.last !== null) memo.textContent = recipes[state.last].dataset.note;
tick();
save();
window.addEventListener('pageshow', tick);
document.addEventListener('visibilitychange', tick);
setInterval(() => { if (!document.hidden) tick(); }, 1000);
