// Deterministic fixtures below are test data only; no purchases are written to the site/database.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const scripts = await Promise.all(['kunshan-catalog','data','places','meal-details','i18n','preferences'].map(async name => ({name,code:await readFile(new URL('../dist/'+name+'.js',import.meta.url),'utf8')})));
const fixedNow = Date.parse('2026-12-01T04:00:00Z');
class FixedDate extends Date {
  constructor(...args) { super(...(args.length ? args : [fixedNow])); }
  static now() { return fixedNow; }
}
function createApp(storage=new Map()) {
  const ctx=vm.createContext({window:{},Date:FixedDate,document:{documentElement:{}},localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value))}});
  for(const {name,code} of scripts)vm.runInContext(code,ctx,{filename:name+'.js'});
  return ctx.window;
}
const storage=new Map(), app=createApp(storage), P=app.LunchPrefs, I=app.LunchI18n;
const meal=app.LUNCH_MEALS.find(m=>m.id==='vegetable-bun');
const today='2026-12-01';
const daysAgo=n=>new Date(Date.parse(today)-n*86400000).toISOString().slice(0,10);
const record=(changes={})=>({id:'test-only-record',status:'approved',mealId:meal.id,placeId:'familymart-dku',priceFen:2000,diners:1,paidOn:today,...changes});

assert.equal(P.recent(record({paidOn:daysAgo(90)}),today),true,'Exactly 90 days remains recent');
assert.equal(P.recent(record({paidOn:daysAgo(91)}),today),false,'91 days is stale');
assert.equal(P.recent(record({paidOn:daysAgo(-1)}),today),false,'Future dates excluded');
assert.equal(P.recent(record({paidOn:'not-a-date'}),today),false);
assert.equal(P.recent(record({paidOn:'2026-02-30'}),'2026-03-03'),false,'Invalid calendar date must not normalize into a recent purchase');
assert.equal(P.recent(record({paidOn:today+'T00:00:00Z'}),today),false,'Purchase dates must be date-only');
assert.equal(P.perPerson(record({priceFen:3000,diners:2})),15,'Shared prices divide the bill by diners');

assert.equal(P.priceFor(meal,[],today),null);
for(const invalid of [
  {status:'pending'},{status:'archived'},{mealId:'pizza'},
  {placeId:''},{placeId:'nonexistent-place'},
  {priceFen:0},{priceFen:-1},{priceFen:'2000'},{priceFen:100.5},
  {diners:0},{diners:-1},{diners:1.5},{diners:'2'},
  {paidOn:daysAgo(91)},{paidOn:daysAgo(-1)}
])assert.equal(P.priceFor(meal,[record(invalid)],today),null,'Reject invalid purchase '+JSON.stringify(invalid));
const records=[record({id:'older',paidOn:daysAgo(20),priceFen:1500}),record({id:'newer',paidOn:daysAgo(1),priceFen:2400}),record({id:'pending',paidOn:today,status:'pending'})];
const before=JSON.stringify(records);
assert.equal(P.priceFor(meal,records,today).id,'newer','Use latest approved eligible purchase');
assert.equal(JSON.stringify(records),before,'Price lookup must not mutate records');
const acrossShops=[...records,record({id:'other-shop',placeId:'dku-canteen',paidOn:daysAgo(2),priceFen:1200})];
assert.equal(P.priceFor(meal,acrossShops,today).id,'other-shop','A newer expensive shop must not hide another shop within budget');
assert.equal(P.matches(meal,{budget:'15'},acrossShops),true);
assert.equal(P.matches(meal,{budget:'20'},records),false,'An older cheaper price at the same shop must not override its newer price');
assert.equal(P.priceFor(meal,acrossShops,today,'vegetarian').id,'newer','Diet prices must use the restaurant named in the dietary evidence');
assert.equal(P.matches(meal,{diet:'vegetarian',budget:'15'},acrossShops),false,'A cheaper price elsewhere cannot inherit another branch’s dietary evidence');
const otherBranchOnly=[record({placeId:'dku-canteen',priceFen:1200})];
assert.equal(P.priceFor(meal,otherBranchOnly,today,'vegetarian'),null);
assert.equal(P.matches(meal,{diet:'vegetarian',budget:'unknown'},otherBranchOnly),true,'Unknown diet-appropriate prices remain marked unknown');
assert.equal(P.matches(meal,{diet:'vegetarian'},otherBranchOnly),true,'Reported dietary options remain discoverable without a price');
assert.equal(P.matches(meal,{diet:'vegetarian',budget:'15'},otherBranchOnly),false);
assert.equal(P.priceFor(meal,acrossShops,today,'vegan'),null,'Unsupported diets cannot borrow vegetarian evidence');

