// node build.mjs  ->  docs/ (the website) and preview.html (whole site in one file)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const root = import.meta.dirname, rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const site = JSON.parse(rd('site.json')), css = rd('src/style.css'), js = rd('src/site.js');
const ver = createHash('sha1').update(css + js).digest('hex').slice(0, 8); // new address when they change, so phones never mix old and new
const guides = fs.readdirSync(path.join(root, 'content')).filter(f => /^[^_].*\.json$/.test(f))
  .map(f => JSON.parse(rd('content/' + f))).sort((a, b) => b.date.localeCompare(a.date));

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
const icons = {
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  signal: '<path d="M12 13v8M8.5 21h7M8.2 14.8a5 5 0 0 1 0-7.1M15.8 7.7a5 5 0 0 1 0 7.1M5.3 17.7a9 9 0 0 1 0-12.9M18.7 4.8a9 9 0 0 1 0 12.9"/><circle cx="12" cy="11.2" r="1.5"/>',
  terminal: '<path d="M3 4.5h18v15H3zM7 9l3.2 3L7 15M12.5 15.5H17"/>',
  shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6zM8.4 12l2.6 2.6 4.8-5"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  flag: '<path d="M5.5 22V3M5.5 4h13l-3 4.5 3 4.5h-13"/>',
  play: '<path d="M6 2.5h12v19H6zM10.3 8.8v6.4l5-3.2z"/>',
  chat: '<path d="M3 4h18v13H11l-5 4v-4H3zM7.5 9h9M7.5 12.5h5.5"/>',
  book: '<path d="M12 6c-2.2-1.6-5-2-9-2v14c4 0 6.8.4 9 2 2.2-1.6 5-2 9-2V4c-4 0-6.8.4-9 2zM12 6v14"/>'
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[n] || icons.book}</svg>`;
const levelsOf = g => g.blocks.find(b => b.type === 'levels');
const comb = (g, link) => {
  const cells = levelsOf(g).levels.map((l, i) => {
    const row = Math.floor(i / 3), first = i % 3 === 0;
    const at = first ? ` style="grid-column:${row % 2 ? 2 : 1}/span 2"` : '', c = row ? ' class="r2"' : '';
    const tag = link ? 'a' : 'span';
    return `<${tag}${c}${at}${link ? ` href="#${g.slug}-l${i + 1}"` : ''}>${icon(l.icon)}<span>${esc(l.badge)}</span></${tag}>`;
  }).join('');
  return `<${link ? 'nav aria-label="Game map"' : 'div aria-hidden="true"'} class="comb">${cells}</${link ? 'nav' : 'div'}>`;
};

const block = (b, g) => {
  const sec = (inner, cls = '') => `<section class="band ${cls}"><div class="w">${inner}</div></section>`;
  const h = b.title ? `<h2>${esc(b.title)}</h2>` : '';
  switch (b.type) {
    case 'warning': return `<aside class="warn"><div class="w">${h}<p>${md(b.text)}</p></div></aside>`;
    case 'text': return sec(`${h}<p>${md(b.text)}</p>`, 'up');
    case 'list': return sec(`${h}<ul class="plain">${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>`);
    case 'steps': return sec(`${h}<ol class="steps">${b.items.map(i => `<li><div>${md(i)}</div></li>`).join('')}</ol>`);
    case 'table': return sec(`${h}<table><thead><tr>${b.head.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    case 'emergency': return `<section class="band sos"><div class="w"><div>${h}<p>${md(b.text)}</p></div><a class="btn" href="tel:${esc(b.phone)}">Call ${esc(b.phone)}</a></div></section>`;
    case 'levels': {
      const max = b.levels.flatMap(l => l.missions).reduce((s, m) => s + m.xp, 0), f = n => n.toLocaleString('en-IN');
      return `<div class="w">${b.levels.map((l, i) => `<section class="level" id="${g.slug}-l${i + 1}" data-badge="${esc(l.badge)}">
<div class="id"><div class="badge">${icon(l.icon)}</div><div><h2>Level ${i + 1}: ${esc(l.badge)}</h2><p>${esc(l.learn)}</p><p class="mute">${esc(l.time)} · ${esc(l.cost)}</p></div></div>
<div><ul class="ms">${l.missions.map((m, j) => `<li${m.boss ? ' class="boss"' : ''}><label class="m"><input type="checkbox" id="${g.slug}-l${i + 1}m${j + 1}" data-xp="${m.xp}"><span><span class="xp">${m.boss ? 'Boss fight, ' : ''}+${m.xp} XP</span>${md(m.text)}</span></label></li>`).join('')}</ul>
<p class="won" role="status"></p><p><strong>Worth paying?</strong> ${md(l.money)}</p></div></section>`).join('')}</div>
<section class="band up"><div class="w"><h2>Your score</h2><ul class="ranks">${b.ranks.map((r, i) => `<li data-from="${r.from}" data-name="${esc(r.name)}">${esc(r.name)}<span>${f(r.from)}–${f(b.ranks[i + 1] ? b.ranks[i + 1].from - 1 : max)} XP</span></li>`).join('')}</ul>
<p class="mute">Your score is saved in this browser.</p><button class="quiet reset" type="button">Reset score</button></div></section>`;
    }
    default: throw Error(`${g.slug}: unknown block type "${b.type}"`);
  }
};

