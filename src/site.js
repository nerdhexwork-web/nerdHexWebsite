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
        l.querySelector('.won').textContent = done ? 'Badge earned: ' + l.dataset.badge : '';
      }
    };
    const save = () => { try { localStorage.setItem(key, JSON.stringify(boxes.filter(b => b.checked).map(b => b.id))) } catch {} draw() };
    boxes.forEach(b => b.addEventListener('change', save));
    const reset = g.querySelector('.reset');
    let armed = false;
    reset.addEventListener('click', () => {
      if (!armed) { armed = true; reset.textContent = 'Sure? Tap again'; return }
      armed = false; reset.textContent = 'Reset score';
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

  // Instagram's in-app browser on Android cannot show PDFs, so it gets the web page of the guide.
  if (/Android/.test(navigator.userAgent) && /Instagram/.test(navigator.userAgent))
    for (const c of document.querySelectorAll('.card')) {
      c.href = c.dataset.page; c.querySelector('.open').textContent = 'Open the docs';
      document.querySelectorAll('#ask .go').forEach(a => a.textContent = a.textContent.replace('PDF', 'docs'));
    }
  // First click on a video: ask for a like and follow. It is a request, never a lock,
  // because Meta's spam policy bans pages that require engagement before showing content.
  const ask = document.getElementById('ask');
  if (ask && ask.showModal) {
    const get = k => { try { return localStorage.getItem(k) } catch { return null } };
    const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} };
    let seen = get('nhw:asked');
    const step = n => { ask.querySelector('.s1').hidden = n !== 1; ask.querySelector('.s2').hidden = n !== 2 };
    const open = (href, n) => { ask.querySelectorAll('.go').forEach(a => a.href = href); step(n); if (!ask.open) ask.showModal() };
    for (const c of document.querySelectorAll('.card')) c.addEventListener('click', e => {
      if (seen || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      ask.querySelector('.ig').href = c.dataset.ig;
      open(c.getAttribute('href'), 1);
    });
    const finish = () => { seen = '1'; set('nhw:asked', '1'); set('nhw:next', null) };
    ask.querySelector('.ig').addEventListener('click', () => {
      const next = ask.querySelector('.go').getAttribute('href');
      seen = '1'; set('nhw:asked', '1'); set('nhw:next', next);
      setTimeout(() => step(2), 300);
    });
    ask.querySelectorAll('.go').forEach(a => a.addEventListener('click', () => { finish(); ask.close() }));
    ask.addEventListener('click', e => { if (e.target === ask) ask.close() });
    ask.addEventListener('close', () => set('nhw:next', null));
    // Some in-app browsers open Instagram in this same tab: greet them when they come back.
    const next = get('nhw:next');
    if (next && [...document.querySelectorAll('.card')].some(c => c.getAttribute('href') === next)) open(next, 2);
  }
}
