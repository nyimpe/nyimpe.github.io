const timetable = document.querySelector('#timetable');
const pickup = timetable.querySelector('#pickup');
const minute = timetable.querySelector('#arrival');
const text = (field, value) => {
  timetable.querySelector('[data-field="' + field + '"]').textContent = value;
};

function preview() {
  const ride = Number(pickup.value);
  const trip = Number(minute.value);
  let planks = 0;
  let opened = 0;
  let letters = 0;
  let load = 0;

  for (let n = 1; n <= trip; n++) {
    // Only an already open footbridge can carry this round's mail.
    if (opened) letters++;
    const passenger = n === ride;
    const millWorking = ride > 0 && n > ride;
    load = (passenger ? 9 : 12) + (millWorking ? 2 : 0);
    planks += load;
    if (!opened && planks >= 24) {
      planks -= 24;
      opened = n * 5;
    }
  }

  const onSite = ride > 0 && trip >= ride;
  timetable.classList.toggle('working', onSite);
  timetable.classList.toggle('connected', opened > 0);
  timetable.classList.toggle('delivered', letters > 0);
  text('bridge', opened ? opened + '분 완공' : planks + ' / 24장');
  text('stock', planks + '장');
  text('mail', letters + '통');
  const note = [trip + '편에서 판자 ' + load + '장을 얻었다.'];
  if (ride === trip) note.push('나루가 도착했다. 다음 편부터 자투리 두 장을 더 쓴다.');
  else if (onSite) note.push('나루가 자투리로 만든 두 장이 포함됐다.');
  else note.push('나루는 잣숲역에서 기다린다.');
  if (!opened) note.push('다리를 놓으려면 ' + (24 - planks) + '장이 더 필요하다.');
  else if (!letters) note.push('다리에 판자 24장을 썼다. 다음 편부터 우편배달을 시작한다.');
  else if (letters >= 3 && planks >= 51) {
    note.push('우체국을 열 수 있다. 짓고 나면 판자 ' + (planks - 51) + '장이 남는다.');
  } else note.push('이번 편에도 편지 한 통이 강을 건넜다.');
  text('entry', note.join(' '));
}

timetable.addEventListener('change', preview);
window.addEventListener('pageshow', preview);
preview();