for(const budget of [15,25,40]) {
  assert.equal(P.matches(meal,{budget:String(budget)},[record({priceFen:budget*100,diners:1})]),false,'Under budget excludes the exact threshold');
  assert.equal(P.matches(meal,{budget:String(budget),budgetMode:'sharing'},[record({priceFen:budget*200-2,diners:2})]),true,'Shared per-person amount just under threshold qualifies');
}
const groupOrder = record({priceFen:6000,diners:3});
assert.equal(P.budgetCost(groupOrder,'solo'),60);
assert.equal(P.budgetCost(groupOrder,'sharing'),20);
assert.equal(P.matches(meal,{budget:'25'},[groupOrder]),false,'Solo compares the full order, even when the purchase was shared');
assert.equal(P.matches(meal,{budget:'25',budgetMode:'sharing'},[groupOrder]),true,'Sharing compares the recorded per-diner amount');
assert.equal(P.matches(meal,{budget:'25',budgetMode:'sharing'},[record({priceFen:7499,diners:3})]),false,'The displayed per-diner price must also be under the threshold');
const samples = [record({status:'sample',priceFen:6000,diners:3}),record({priceFen:900,diners:1})];
assert.equal(P.priceFor(meal,samples,today).status,'approved','Regular prices never come from sample records');
assert.equal(P.priceFor(meal,samples,today,'','',{sample:'1'}).status,'sample','Sample mode only shows sample records');
assert.equal(P.matches(meal,{sample:'1',budget:'25'},samples),false,'A real purchase cannot make a more expensive sample pass');
assert.equal(P.matches(meal,{sample:'1',budget:'25',budgetMode:'sharing'},samples),true);
assert.equal(P.matches(meal,{sample:'1'},[record()]),false,'Sample mode omits dishes without an example');
assert.equal(P.matches(meal,{budget:'25'},[samples[0]]),false,'A sample cannot make regular mode pass');
assert.equal(P.matches(meal,{budget:'unknown'},[]),true);
assert.equal(P.matches(meal,{budget:'unknown'},[record()]),false);
assert.equal(P.matches(meal,{budget:'25'},[]),false,'Unconfirmed prices cannot satisfy a numeric budget');
const combined={query:'菜菇',cuisine:'chinese',diet:'vegetarian',budget:'15',budgetMode:'sharing',saved:'1'};
const cheap=[record({priceFen:2400,diners:2})];
assert.equal(P.matches(meal,combined,cheap,[meal.id]),true,'All active filters apply together');
for(const mismatch of [{cuisine:'italian'},{diet:'vegan'},{budget:'10'},{query:'pizza'}]) {
  assert.equal(P.matches(meal,{...combined,...mismatch},cheap,[meal.id]),false,'AND filter '+JSON.stringify(mismatch));
}
assert.equal(P.matches(meal,combined,cheap,[]),false,'Saved-only filter excludes unsaved dishes');
assert.equal(P.matches(app.LUNCH_MEALS.find(m=>m.id==='scallion'),{diet:'vegetarian'},[]),false,'Candidate recipes are not verified dietary matches');

