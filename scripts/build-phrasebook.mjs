// The downloadable page embeds its audio so a saved copy works without a server.
import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const dist = new URL('../dist/', import.meta.url);
const context = vm.createContext({ window: {} });
for (const name of ['kunshan-catalog.js', 'data.js', 'phrases.js']) {
  vm.runInContext(await readFile(new URL(name, dist), 'utf8'), context, { filename: name });
}

const { LUNCH_MEALS, LUNCH_ORDER_PHRASES } = context.window;
const sampleDishes = ['scallion', 'campus-veg-noodles', 'campus-halal-noodles'].map(id => {
  const meal = LUNCH_MEALS.find(item => item.id === id);
  if (!meal) throw new Error('Missing phrasebook sample: ' + id);
  return { ...meal, label: meal.name, labelZh: meal.cn };
});
const phrases = [...sampleDishes, ...LUNCH_ORDER_PHRASES];
const esc = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

const cards = await Promise.all(phrases.map(async phrase => {
  const audio = await readFile(new URL('assets/ordering/' + phrase.id + '.m4a', dist));
  return `
    <article class="phrase">
      <h2>${esc(phrase.label)} <span lang="zh-CN">· ${esc(phrase.labelZh)}</span></h2>
      <p class="chinese" lang="zh-CN">${esc(phrase.order)}</p>
      <p class="pinyin" lang="zh-Latn-pinyin">${esc(phrase.pinyin)}</p>
      <p>${esc(phrase.english)}</p>
      <audio controls preload="none" aria-label="Mandarin audio for ${esc(phrase.label)}"
        src="data:audio/mp4;base64,${audio.toString('base64')}"></audio>
      <div class="actions">
        <button type="button" data-slow aria-pressed="false">Slow · 慢速 (0.75×)</button>
        <button type="button" data-show>Show to staff · 出示点单卡</button>
      </div>
    </article>`;
}));

await writeFile(new URL('phrasebook.html', dist), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lunch by Ear · Offline phrasebook</title>
<style>
:root{color:#1b2942;background:#f8f5ef;font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.55}
*,*::before,*::after{box-sizing:border-box}
body{margin:0}
main{width:min(660px,calc(100% - 34px));margin:0 auto;padding:30px 0}
h1,h2,p{margin:0}h1{font-size:clamp(1.65rem,5vw,2.4rem);line-height:1.15}h2{font-size:1rem}
header p{margin-top:10px}
.phrase{border-top:1px solid #cbd4e1;padding:17px 0}
.phrase:first-of-type{margin-top:22px}
.chinese{margin-top:7px;font-size:clamp(1.27rem,4.5vw,1.75rem);font-weight:650}
.pinyin{color:#4c5870;margin-bottom:3px}
audio{display:block;width:min(100%,360px);margin:10px 0 7px}
.actions{display:flex;flex-wrap:wrap;gap:6px 10px}
button{font:inherit;font-size:.875rem;min-height:38px;padding:5px 9px;border:1px solid #7888a0;border-radius:7px;color:#1b2942;background:#fffcf8;cursor:pointer}
button[aria-pressed=true]{background:#e5ebf6;border-color:#294678}
:focus-visible{outline:3px solid #9e392e;outline-offset:3px}
dialog{width:min(600px,calc(100% - 24px));max-height:calc(100dvh - 32px);padding:22px;background:#fffcf8;color:#1b2942;border:1px solid #7888a0;border-radius:14px}
dialog::backdrop{background:#172744b0}
dialog .chinese{font-size:clamp(1.9rem,8vw,3.45rem);line-height:1.4;margin:20px 0 8px}
@media print{audio,button,dialog{display:none}.phrase{break-inside:avoid}main{width:100%;padding:0}}
</style>
</head>
<body>
<main>
  <header>
    <h1>Lunch by Ear · Offline phrasebook</h1>
    <p lang="zh-CN">离线点单手册</p>
    <p>Open this saved file in a browser to hear a synthesized male Mandarin voice, read the pinyin, or show a phrase at the counter.</p>
    <p lang="zh-CN">在浏览器中打开此文件，即可离线听普通话男声合成语音、看拼音或向店员出示点单句子。</p>
  </header>
  ${cards.join('')}
</main>
<dialog id="counter-card" aria-labelledby="counter-title">
  <button type="button" id="close-card">Close · 关闭</button>
  <h2 id="counter-title">Show to staff · 出示点单卡</h2>
  <p class="chinese" lang="zh-CN"></p>
  <p class="pinyin" lang="zh-Latn-pinyin"></p>
</dialog>
<script>
const card = document.querySelector('#counter-card');
document.querySelector('#close-card').addEventListener('click', () => card.close());
let lastShow;
card.addEventListener('close', () => lastShow?.focus());
for (const phrase of document.querySelectorAll('.phrase')) {
  const audio = phrase.querySelector('audio');
  const slow = phrase.querySelector('[data-slow]');
  slow.addEventListener('click', () => {
    const atSlowSpeed = slow.getAttribute('aria-pressed') === 'true';
    slow.setAttribute('aria-pressed', String(!atSlowSpeed));
    audio.defaultPlaybackRate = atSlowSpeed ? 1 : 0.75;
    audio.playbackRate = audio.defaultPlaybackRate;
  });
  phrase.querySelector('[data-show]').addEventListener('click', event => {
    lastShow = event.currentTarget;
    for (const field of ['.chinese', '.pinyin']) {
      card.querySelector(field).textContent = phrase.querySelector(field).textContent;
    }
    card.showModal();
  });
}
document.addEventListener('play', event => {
  document.querySelectorAll('audio').forEach(other => {
    if (other !== event.target) other.pause();
  });
}, true);
</script>
</body>
</html>
`);
console.log('Built offline phrasebook with ' + cards.length + ' self-contained audio clips.');
