/* Edit dishes here; researched restaurant listings live in places.js.
   Ordering ideas are not claims about a restaurant's current menu. */
(() => {
  'use strict';
  const cuisines = [
    { id: 'jiangnan', label: 'Jiangnan · 江南', short: '江南' },
    { id: 'chinese', label: 'Chinese homestyle · 家常菜', short: '家常' },
    { id: 'northern', label: 'Northern Chinese · 北方面食', short: '北方' },
    { id: 'northwestern', label: 'Northwestern Chinese · 西北', short: '西北' },
    { id: 'sichuan', label: 'Sichuan · 川菜', short: '川味' },
    { id: 'korean', label: 'Korean · 韩餐', short: '韩餐' },
    { id: 'japanese', label: 'Japanese · 日料', short: '日料' },
    { id: 'italian', label: 'Italian · 意餐', short: '意餐' },
    { id: 'western', label: 'Western · 西餐', short: '西餐' },
    { id: 'cantonese', label: 'Cantonese · 粤菜', short: '粤菜' },
    { id: 'taiwanese', label: 'Taiwanese · 台式', short: '台式' },
    ...(window.LUNCH_KUNSHAN?.cuisines ?? [])
  ];
  const meals = [
    { id:'scallion', name:'Scallion oil noodles', cn:'葱油拌面', cuisine:'jiangnan', kind:'Noodles · 面', spice:'Mild', aliases:'cong you ban mian 葱油面 蔥油拌麵 scallions onion noodles', description:'Thin noodles, fragrant scallion oil and a little dark soy. A simple bowl with plenty of flavour.', order:'请给我一碗葱油拌面。', pinyin:'Qǐng gěi wǒ yì wǎn cōngyóu bànmiàn.', english:'One bowl of scallion oil noodles, please.', tip:'拌面 means noodles mixed with sauce. Ask for the price before ordering: 多少钱一碗？', soundTitle:'Scallions on the board', sound:'Three short bursts of chopping, followed by the blade sweeping across the board.' },
    { id:'dumplings', name:'Pan-fried dumplings', cn:'锅贴', cuisine:'northern', kind:'Dumplings · 饺子', spice:'Mild', aliases:'guo tie guotie jiaozi potstickers 鍋貼 煎饺 煎餃 饺子', description:'Crisp underneath, soft on top. A little vinegar on the side is a good place to start.', order:'请给我一份锅贴。', pinyin:'Qǐng gěi wǒ yí fèn guōtiē.', english:'One serving of pan-fried dumplings, please.', tip:'一份有几个？ means “How many pieces are in one serving?” Check the filling too.', soundTitle:'Dumplings in the pan', sound:'Oil crackles, then a spatula slides underneath the dumplings.' },
    { id:'tomato', name:'Tomato & egg rice', cn:'番茄炒蛋盖饭', cuisine:'chinese', kind:'Rice · 饭', spice:'Mild', aliases:'fan qie chao dan gai fan fanqie 西红柿鸡蛋 西紅柿 蓋飯 tomato egg rice', description:'Soft scrambled egg and tomato sauce over rice. Familiar, filling and easy to order.', order:'请给我一份番茄炒蛋盖饭。', pinyin:'Qǐng gěi wǒ yí fèn fānqié chǎodàn gàifàn.', english:'One serving of tomato and egg over rice, please.', tip:'You may also see 西红柿炒鸡蛋 on the menu; it means the same tomato-and-egg dish.', soundTitle:'A spoon against the wok', sound:'A spoon circles the wok while tomato and egg bubble against hot metal.' },
    { id:'wonton', name:'Wonton soup', cn:'馄饨', cuisine:'jiangnan', kind:'Dumplings · 饺子', spice:'Mild', aliases:'hun tun huntun wontons soup 餛飩 云吞 雲吞', description:'Delicate parcels in a light broth. Look for the filling on the menu before choosing.', order:'请给我一碗馄饨。', pinyin:'Qǐng gěi wǒ yì wǎn húntun.', english:'One bowl of wonton soup, please.', tip:'小馄饨 are small wontons; 大馄饨 are larger. Fillings and portions vary.', soundTitle:'One ladle of broth', sound:'A ladle dips into broth, pours, and gently touches the rim of a bowl.' },
    { id:'rice', name:'Chilli fried rice', cn:'香辣炒饭', cuisine:'chinese', kind:'Rice · 饭', spice:'Spicy', aliases:'xiang la chao fan chaofan 香辣炒飯 fried rice spicy chili chilli', description:'Rice and vegetables tossed in a hot wok with chilli. Ask how spicy it is before ordering.', order:'请给我一份香辣炒饭，少放辣椒。', pinyin:'Qǐng gěi wǒ yí fèn xiānglà chǎofàn, shǎo fàng làjiāo.', english:'One spicy fried rice, with less chilli, please.', tip:'少放辣椒 asks for less chilli. 不放辣椒 asks for no chilli.', soundTitle:'Rice against hot iron', sound:'Grains sweep across the wok with a rush of sound each time it lifts.' },
    { id:'beef-noodles', name:'Beef noodle soup', cn:'牛肉拉面', cuisine:'northwestern', kind:'Noodles · 面', spice:'Mild', aliases:'niu rou la mian niurou lamian 兰州 蘭州 牛肉麵 beef broth hand pulled noodles', description:'A warming bowl of broth, noodles and sliced beef. Chilli oil is often added separately.', order:'请给我一碗牛肉拉面，不放辣椒。', pinyin:'Qǐng gěi wǒ yì wǎn niúròu lāmiàn, bú fàng làjiāo.', english:'One beef noodle soup, without chilli, please.', tip:'Ask 小碗 or 大碗 for a small or large bowl. Confirm the price and toppings.' },
    { id:'xiaolongbao', name:'Soup dumplings', cn:'小笼包', cuisine:'jiangnan', kind:'Dumplings · 饺子', spice:'Mild', aliases:'xiao long bao xiaolongbao 小籠包 汤包 湯包 soup dumplings steamed buns pork', description:'Small steamed dumplings holding a little hot broth. Let them cool before the first bite.', order:'请给我一笼小笼包。', pinyin:'Qǐng gěi wǒ yì lóng xiǎolóngbāo.', english:'One basket of soup dumplings, please.', tip:'一笼 means one steamer basket. Ask how many dumplings it contains.' },
    { id:'mapo-tofu', name:'Mapo tofu with rice', cn:'麻婆豆腐配米饭', cuisine:'sichuan', kind:'Rice · 饭', spice:'Spicy', aliases:'ma po dou fu mapodoufu 麻婆豆腐 麻辣 四川 rice tofu spicy', description:'Soft tofu in a chilli and Sichuan pepper sauce. Rice is often ordered separately.', order:'请给我一份麻婆豆腐和一碗米饭。', pinyin:'Qǐng gěi wǒ yí fèn mápó dòufu hé yì wǎn mǐfàn.', english:'One mapo tofu and one bowl of rice, please.', tip:'This dish often contains minced meat. Ask about ingredients if you have dietary needs.' },
    { id:'bibimbap', name:'Bibimbap', cn:'韩式拌饭', cuisine:'korean', kind:'Rice · 饭', spice:'Variable', aliases:'han shi ban fan 石锅拌饭 石鍋拌飯 korean rice bowl vegetables', description:'Rice with vegetables, toppings and a sauce to mix through. Stone-bowl versions have a crisp base.', order:'请给我一份韩式拌饭，酱另放。', pinyin:'Qǐng gěi wǒ yí fèn Hánshì bànfàn, jiàng lìng fàng.', english:'One bibimbap, with the sauce on the side, please.', tip:'酱另放 means “sauce on the side”. Ask which toppings are included.' },
    { id:'korean-chicken', name:'Korean-style chicken', cn:'韩式烤鸡', cuisine:'korean', kind:'Chicken · 鸡', spice:'Variable', aliases:'han shi kao ji 韩式炸鸡 韓式烤雞 韓式炸雞 goobne chicken wings roast fried', description:'Roasted or fried chicken, depending on the restaurant. Check portion sizes if ordering just for yourself.', order:'请问有单人份的韩式烤鸡吗？', pinyin:'Qǐngwèn yǒu dānrén fèn de Hánshì kǎojī ma?', english:'Do you have a single-person portion of Korean roast chicken?', tip:'Goobne is known for oven-roasted chicken. Confirm the sauce and current menu at the branch.' },
    { id:'pizza', name:'Margherita pizza', cn:'玛格丽特披萨', cuisine:'italian', kind:'Pizza · 披萨', spice:'Mild', aliases:'ma ge li te pi sa pizza margarita 玛格丽塔 瑪格麗特 披薩 比萨 cheese tomato basil', description:'Tomato, mozzarella and basil. A whole pizza may be better shared between friends.', order:'请给我一份玛格丽特披萨。', pinyin:'Qǐng gěi wǒ yí fèn Mǎgélìtè pīsà.', english:'One Margherita pizza, please.', tip:'Ask 披萨多大？ to check the size. Confirm the toppings and price on the menu.' },
    { id:'pasta', name:'Tomato pasta', cn:'番茄意面', cuisine:'italian', kind:'Noodles · 面', spice:'Mild', aliases:'fan qie yi mian 意大利面 義大利麵 意麵 spaghetti pasta tomato', description:'Pasta with a tomato-based sauce. A useful starting point on an Italian menu.', order:'请问有番茄酱意大利面吗？', pinyin:'Qǐngwèn yǒu fānqiéjiàng Yìdàlìmiàn ma?', english:'Do you have pasta with tomato sauce?', tip:'Ask whether cheese, meat or seafood is included; recipes differ between kitchens.' },
    { id:'burger', name:'Beef burger', cn:'牛肉汉堡', cuisine:'western', kind:'Burgers · 汉堡', spice:'Mild', aliases:'niu rou han bao 牛肉漢堡 hamburger cheeseburger burger sandwich', description:'A beef patty in a bun, with toppings that depend on the kitchen. Sides may cost extra.', order:'请给我一个牛肉汉堡。', pinyin:'Qǐng gěi wǒ yí ge niúròu hànbǎo.', english:'One beef burger, please.', tip:'套餐 means a set meal. Check whether chips and a drink are included.' },
    { id:'curry', name:'Japanese curry rice', cn:'日式咖喱饭', cuisine:'japanese', kind:'Rice · 饭', spice:'Variable', aliases:'ri shi ga li fan 咖喱飯 日式咖哩 咖哩饭 japanese curry rice katsu', description:'Rice with a thick curry sauce. Vegetables, chicken and cutlet toppings vary by restaurant.', order:'请问有日式咖喱饭吗？', pinyin:'Qǐngwèn yǒu Rìshì gālífàn ma?', english:'Do you have Japanese curry rice?', tip:'Ask what comes with it before ordering. A vegetable topping does not guarantee a meat-free sauce.' }
  ];
  meals.push(
    {id:'vegetable-bun',name:'Vegetable & mushroom bun',cn:'菜菇包',cuisine:'chinese',kind:'Buns · 包子',spice:'Mild',aliases:'cai gu bao baozi mushroom vegetable bun steamed bun 包子 菜包',description:'A warm steamed bun for a quick bite between classes. Ask what is available in the warmer.',order:'请给我一个菜菇包。',pinyin:'Qǐng gěi wǒ yí ge càigūbāo.',english:'One vegetable and mushroom bun, please.',tip:'A bun can be a snack rather than a full lunch. Check the ingredients and portion size.',placeIds:['familymart-dku'],placeNote:'DKU Plant Futures listed these buns at the campus FamilyMart in November 2024. Check today’s selection.'},
    {id:'veg-burger',name:'Vegetarian burger',cn:'素食汉堡',cuisine:'western',kind:'Burgers · 汉堡',spice:'Variable',aliases:'su shi han bao 素食漢堡 veggie burger vegetarian burger',description:'A meat-free burger option reported by DKU students at a nearby burger shop.',order:'请问还有素食汉堡吗？',pinyin:'Qǐngwèn hái yǒu sùshí hànbǎo ma?',english:'Do you still have the vegetarian burger?',tip:'Confirm the patty, sauce and preparation if you have dietary requirements.',placeIds:['shark-burger'],placeNote:'The vegetarian burger is reported in the November 2024 DKU Plant Futures guide. Current availability needs checking.'},
    {id:'shrimp-dumplings',name:'Crystal shrimp dumplings',cn:'水晶虾饺',cuisine:'cantonese',kind:'Dumplings · 饺子',spice:'Mild',aliases:'shui jing xia jiao har gow 水晶蝦餃 虾饺 蝦餃 dim sum shrimp prawn',description:'Steamed shrimp dumplings with translucent wrappers, usually served in a small basket.',order:'请给我一笼水晶虾饺。',pinyin:'Qǐng gěi wǒ yì lóng shuǐjīng xiājiǎo.',english:'One basket of crystal shrimp dumplings, please.',tip:'Ask how many pieces come in a basket. This dish contains shellfish.',placeIds:['dayu-haitang'],placeNote:'Shrimp dumplings appear in published diner-photo titles for Dayu Haitang. This is menu evidence, not a live availability check.'},
    {id:'wonton-noodles',name:'Wonton noodles',cn:'云吞面',cuisine:'cantonese',kind:'Noodles · 面',spice:'Mild',aliases:'yun tun mian 雲吞麵 馄饨面 餛飩麵 wonton noodle soup',description:'Noodles and wontons together in a bowl of broth. Ask about the filling before ordering.',order:'请给我一碗云吞面。',pinyin:'Qǐng gěi wǒ yì wǎn yúntūnmiàn.',english:'One bowl of wonton noodles, please.',tip:'云吞 is the Cantonese name used for wontons. Fillings may contain pork or shrimp.',placeIds:['dayu-haitang'],placeNote:'Wonton noodles appear in published diner-photo titles for Dayu Haitang. Confirm them on the current menu.'},
    {id:'taiwan-noodles',name:'Taiwanese beef noodles',cn:'台湾牛肉面',cuisine:'taiwanese',kind:'Noodles · 面',spice:'Variable',aliases:'tai wan niu rou mian 台灣牛肉麵 beef braised noodle soup',description:'Beef and noodles in a rich broth. KunChef’s published listing names a Taiwanese beef noodle dish.',order:'请给我一碗台湾牛肉面。',pinyin:'Qǐng gěi wǒ yì wǎn Táiwān niúròumiàn.',english:'One bowl of Taiwanese beef noodles, please.',tip:'Ask about the broth’s spice level and the price; this is a sit-down restaurant option.',placeIds:['kunchef']}
  );
  meals.push(
    {
      id: 'campus-veg-noodles', name: 'Vegetable noodles with vegan broth', cn: '纯素汤底素浇面',
      cuisine: 'jiangnan', kind: 'Noodles · 面', spice: 'Variable',
      aliases: 'su jiao mian chun su tang di 素浇面 素澆麵 no pork vegetarian vegan soup',
      description: 'The DKU student club guide suggests ordering the Community Center’s vegetable noodles with vegan broth.',
      descriptionZh: '昆杜学生社团的指南建议在社区中心点素浇面时选纯素汤底。',
      order: '请给我一碗素浇面，用纯素汤底。', pinyin: 'Qǐng gěi wǒ yì wǎn sùjiāo miàn, yòng chúnsù tāngdǐ.',
      english: 'One bowl of vegetable noodles, with vegan broth, please.',
      tip: 'Ask the first-floor counter for vegan broth and confirm the toppings and cooking oil.',
      tipZh: '到一楼窗口点单时，请要纯素汤底，并确认浇头和用油。',
      placeIds: ['dku-canteen']
    },
    {
      id: 'campus-halal-noodles', name: 'Halal noodle option', cn: '清真面食（请问当天供应）',
      cuisine: 'chinese', kind: 'Noodles · 面', spice: 'Variable',
      aliases: 'qing zhen mian halal noodles 清真面条 清真面食 Conference Center',
      description: 'DKU’s faculty handbook lists halal noodles at the Conference Center counter. Ask what is available today.',
      descriptionZh: '昆杜教师手册提到会议中心的清真面食。具体供应请问当天窗口。',
      order: '请问今天有清真面食吗？', pinyin: 'Qǐngwèn jīntiān yǒu qīngzhēn miànshí ma?',
      english: 'Do you have halal noodles today?',
      tip: 'Go to the halal counter in the Conference Center and ask about today’s broth and toppings.',
      tipZh: '到会议中心的清真窗口询问当天汤底和浇头。',
      placeIds: ['dku-halal-dining']
    },
    ...(window.LUNCH_KUNSHAN?.meals ?? [])
  );
  const associations = {
    pizza: {placeIds:['mammamia'],placeNote:'Margherita pizza is documented for the Mammamia brand. The Dayu Bay branch is separately listed by the China-Italy Chamber of Commerce; confirm its current menu.'},
    pasta: {placeIds:['mammamia'],placeNote:'Pasta is documented for the Mammamia brand. This tomato version is an ordering idea; confirm the sauce options at the Dayu Bay branch.'},
    burger: {placeIds:['kunchef'],placeNote:'KunChef’s published branch listing names an Angus beef burger. Check today’s menu and price.'},
    'korean-chicken': {placeIds:['goobne'],placeNote:'A DKU alumni guide describes Goobne’s Korean roast chicken. Check the portion size, sauce and price at the Dayu Bay branch.'}
  };
  for (const meal of meals) {
    Object.assign(meal, associations[meal.id]);
    if (meal.soundTitle) {
      meal.image = 'assets/' + meal.id + '.webp';
      meal.audio = 'assets/audio/' + meal.id + '.m4a';
    }
  }
  const normalize = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').trim();
  function matches(meal, filters = {}) {
    const cuisine = cuisines.find(c => c.id === meal.cuisine);
    const haystack = normalize([meal.name, meal.cn, meal.aliases, meal.pinyin, meal.description, meal.kind, cuisine?.label].join(' '));
    const compact = haystack.replace(/[^a-z0-9\u3400-\u9fff]/g, '');
    const words = normalize(filters.query).split(/\s+/).filter(Boolean);
    return words.every(word => haystack.includes(word) || compact.includes(word.replace(/[^a-z0-9\u3400-\u9fff]/g, '') || '\u0000')) &&
      (!filters.cuisine || meal.cuisine === filters.cuisine) &&
      (!filters.kind || meal.kind === filters.kind) &&
      (!filters.spice || meal.spice === filters.spice) &&
      (!filters.sound || Boolean(meal.audio));
  }
  window.LUNCH_CUISINES = cuisines;
  window.LUNCH_MEALS = meals;
  window.LunchSearch = { normalize, matches };
})();