const insta = `<a href="${esc(site.instagram)}" target="_blank" rel="noopener">Instagram</a>`;
const header = (u, logo) => `<header class="w head"><a href="${u.home}"><img src="${logo}" alt="" width="44" height="44">${esc(site.name)}</a>${insta}</header>`;
const footer = `<footer class="w foot"><span>${esc(site.name)}: tech and AI, explained simply.</span><span>Follow on ${insta} for new videos and guides.</span></footer>`;

const thumb = (g, src) => g.thumb ? `<img src="${src(g)}" alt="" width="800" height="800">` : `<span class="nothumb">${icon(g.icon)}<b>${esc(g.word)}</b></span>`;
const ask = logo => `<dialog id="ask" aria-labelledby="ask-h"><img src="${logo}" alt="" width="96" height="96">
<div class="s1"><h2 id="ask-h">Please follow and like first</h2><p>Follow nerdhexworld and like the video on Instagram. Then come back here to open the PDF.</p><a class="btn ig" href="${esc(site.instagram)}" target="_blank" rel="noopener">Go to Instagram</a><a class="skip go" href="#">Skip and open the PDF</a></div>
<div class="s2" hidden><h2>Welcome back</h2><p>Your PDF is ready.</p><a class="btn go" href="#">Open the PDF</a></div></dialog>`;
const pdfFile = g => path.join(root, 'content/pdf', g.slug + '.pdf');
const hasPdf = g => fs.existsSync(pdfFile(g));
const homeView = (u, logo) => `${header(u, logo)}<main>
<section class="w hero"><img src="${logo}" alt="nerdhexworld logo"><div><h1>The docs for every video, in one place.</h1><p>Tap a video's thumbnail to open its PDF, with the links, steps and free resources.</p></div></section>
<section class="band up" id="videos"><div class="w"><h2>Videos</h2>
${guides.length > 3 ? '<label class="find">Find a video<input id="find" type="search" autocomplete="off" placeholder="Topic or comment word"></label><p id="none" hidden>No video found. Check the spelling.</p>' : ''}
<ul class="cards${guides.length > 1 ? ' many' : ''}">${guides.map(g => `<li data-q="${esc((g.word + ' ' + g.video + ' ' + g.title + ' ' + g.card).toLowerCase())}"><a class="card" href="${hasPdf(g) ? u.pdf(g.slug) : u.guide(g.slug)}" data-page="${u.guide(g.slug)}" data-ig="${esc(g.reel || site.instagram)}">${thumb(g, u.thumb)}<div><h3>${esc(g.video)}</h3><p class="mute">${esc(g.card)}</p><span class="open">Open the PDF</span></div></a></li>`).join('')}</ul></div></section>
<section class="band"><div class="w"><h2>How this page works</h2><ol class="how">
<li>${icon('play')}<h3>Watch the video</h3><p>Get the topic in simple Hindi, with an everyday example.</p></li>
<li>${icon('target')}<h3>Tap its thumbnail</h3><p>Find the same video on this page and open its PDF.</p></li>
<li>${icon('book')}<h3>Follow the steps</h3><p>Every guide says what is free and when paying makes sense.</p></li></ol></div></section>
</main>${footer}`;