const aozao = app.LUNCH_MEALS.find(item => item.id === 'aozao-noodles');
const far = app.LunchAreas.far;
const lujia = 'Lujia · 陆家';
const aozaoPrices = [
  record({ mealId: aozao.id, placeId: 'aozao-tinglin', priceFen: 1800 }),
  record({ mealId: aozao.id, placeId: 'aozao-lujia', priceFen: 2700 })
];
const differentTotals = [
  record({mealId:aozao.id,placeId:'aozao-tinglin',priceFen:2300}),
  record({mealId:aozao.id,placeId:'aozao-lujia',priceFen:6000,diners:3})
];
assert.equal(P.priceFor(aozao,differentTotals,today).placeId,'aozao-tinglin','The solo offer uses the lower total');
assert.equal(P.priceFor(aozao,differentTotals,today,'','',{budgetMode:'sharing'}).placeId,'aozao-lujia','The sharing offer uses the lower per-diner amount');
assert.equal(P.matches(aozao, { area: far, budget: '25' }, aozaoPrices), true);
assert.equal(P.matches(aozao, { area: lujia, budget: '25' }, aozaoPrices), false, 'Do not borrow a lower price from a different area');
assert.equal(P.priceFor(aozao, aozaoPrices, today, '', lujia).placeId, 'aozao-lujia');
assert.equal(P.matches(aozao, { area: app.LunchAreas.near }, aozaoPrices), false);
assert.equal(P.matches(meal, { area: far, diet: 'vegetarian' }, [record({ placeId: 'aozao-lujia' })]), false);
const buffet = app.LUNCH_MEALS.find(item => item.id === 'vegetarian-buffet');
assert.equal(P.matches(buffet, { area: far, diet: 'vegetarian' }), true);
assert.equal(P.matches(buffet, { area: far, diet: 'vegan' }), false);
const halalNoodles = app.LUNCH_MEALS.find(item => item.id === 'campus-halal-noodles');
const veganBrothNoodles = app.LUNCH_MEALS.find(item => item.id === 'campus-veg-noodles');
assert.equal(P.matches(halalNoodles, { diet: 'halal', area: app.LunchAreas.near }), true);
assert.equal(P.matches(halalNoodles, { diet: 'halal', area: far }), false);
assert.equal(P.matches(veganBrothNoodles, { diet: 'no-pork' }), true);
assert.equal(P.placesFor(veganBrothNoodles, [], 'no-pork')[0].id, 'dku-canteen');
assert.equal(P.matches(app.LUNCH_MEALS.find(item => item.id === 'lamb-pilaf'), { diet: 'halal' }), false, 'Venue advertising is not dish-level evidence');
assert.equal(P.matches(app.LUNCH_MEALS.find(item => item.id === 'scallion'), { diet: 'no-pork' }), false, 'Recipe assumptions do not pass the filter');

const sourceMeals=JSON.stringify(app.LUNCH_MEALS),sourcePlaces=JSON.stringify(app.LUNCH_PLACES);
I.setLang('zh');
for(const source of app.LUNCH_MEALS) {
  assert.equal(I.meal(source).name,source.cn);
  assert.match(I.meal(source).description,/[\u3400-\u9fff]/);
  assert.match(I.meal(source).tip,/[\u3400-\u9fff]/);
}
for(const source of app.LUNCH_PLACES) {
  assert.equal(I.place(source).name,source.cn);
  assert.match(I.place(source).note,/[\u3400-\u9fff]/);
}
assert.equal(JSON.stringify(app.LUNCH_MEALS),sourceMeals);
assert.equal(JSON.stringify(app.LUNCH_PLACES),sourcePlaces);
assert.equal(I.t('English','中文'),'中文');
assert.equal(P.toggle('meals',meal.id),true);
assert.equal(P.toggle('places','familymart-dku'),true);
const detached=P.ids('meals');detached.push('not-a-real-saved-id');
assert.equal(P.saved('meals','not-a-real-saved-id'),false,'Saved IDs return a defensive copy');
let reloaded=createApp(storage);
assert.equal(reloaded.LunchI18n.lang,'zh');
assert.equal(reloaded.LunchPrefs.saved('meals',meal.id),true);
assert.equal(reloaded.LunchPrefs.saved('places','familymart-dku'),true);
assert.equal(reloaded.LunchPrefs.toggle('meals',meal.id),false);
reloaded=createApp(storage);
assert.equal(reloaded.LunchPrefs.saved('meals',meal.id),false,'Removal persists across reload');
assert.equal(reloaded.LunchPrefs.saved('places','familymart-dku'),true);
reloaded.LunchI18n.setLang('en');
assert.equal(reloaded.LunchI18n.meal(reloaded.LUNCH_MEALS[0]).name,reloaded.LUNCH_MEALS[0].name);
assert.equal(createApp(new Map([['lunch-by-ear.saved.v1','broken-json']])).LunchPrefs.ids('meals').length,0,'Invalid storage recovers safely');
console.log('Passed: dated approved prices, solo and sharing budgets, isolated sample prices, combined filters, and persistent favorites.');
