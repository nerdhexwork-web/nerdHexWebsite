{
  // Mission progress stays in the visitor's own browser.
  for (const g of document.querySelectorAll('[data-guide]')) {
    const key = 'nhw:' + g.dataset.guide, boxes = [...g.querySelectorAll('.m input')];
    if (!boxes.length) continue;
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key)) || [] } catch {}
    boxes.forEach(b => b.checked = saved.includes(b.id));
    const total = boxes.reduce((s, b) => s + +b.dataset.xp, 0), fmt = n => n.toLocaleString('en-IN');
    const levels = [...g.querySelectorAll('.level')], ranks = [...g.querySelectorAll('.ranks li')];
    const draw = () => {
      const xp = boxes.reduce((s, b) => s + (b.checked ? +b.dataset.xp : 0), 0);
      const rank = ranks.filter(r => +r.dataset.from <= xp).pop();
      ranks.forEach(r => r.classList.toggle('is', r === rank));
      g.querySelector('.now-xp').textContent = fmt(xp) + ' XP';
      g.querySelector('.now-rank').textContent = rank ? rank.dataset.name : '';
      g.querySelector('.track i').style.width = xp / total * 100 + '%';
      let current = false;
      for (const l of levels) {
        const done = [...l.querySelectorAll('.m input')].every(b => b.checked);
        const cell = g.querySelector('.comb a[href="#' + l.id + '"]');
        l.classList.toggle('done', done); cell.classList.toggle('done', done);
        cell.classList.toggle('now', !done && !current);
        if (!done) current = true;
        l.querySelector('.won').textContent = done ? 'Badge mil gaya: ' + l.dataset.badge : '';
      }
    };
    const save = () => { try { localStorage.setItem(key, JSON.stringify(boxes.filter(b => b.checked).map(b => b.id))) } catch {} draw() };
    boxes.forEach(b => b.addEventListener('change', save));
    const reset = g.querySelector('.reset');
    let armed = false;
    reset.addEventListener('click', () => {
      if (!armed) { armed = true; reset.textContent = 'Pakka? Dobara tap karo'; return }
      armed = false; reset.textContent = 'Score zero karo';
      boxes.forEach(b => b.checked = false); save();
    });
    draw();
  }
  const find = document.getElementById('find');
  if (find) find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase();
    let n = 0;
    for (const li of document.querySelectorAll('.cards li')) n += !(li.hidden = !li.dataset.q.includes(q));
    document.getElementById('none').hidden = n > 0;
  });
}