const guideView = (g, u, logo) => {
  const lv = levelsOf(g);
  return `<div data-guide="${esc(g.slug)}">${header(u, logo)}<main>
<div class="w top"><div><span class="word">${esc(g.word)}</span><h1>${esc(g.title)}</h1><p>${md(g.intro)}</p><p>${md(g.cost)}</p>${lv ? `<a class="btn" href="#${g.slug}-l1">Start level 1</a>` : ''}${hasPdf(g) ? `<a class="skip pdf" href="${u.pdf(g.slug)}" data-ig="${esc(g.reel || site.instagram)}">Open as PDF</a>` : ''}</div>${lv ? comb(g, true) : ''}</div>
${g.blocks.map(b => block(b, g)).join('\n')}
<div class="w band"><p class="mute">${md(g.checked)}</p><a href="${u.home}">See all videos</a></div></main>${footer}
${lv ? '<div class="bar"><div class="w"><span class="now-xp">0 XP</span><div class="track"><i></i></div><span class="now-rank"></span></div></div>' : ''}</div>`;
};

const fonts = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=Hind:wght@400;500;600;700&display=swap" rel="stylesheet">';
const page = ({ title, desc, body, up = '', url = '' }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#0a0d14"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${site.siteUrl ? `<meta property="og:url" content="${esc(site.siteUrl + url)}"><meta property="og:image" content="${esc(site.siteUrl)}logo.png">` : ''}
<link rel="icon" type="image/svg+xml" href="${up}logo.svg">${fonts}<link rel="stylesheet" href="${up}style.css?v=${ver}"></head>
<body>${body}<script src="${up}site.js?v=${ver}"></script></body></html>`;

// Print layout: pdf.mjs turns these into content/pdf/<slug>.pdf
const printBlock = (b, g) => {
  const h = b.title ? `<h2>${esc(b.title)}</h2>` : '', f = n => n.toLocaleString('en-IN');
  switch (b.type) {
    case 'warning': return `<section class="keep box">${h}<p>${md(b.text)}</p></section>`;
    case 'text': return `<section class="keep">${h}<p>${md(b.text)}</p></section>`;
    case 'list': return `<section class="keep">${h}<ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></section>`;
    case 'steps': return `<section>${h}<ol>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ol></section>`;
    case 'table': return `<section class="keep">${h}<table><tr>${b.head.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${b.rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table></section>`;
    case 'emergency': return `<section class="keep box red">${h}<p>${md(b.text)}</p></section>`;
    case 'levels': return b.levels.map((l, i) => `<section class="keep lv"><div class="id"><span class="hx">${icon(l.icon)}</span><div><h2>Level ${i + 1}: ${esc(l.badge)}</h2><p>${esc(l.learn)}</p><p class="mute">${esc(l.time)} · ${esc(l.cost)}</p></div></div>
${l.missions.map(m => `<div class="ms${m.boss ? ' boss' : ''}"><i></i><div><b>${m.boss ? 'Boss fight, ' : ''}+${m.xp} XP</b><br>${md(m.text)}</div></div>`).join('')}<p><strong>Worth paying?</strong> ${md(l.money)}</p></section>`).join('')
      + `<section class="keep"><h2>Your score</h2><p>Add up the XP of the missions you ticked.</p><table><tr><th>XP</th><th>Rank</th></tr>${b.ranks.map((r, i) => `<tr><td>${f(r.from)}–${f(b.ranks[i + 1] ? b.ranks[i + 1].from - 1 : b.levels.flatMap(l => l.missions).reduce((s, m) => s + m.xp, 0))}</td><td>${esc(r.name)}</td></tr>`).join('')}</table></section>`;
  }
};
fs.mkdirSync(path.join(root, 'print'), { recursive: true });
for (const g of guides) fs.writeFileSync(path.join(root, 'print', g.slug + '.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(g.title)}</title>${fonts}<style>${rd('src/print.css')}</style></head><body>
<header><img src="../brand/${site.logo}" alt="nerdhexworld logo"><div><p class="brand">${esc(site.name)}</p><h1>${esc(g.title)}</h1><p>${md(g.intro)}</p><p>${md(g.cost)}</p>${levelsOf(g) && site.siteUrl ? `<p>Play it online and save your score: <a href="${site.siteUrl}${g.slug}/">${esc(site.siteUrl.replace('https://', ''))}${g.slug}</a></p>` : ''}</div></header>
<main>${g.blocks.map(b => printBlock(b, g)).join('\n')}<p class="mute keep">${md(g.checked)}<br>More guides: <a href="${esc(site.siteUrl || site.instagram)}">${esc((site.siteUrl || site.instagram).replace('https://', ''))}</a></p></main></body></html>`);

const out = path.join(root, 'docs');
fs.rmSync(out, { recursive: true, force: true });
const wr = (f, s) => { const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s) };
const homeDesc = 'The docs for every nerdhexworld video: links, steps and free resources.';
wr('index.html', page({ title: site.name, desc: homeDesc, body: homeView({ home: './', guide: s => s + '/', thumb: g => 'thumbs/' + g.thumb, pdf: s => `pdf/${s}.pdf` }, 'logo.svg') + ask('logo.svg') }));
for (const g of guides) wr(`${g.slug}/index.html`, page({ title: g.title, desc: g.card, up: '../', url: g.slug + '/', body: guideView(g, { home: '../', guide: s => `../${s}/`, pdf: s => `../pdf/${s}.pdf` }, '../logo.svg') + (hasPdf(g) ? ask('../logo.svg') : '') }));
wr('style.css', css); wr('site.js', js); wr('.nojekyll', '');
fs.copyFileSync(path.join(root, 'brand', site.logo), path.join(out, 'logo.svg'));
const th = path.join(root, 'content/thumbs');
fs.cpSync(th, path.join(out, 'thumbs'), { recursive: true });
for (const g of guides) if (hasPdf(g)) { fs.mkdirSync(path.join(out, 'pdf'), { recursive: true }); fs.copyFileSync(pdfFile(g), path.join(out, 'pdf', g.slug + '.pdf')) }
const png = path.join(root, 'brand', site.logo.replace('.svg', '.png'));
if (fs.existsSync(png)) fs.copyFileSync(png, path.join(out, 'logo.png'));

// One-file preview: every page is a view, chosen by the #hash.
const data = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(root, 'brand', site.logo)).toString('base64');
const u = { home: '#home', pdf: s => `${site.siteUrl}pdf/${s}.pdf`, guide: s => '#' + s, thumb: g => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(th, g.thumb)).toString('base64') };
const views = [['home', homeView(u, data)], ...guides.map(g => [g.slug, guideView(g, u, data)])];
fs.writeFileSync(path.join(root, 'preview.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>nerdhexworld guides</title><meta name="claude:search" content="Preview of the nerdhexworld guides website: a home page with a gallery of video thumbnails that open each video's docs, and the Cyber Hero guide, a six-level cyber security game with missions, boss fights, XP and badges. Dark page with a neon hexagon mascot in sunglasses."><meta name="viewport" content="width=device-width,initial-scale=1">${fonts}<style>${css}</style></head>
<body>${views.map(([n, h]) => `<div class="view" data-view="${n}"${n === 'home' ? '' : ' hidden'}>${h}</div>`).join('')}${ask(data)}
<script>${js}
{
  const vs = [...document.querySelectorAll('.view')];
  const go = () => {
    const id = location.hash.slice(1), el = id && document.getElementById(id);
    const v = vs.find(v => v.dataset.view === id) || (el && el.closest('.view')) || vs[0];
    vs.forEach(x => x.hidden = x !== v);
    if (el) el.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' });
  };
  addEventListener('hashchange', go); go();
}</script></body></html>`);
console.log(`Built ${guides.length} guide(s): ${guides.map(g => g.slug).join(', ')}`);
