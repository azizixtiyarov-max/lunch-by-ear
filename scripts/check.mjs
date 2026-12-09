import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const ctx = vm.createContext({ window:{}, URLSearchParams });
for (const name of ['kunshan-catalog.js','data.js','places.js','place-evidence.js','food-photos.js','map.js','phrases.js','practice.js','app.js','community.js']) {
  const code = await readFile(join(root,'dist',name),'utf8');
  new vm.Script(code,{filename:name});
  if (!['app.js','community.js','practice.js'].includes(name)) vm.runInContext(code,ctx);
}
const { LUNCH_MEALS:meals, LUNCH_PLACES:places, LUNCH_CUISINES:cuisines, LunchSearch:search, LunchMap:maps } = ctx.window;
assert.equal(meals.length,new Set(meals.map(m=>m.id)).size,'Unique meal IDs');
assert.equal(places.length,new Set(places.map(p=>p.id)).size,'Unique place IDs');
const find = query => meals.filter(m=>search.matches(m,{query})).map(m=>m.id);
assert(find('noodles').includes('scallion'));
assert(find('葱油').includes('scallion'));
assert(find('蔥油拌麵').includes('scallion'));
assert(find('congyoubanmian').includes('scallion'));
assert(find('NIU ROU').includes('beef-noodles'));
assert(find('番茄 egg').includes('tomato'));
assert.equal(find('  PIZZA  ').join(','),'pizza','Pizza search must not return burgers or buns');
assert(find('cōng yóu').includes('scallion'));
assert(find('冬阴功').includes('tom-yum-shrimp'));
assert(find('pad krapow').includes('thai-basil-pork'));
assert(find('tun gu').includes('tonkotsu-ramen'));
assert.equal(find('zzzz-nonexistent-dish').length,0);
assert.equal(meals.filter(m=>search.matches(m,{query:'pizza',cuisine:'korean'})).length,0);
assert(meals.filter(m=>search.matches(m,{cuisine:'korean'})).every(m=>m.cuisine==='korean'));
for (const meal of meals) {
  assert(cuisines.some(c=>c.id===meal.cuisine),meal.id+' has a cuisine');
  assert(meal.name && meal.cn && meal.order && meal.pinyin,meal.id+' has bilingual content');
  for (const id of meal.placeIds || []) assert(places.some(p=>p.id===id),'Known restaurant '+id);
  for (const key of ['audio','image']) if(meal[key]) await access(join(root,'dist',meal[key]));
  await access(join(root, 'dist', 'assets/ordering', meal.id + '.m4a'));
  assert(!Object.hasOwn(meal,'walk') && !Object.hasOwn(meal,'price'),'No invented walks or prices');
}
const coordinateContext = vm.createContext({module:{exports:{}}});
vm.runInContext(await readFile(join(root, 'dist/assets/vendor/coordtransform.js'), 'utf8'), coordinateContext);
const convert = coordinateContext.module.exports.gcj02towgs84;
const pins = Object.entries(ctx.window.LUNCH_PLACE_EVIDENCE);
for (const [id, pin] of pins) {
  assert(places.some(place => place.id === id), 'Map pin has a real listed branch: ' + id);
  const [lon, lat] = convert(pin.rawCoordinates.lon, pin.rawCoordinates.lat);
  assert(Math.abs(pin.lon - lon) < 1e-6 && Math.abs(pin.lat - lat) < 1e-6, 'Accurate coordinate conversion: ' + id);
}
const photos = Object.entries(ctx.window.LUNCH_FOOD_PHOTOS);
for (const [id, photo] of photos) {
  assert(meals.some(meal => meal.id === id), 'Photo has an exact dish: ' + id);
  assert(photo.width > 0 && photo.height > 0 && photo.credit && photo.alt && photo.altZh);
  assert.equal(new URL(photo.source).hostname, 'commons.wikimedia.org');
  assert.equal(new URL(photo.licenseUrl).hostname, 'creativecommons.org');
  await access(join(root, 'dist', photo.src));
}
for (const place of places) {
  assert(place.name && place.cn && place.address && place.sourceUrl && place.sourceDate,'Sourced place data');
  const query = maps.placeQuery(place);
  const urls = maps.links(query);
  assert.equal(new URL(urls.amap).searchParams.get('keyword'),query);
  assert.equal(new URL(urls.amap).searchParams.get('city'),'昆山');
  assert.equal(new URL(urls.apple).searchParams.get('query'),query);
}
const html = await readFile(join(root,'dist/index.html'),'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)) {
  if (!/^https?:/.test(match[1])) await access(join(root,'dist',match[1]));
}
const offline = await readFile(join(root, 'dist', 'phrasebook.html'), 'utf8');
const offlineClips = [...offline.matchAll(/<audio[^>]+src="data:audio\/mp4;base64,([A-Za-z0-9+/=]+)"/g)];
const offlineIds = ['scallion', 'campus-veg-noodles', 'campus-halal-noodles', ...ctx.window.LUNCH_ORDER_PHRASES.map(phrase => phrase.id)];
assert.equal(offlineClips.length, offlineIds.length, 'Every offline phrase includes audio');
for (const [index, id] of offlineIds.entries()) {
  assert.deepEqual(Buffer.from(offlineClips[index][1], 'base64'), await readFile(join(root, 'dist/assets/ordering', id + '.m4a')));
}
assert(!/<(?:script|link|img)\b[^>]*(?:src|href)=/i.test(offline), 'The phrasebook is a standalone file');
console.log(`Passed: ${meals.length} dishes, ${places.length} sourced places, ${pins.length} pins and ${photos.length} credited photos. Bilingual search, map links and ${offlineClips.length} offline audio clips verified.`);
