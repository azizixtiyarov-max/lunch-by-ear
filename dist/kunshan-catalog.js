/* Restaurant and dish references beyond DKU. Listings checked 3 December 2026. */
(() => {
  const areas = {
    centre: 'Central Kunshan · 市中心',
    east: 'East Kunshan · 城东',
    south: 'South Kunshan · 城南',
    zhoushi: 'Zhoushi · 周市',
    huaqiao: 'Huaqiao · 花桥',
    lujia: 'Lujia · 陆家',
    jinxi: 'Jinxi · 锦溪',
    zhouzhuang: 'Zhouzhuang · 周庄',
    qiandeng: 'Qiandeng · 千灯',
    bacheng: 'Bacheng · 巴城'
  };
  const cuisines = [
    { id: 'thai', label: 'Thai · 泰国菜', short: '泰餐' },
    { id: 'vietnamese', label: 'Vietnamese · 越南菜', short: '越南' },
    { id: 'xinjiang', label: 'Xinjiang · 新疆菜', short: '新疆' },
    { id: 'hotpot', label: 'Chinese hot pot · 火锅', short: '火锅' }
  ];
  const lujiaSource = 'https://www.ks.gov.cn/kss/qzkx/202512/5faaee8d9c7b444f92272f2a94ff0efd.shtml';
  const zhouzhuangSource = 'https://www.zhouzhuang.net/yxxd.html';
  const vegetarianGuide = 'https://isabellakro.github.io/SustainableDKU/files/1_Living-in-Kunshan%20%281%29.pdf#page=9';

  const places = [
    {
      id: 'aozao-tinglin', name: 'Aozao Noodle House · Tinglin Road', cn: '奥灶馆（亭林路店）',
      cuisine: 'jiangnan', cuisineLabel: 'Kunshan noodles · 昆山面食',
      area: areas.centre, address: '昆山市玉山镇亭林路155号',
      note: 'Kunshan’s longstanding noodle shop on Tinglin Road. Start with the fried fish topping.',
      noteZh: '亭林路上的昆山老面馆，可以从爆鱼面尝起。',
      sourceUrl: 'https://www.ks.gov.cn/kss/ksyw/202505/7765118b2f2c4acd8c10522b9da098e2.shtml',
      sourceLabel: 'Kunshan government food profile',
      sourceDate: 'May 2025 food profile and branch address listing',
      sourceDateZh: '2025年5月昆山美食资料及门店地址',
      addressSourceUrl: 'https://ks.bendibao.com/wangdian/dian/4303208.shtm',
      menuSourceUrl: 'https://you.ctrip.com/food/kunshan77/136194192.html'
    },
    {
      id: 'tai-shang-huang', name: 'Tai Shang Huang · City Park', cn: '泰上皇泰国料理餐厅（城市公园店）',
      cuisine: 'thai', cuisineLabel: 'Thai · 泰国菜',
      area: areas.east, address: '昆山经济技术开发区黑龙江北路88号沪士广场A座1层',
      note: 'The branch listing puts it between Starbucks and Chang Hwa Bank on the ground floor.',
      noteZh: '资料显示门店位于一楼，星巴克与彰化银行之间。',
      sourceUrl: 'https://you.ctrip.com/food/kunshan77/8001339.html',
      sourceLabel: 'Ctrip branch listing and dishes'
    },
    {
      id: 'maru-ramen', name: 'Maru Ramen · Huanghe North Road', cn: '丸匠食堂（黄河北路店）',
      cuisine: 'japanese', cuisineLabel: 'Japanese · 日料',
      area: areas.east, address: '昆山市黄河北路170号保昆商苑2栋018号',
      note: 'A ramen stop with pork-broth noodles and fried chicken listed for this branch.',
      noteZh: '这家门店的资料列有豚骨拉面和日式炸鸡。',
      sourceUrl: 'https://you.ctrip.com/food/77/130100195.html',
      sourceLabel: 'Ctrip branch listing and dishes'
    },
    {
      id: 'xuefeng-northwest', name: 'Xuefeng Northwest Kitchen', cn: '清真·西北雪峰美食',
      cuisine: 'xinjiang', cuisineLabel: 'Xinjiang & Northwest · 新疆及西北菜',
      area: areas.zhoushi, address: '昆山市周市镇东方路28号（近新镇中学）',
      note: 'A Northwest Chinese kitchen near Xinzhen Middle School. Ask how many people a chicken platter serves.',
      noteZh: '新镇中学附近的西北菜馆。点大盘鸡前可以先问适合几个人分享。',
      sourceUrl: 'https://www.ksbbs.com/read-htm-tid-6721796.html',
      sourceLabel: 'September 2026 Kunshan local listing',
      menuSourceUrl: 'https://www.ksbbs.com/m/readSimple.php?tid=6711020',
      addressSourceUrl: 'https://hk.trip.com/restaurant/china/suzhou/detail/restaurant-16012679/'
    },
    {
      id: 'huiyuanchun-vegetarian', name: 'Huiyuanchun Vegetarian Buffet · Qingyang Wanda', cn: '荟园春全民素食自助餐厅（昆山青阳万达店）',
      cuisine: 'chinese', cuisineLabel: 'Vegetarian buffet · 素食自助',
      area: areas.zhoushi, address: '昆山市周市镇青阳万达广场金街',
      note: 'Find it along Wanda Golden Street. Published reports describe a vegetarian buffet with a rotating selection.',
      noteZh: '位于青阳万达广场金街。公开资料介绍这是素食自助，菜品会轮换。',
      sourceUrl: vegetarianGuide,
      sourceLabel: 'Sustainable DKU student guide',
      menuSourceUrl: 'https://www.sohu.com/a/934034803_100123305'
    },
    {
      id: 'yijia-huaqiao', name: 'Yijia Chinese Kitchen · Huaqiao', cn: '忆家中国菜馆（花桥店）',
      cuisine: 'chinese', cuisineLabel: 'Chinese homestyle · 家常菜',
      area: areas.huaqiao, address: '昆山市花桥镇花望路367号',
      note: 'The listing places it near Huaqiao’s Huaxi Park metro exit 2. The fish dish is a shared option.',
      noteZh: '资料显示门店靠近花溪公园地铁站2号口。酸菜鱼适合分享。',
      sourceUrl: 'https://you.ctrip.com/food/77/11118274.html',
      sourceLabel: 'Ctrip branch listing and dishes'
    },
    {
      id: 'haidilao-wanda', name: 'Haidilao · Development Zone Wanda', cn: '海底捞火锅（经开万达店）',
      cuisine: 'hotpot', cuisineLabel: 'Chinese hot pot · 火锅',
      area: areas.south, address: '昆山市衡山路58号经开万达广场5层次主2',
      note: 'A group lunch option on the fifth floor. Ask about broth, ingredient and sauce prices separately.',
      noteZh: '门店在万达广场五楼，适合几个人一起吃。锅底、涮菜和调料可以分别询价。',
      sourceUrl: 'https://you.ctrip.com/food/kunshan77/119404105.html',
      sourceLabel: 'Ctrip branch listing and dishes'
    },
    {
      id: 'aozao-lujia', name: 'Aozao Noodle House · Lujia', cn: '奥灶馆（陆家店）',
      cuisine: 'jiangnan', cuisineLabel: 'Kunshan noodles · 昆山面食',
      area: areas.lujia, address: '昆山市陆家镇菉溪路76号',
      note: 'The Lujia branch serves the local Aozao noodle style. Branch coverage lists fish and duck toppings.',
      noteZh: '陆家店供应昆山奥灶面，门店报道列有爆鱼和卤鸭口味。',
      sourceUrl: lujiaSource,
      sourceLabel: 'Lujia government food guide',
      menuSourceUrl: 'https://www.ksbbs.com/m/readSimple.php?tid=6722515'
    },
    {
      id: 'orange-tree-lujia', name: 'Orange Tree Restaurant · Lujia', cn: '桔子树餐厅（陆家店）',
      cuisine: 'cantonese', cuisineLabel: 'Cantonese claypot dishes · 粤式煲仔饭',
      area: areas.lujia, address: '昆山市陆家镇朱家弄27-2号',
      note: 'Lujia’s food guide highlights the cured-meat claypot rice.',
      noteZh: '陆家美食指南推荐了这家店的腊味煲仔饭。',
      sourceUrl: 'https://us.trip.com/restaurant/china/kunshan/detail/restaurant-42085208/',
      sourceLabel: 'Trip.com branch listing',
      menuSourceUrl: lujiaSource
    },
    {
      id: 'hexiangzhai-jinxi', name: 'Hexiangzhai Noodles · Jinxi', cn: '合香斋·奥灶面（锦溪店）',
      cuisine: 'jiangnan', cuisineLabel: 'Jiangnan noodles & wontons · 江南面点',
      area: areas.jinxi, address: '昆山市锦溪镇菱荡湾9号（游船码头）',
      note: 'A noodle and wonton stop near the boat pier at Jinxi.',
      noteZh: '锦溪游船码头附近的面馆，也有馄饨。',
      sourceUrl: 'https://you.ctrip.com/food/77/119400067.html',
      sourceLabel: 'Ctrip branch listing and dishes'
    },
    {
      id: 'wan-san-laolu', name: 'Wan San Laolu · Zhouzhuang', cn: '万三捞卤',
      cuisine: 'jiangnan', cuisineLabel: 'Water-town braised dishes · 水乡卤味',
      area: areas.zhouzhuang, address: '昆山市周庄镇南市街03号（沈厅酒家对面）',
      note: 'Try the braised pork hock with friends. Check scenic-area entry rules before going.',
      noteZh: '可以和朋友分享万三卤蹄。出发前请查看古镇景区的入园规则。',
      sourceUrl: zhouzhuangSource,
      sourceLabel: 'Zhouzhuang tourism food directory',
      addressSourceUrl: 'https://www.zhouzhuang.net/service_7.html'
    },
    {
      id: 'xin-zhen-yuan', name: 'Xin Zhen Yuan · Zhouzhuang', cn: '鑫震源（周庄店）',
      cuisine: 'jiangnan', cuisineLabel: 'Suzhou street food · 苏式小吃',
      area: areas.zhouzhuang, address: '昆山市周庄镇中市街79–80号',
      note: 'A snack stop on the old streets, with shrimp buns and wontons in the tourism guide.',
      noteZh: '古镇老街上的小吃店，旅游指南列有大虾生煎和虾肉小馄饨。',
      sourceUrl: zhouzhuangSource,
      sourceLabel: 'Zhouzhuang tourism food directory',
      addressSourceUrl: 'https://www.zhouzhuang.net/service_7.html'
    },
    {
      id: 'baisheng-xiemaqiao', name: 'Baisheng Renjia · Xiemaqiao', cn: '百盛人家（歇马桥店）',
      cuisine: 'jiangnan', cuisineLabel: 'Suzhou dishes · 苏帮菜',
      area: areas.qiandeng, address: '昆山市千灯镇歇马桥村四组8号',
      note: 'A restaurant in historic Xiemaqiao village. The listing names Suzhou shrimp noodles.',
      noteZh: '歇马桥古村里的餐厅，门店资料列有苏式五虾面。',
      sourceUrl: 'https://you.ctrip.com/food/77/136623752.html',
      sourceLabel: 'Ctrip branch listing and dishes',
      addressSourceUrl: 'https://www.ksrmtzx.com/news/detail/148733'
    },
    {
      id: 'shanshui-bacheng', name: 'Shanshui Crab Restaurant · Bacheng', cn: '山水蟹庄·阳澄湖农家菜·蟹全友（巴城蟹舫苑店）',
      cuisine: 'jiangnan', cuisineLabel: 'Yangcheng Lake dishes · 阳澄湖农家菜',
      area: areas.bacheng, address: '昆山市巴城镇迎宾西路蟹舫苑A区109号',
      note: 'A shared-meal spot in Bacheng. Ask what lake fish and seasonal dishes are available.',
      noteZh: '巴城的农家菜餐厅，适合多人分享。到店可问当天有哪些湖鲜和时令菜。',
      sourceUrl: 'https://you.ctrip.com/food/77/17051238.html',
      sourceLabel: 'Ctrip branch listing and dishes'
    }
  ];

  const meals = [
    {
      id: 'aozao-noodles', name: 'Fried-fish Aozao noodles', cn: '红油爆鱼面', cuisine: 'jiangnan',
      kind: 'Noodles · 面', spice: 'Variable', aliases: 'ao zao mian hong you bao yu 昆山奥灶面 爆鱼面',
      description: 'A Kunshan bowl with thin noodles, dark broth and a piece of fried fish.',
      descriptionZh: '昆山的特色汤面，细面配深色汤底和一块爆鱼。',
      order: '请给我一碗红油爆鱼面。', pinyin: 'Qǐng gěi wǒ yì wǎn hóngyóu bàoyú miàn.',
      english: 'One bowl of fried-fish Aozao noodles, please.',
      tip: 'Ask for the fish topping on the side with 爆鱼另放, and watch for bones.',
      tipZh: '想让爆鱼单独放，可以说“爆鱼另放”。吃鱼时注意鱼刺。',
      placeIds: ['aozao-tinglin', 'aozao-lujia']
    },
    {
      id: 'braised-duck-aozao', name: 'Braised-duck Aozao noodles', cn: '白汤卤鸭面', cuisine: 'jiangnan',
      kind: 'Noodles · 面', spice: 'Mild', aliases: 'bai tang lu ya mian 白湯滷鴨面 鸭面 aozao',
      description: 'A pale-broth version of Aozao noodles topped with braised duck.',
      descriptionZh: '奥灶面的白汤口味，配卤鸭浇头。',
      order: '请给我一碗白汤卤鸭面。', pinyin: 'Qǐng gěi wǒ yì wǎn báitāng lǔyā miàn.',
      english: 'One bowl of white-broth duck noodles, please.',
      tip: '白汤 is the pale broth. Ask about any extra toppings before adding them.',
      tipZh: '“白汤”指浅色汤底。加浇头前可以先问价格。',
      placeIds: ['aozao-lujia']
    },
    {
      id: 'thai-basil-pork', name: 'Thai basil pork rice', cn: '泰式打抛猪肉饭', cuisine: 'thai',
      kind: 'Rice · 饭', spice: 'Spicy', aliases: 'pad kra pao pad krapow da pao zhu rou fan 打拋豬肉飯 罗勒 猪肉',
      description: 'Minced pork, basil and chilli served with rice.',
      descriptionZh: '猪肉末和罗勒、辣椒炒香，搭配米饭。',
      order: '请给我一份打抛猪肉饭，少放辣椒。', pinyin: 'Qǐng gěi wǒ yí fèn dǎpāo zhūròu fàn, shǎo fàng làjiāo.',
      english: 'One Thai basil pork rice, with less chilli, please.',
      tip: 'Ask 这个饭有配煎蛋吗？ if you want to know whether it comes with a fried egg.',
      tipZh: '想知道是否配煎蛋，可以问“这个饭有配煎蛋吗？”',
      placeIds: ['tai-shang-huang']
    },
    {
      id: 'tom-yum-shrimp', name: 'Tom yum shrimp soup', cn: '冬阴功虾汤', cuisine: 'thai',
      kind: 'Soup · 汤', spice: 'Spicy', aliases: 'tom yam goong dong yin gong xia tang 冬蔭功 泰式酸辣虾汤',
      description: 'A hot and sour shrimp soup with fragrant aromatics.',
      descriptionZh: '带有香料香气的泰式酸辣虾汤。',
      order: '请给我一份冬阴功虾汤。', pinyin: 'Qǐng gěi wǒ yí fèn dōngyīngōng xiātāng.',
      english: 'One tom yum shrimp soup, please.',
      tip: 'Ask if rice comes separately. The soup contains shrimp.',
      tipZh: '可以问米饭是否另点。汤里含虾。',
      placeIds: ['tai-shang-huang']
    },
    {
      id: 'pineapple-fried-rice', name: 'Pineapple seafood fried rice', cn: '凤梨海鲜炒饭', cuisine: 'thai',
      kind: 'Rice · 饭', spice: 'Variable', aliases: 'pineapple rice feng li hai xian chao fan 菠萝海鲜炒饭 鳳梨炒飯',
      description: 'Fried rice with pineapple and a mix of seafood.',
      descriptionZh: '凤梨和海鲜搭配炒饭。',
      order: '请给我一份凤梨海鲜炒饭。', pinyin: 'Qǐng gěi wǒ yí fèn fènglí hǎixiān chǎofàn.',
      english: 'One pineapple seafood fried rice, please.',
      tip: 'Ask 里面有哪些海鲜？ to check which seafood is included.',
      tipZh: '想确认海鲜种类，可以问“里面有哪些海鲜？”',
      placeIds: ['tai-shang-huang']
    },
    {
      id: 'mango-sticky-rice', name: 'Mango sticky rice', cn: '芒果糯米饭', cuisine: 'thai',
      kind: 'Dessert · 甜点', spice: 'Mild', aliases: 'mang guo nuo mi fan 芒果飯 椰浆糯米饭 dessert',
      description: 'Sweet sticky rice served with mango, usually finished with coconut sauce.',
      descriptionZh: '甜糯米饭配芒果，通常浇上椰浆。',
      order: '请给我一份芒果糯米饭。', pinyin: 'Qǐng gěi wǒ yí fèn mángguǒ nuòmǐfàn.',
      english: 'One mango sticky rice, please.',
      tip: 'This is a dessert or snack. Share it after lunch if you want just a few bites.',
      tipZh: '这道适合当甜点或小吃。午饭后可以和朋友分着尝。',
      placeIds: ['tai-shang-huang']
    },
    {
      id: 'shrimp-rice-paper-rolls', name: 'Vietnamese-style shrimp rolls', cn: '越南鲜虾米纸卷', cuisine: 'vietnamese',
      kind: 'Rolls · 卷', spice: 'Mild', aliases: 'goi cuon gỏi cuốn shrimp summer rolls yue nan xian xia mi zhi juan 越南春卷',
      description: 'Fresh shrimp and fillings wrapped in thin, translucent rice paper.',
      descriptionZh: '鲜虾和配料裹在薄薄的半透明米纸里。',
      order: '请给我一份鲜虾米纸卷。', pinyin: 'Qǐng gěi wǒ yí fèn xiānxiā mǐzhǐjuǎn.',
      english: 'One serving of fresh shrimp rice-paper rolls, please.',
      tip: 'The Thai restaurant lists this Vietnamese-style starter. Ask about the dipping sauce.',
      tipZh: '这家泰餐厅的资料列有这道越南风味前菜，可以问问搭配的蘸料。',
      placeIds: ['tai-shang-huang']
    },
    {
      id: 'tonkotsu-ramen', name: 'Tonkotsu ramen', cn: '豚骨拉面', cuisine: 'japanese',
      kind: 'Noodles · 面', spice: 'Mild', aliases: 'tun gu la mian 豚骨拉麵 日式拉面 pork broth ramen',
      description: 'Japanese noodles in a rich pork-bone broth.',
      descriptionZh: '日式拉面配浓郁的猪骨汤。',
      order: '请给我一碗豚骨拉面。', pinyin: 'Qǐng gěi wǒ yì wǎn túngǔ lāmiàn.',
      english: 'One bowl of tonkotsu ramen, please.',
      tip: '豚骨 is pork bone. Ask whether an egg or other topping costs extra.',
      tipZh: '“豚骨”指猪骨。可以问鸡蛋等配料是否另外收费。',
      placeIds: ['maru-ramen']
    },
    {
      id: 'karaage', name: 'Japanese fried chicken', cn: '日式炸鸡', cuisine: 'japanese',
      kind: 'Chicken · 鸡', spice: 'Mild', aliases: 'karaage ri shi zha ji 唐扬炸鸡 唐揚げ 丸匠炸鸡',
      description: 'Bite-sized pieces of crisp fried chicken, often ordered as a side.',
      descriptionZh: '一口大小的酥脆炸鸡，常作为配菜点。',
      order: '请给我一份日式炸鸡。', pinyin: 'Qǐng gěi wǒ yí fèn Rìshì zhájī.',
      english: 'One serving of Japanese fried chicken, please.',
      tip: '一份有几块？ is a quick way to check how many pieces come in an order.',
      tipZh: '想确认份量，可以问“一份有几块？”',
      placeIds: ['maru-ramen']
    },
    {
      id: 'xinjiang-chicken', name: 'Xinjiang big-plate chicken', cn: '新疆大盘鸡', cuisine: 'xinjiang',
      kind: 'Chicken · 鸡', spice: 'Spicy', aliases: 'da pan ji 大盤雞 新疆 土豆 大盘鸡',
      description: 'A platter of chicken and potatoes in a spiced sauce. Noodles can soak up the sauce.',
      descriptionZh: '鸡肉与土豆炖成一大盘，酱汁也适合拌面。',
      order: '请问大盘鸡有小份吗？', pinyin: 'Qǐngwèn dàpánjī yǒu xiǎofèn ma?',
      english: 'Do you have a small portion of big-plate chicken?',
      tip: 'Ask how many it serves and whether noodles are included.',
      tipZh: '点之前可以问适合几人分享，以及是否配面。',
      placeIds: ['xuefeng-northwest']
    },
    {
      id: 'lamb-pilaf', name: 'Xinjiang lamb pilaf', cn: '羊腿抓饭', cuisine: 'xinjiang',
      kind: 'Rice · 饭', spice: 'Mild', aliases: 'polo polow shou zhua fan yang tui zhua fan 羊肉抓饭 手抓飯',
      description: 'Rice cooked with lamb and carrots. The listing names a lamb-leg version.',
      descriptionZh: '米饭与羊肉、胡萝卜一起烹煮，这家店的资料列有羊腿抓饭。',
      order: '请给我一份羊腿抓饭。', pinyin: 'Qǐng gěi wǒ yí fèn yángtuǐ zhuāfàn.',
      english: 'One lamb-leg pilaf, please.',
      tip: 'Confirm whether the listed portion is sized for one person.',
      tipZh: '可以先确认这份抓饭是否适合一个人吃。',
      placeIds: ['xuefeng-northwest']
    },
    {
      id: 'vegetarian-buffet', name: 'Vegetarian buffet lunch', cn: '素食自助', cuisine: 'chinese',
      kind: 'Buffet · 自助餐', spice: 'Variable', aliases: 'su shi zi zhu vegetarian plant tofu vegetable buns 素食 豆腐 自助',
      description: 'A rotating vegetarian buffet. Reports mention tofu dishes, steamed buns and vegetables.',
      descriptionZh: '轮换供应的素食自助。报道提到豆腐菜、包子和蔬菜。',
      order: '请问素食自助怎么收费？', pinyin: 'Qǐngwèn sùshí zìzhù zěnme shōufèi?',
      english: 'How much does the vegetarian buffet cost?',
      tip: 'Check the day’s price and ask about eggs or dairy if you avoid them.',
      tipZh: '先问当天的价格。若不吃蛋奶，可以确认当天菜品的配料。',
      placeIds: ['huiyuanchun-vegetarian']
    },
    {
      id: 'sauerkraut-fish', name: 'Fish with pickled mustard greens', cn: '酸菜鱼', cuisine: 'sichuan',
      kind: 'Fish · 鱼', spice: 'Spicy', aliases: 'suan cai yu 酸菜魚 pickled fish sauerkraut fish',
      description: 'Slices of fish in a tart broth with pickled mustard greens.',
      descriptionZh: '鱼片与酸菜煮成一锅，汤底酸香。',
      order: '请问酸菜鱼有小份吗？', pinyin: 'Qǐngwèn suāncàiyú yǒu xiǎofèn ma?',
      english: 'Do you have a small serving of fish with pickled greens?',
      tip: 'A sharing dish. Ask how spicy it is and whether plain rice is separate.',
      tipZh: '适合分享。可以问辣度，以及白米饭是否另点。',
      placeIds: ['yijia-huaqiao']
    },
    {
      id: 'tomato-hotpot', name: 'Tomato hot pot', cn: '番茄火锅', cuisine: 'hotpot',
      kind: 'Hot pot · 火锅', spice: 'Mild', aliases: 'fan qie huo guo tomato soup base hotpot 番茄鍋底 西红柿火锅',
      description: 'A tomato broth for cooking vegetables, noodles and other ingredients at the table.',
      descriptionZh: '番茄锅底，可在桌上涮蔬菜、面条和其他食材。',
      order: '请给我们一个番茄锅底。', pinyin: 'Qǐng gěi wǒmen yí ge fānqié guōdǐ.',
      english: 'A tomato hot-pot broth for our table, please.',
      tip: 'The broth and ingredients are separate orders. Check what the broth contains if you have dietary needs.',
      tipZh: '锅底和涮菜分别点。有饮食要求时先问锅底用料。',
      placeIds: ['haidilao-wanda']
    },
    {
      id: 'claypot-rice', name: 'Cured-meat claypot rice', cn: '腊味煲仔饭', cuisine: 'cantonese',
      kind: 'Rice · 饭', spice: 'Mild', aliases: 'lap mei bo zai fan la wei bao zai fan 臘味煲仔飯 广式煲仔饭',
      description: 'Rice cooked in a clay pot with Cantonese cured meats and a crisp base.',
      descriptionZh: '砂锅里的米饭搭配粤式腊味，锅底带有脆锅巴。',
      order: '请给我一份腊味煲仔饭。', pinyin: 'Qǐng gěi wǒ yí fèn làwèi bāozǎifàn.',
      english: 'One cured-meat claypot rice, please.',
      tip: 'Ask how long it takes if you have a short lunch break.',
      tipZh: '午休时间短的话，可以先问这道饭需要等多久。',
      placeIds: ['orange-tree-lujia']
    },
    {
      id: 'jinxi-duck-noodles', name: 'Duck-leg noodle soup', cn: '鸭腿面', cuisine: 'jiangnan',
      kind: 'Noodles · 面', spice: 'Mild', aliases: 'ya tui mian 鸭腿汤面 鴨腿麵 锦溪奥灶面',
      description: 'A bowl of soup noodles with a duck leg on top.',
      descriptionZh: '汤面配一只鸭腿。',
      order: '请给我一碗鸭腿面。', pinyin: 'Qǐng gěi wǒ yì wǎn yātuǐ miàn.',
      english: 'One bowl of duck-leg noodles, please.',
      tip: 'The Jinxi listing names the duck leg as a topping. Ask if any extra greens are available.',
      tipZh: '锦溪这家门店的资料列有鸭腿浇头。想加青菜可以先问。',
      placeIds: ['hexiangzhai-jinxi']
    },
    {
      id: 'pork-greens-wontons', name: 'Pork and shepherd’s purse wontons', cn: '荠菜猪肉大馄饨', cuisine: 'jiangnan',
      kind: 'Dumplings · 饺子', spice: 'Mild', aliases: 'ji cai zhu rou da hun tun 薺菜豬肉大餛飩 shepherds purse wonton',
      description: 'Large wontons with pork and shepherd’s purse greens, served in broth.',
      descriptionZh: '猪肉和荠菜作馅的大馄饨，盛在汤里。',
      order: '请给我一碗荠菜猪肉大馄饨。', pinyin: 'Qǐng gěi wǒ yì wǎn jìcài zhūròu dà húntun.',
      english: 'One bowl of large pork and shepherd’s purse wontons, please.',
      tip: '荠菜 is the leafy filling. This version contains pork.',
      tipZh: '“荠菜”是馅里的青菜，这款馄饨含猪肉。',
      placeIds: ['hexiangzhai-jinxi']
    },
    {
      id: 'wansan-pork', name: 'Wan San braised pork hock', cn: '万三卤蹄', cuisine: 'jiangnan',
      kind: 'Pork · 猪肉', spice: 'Mild', aliases: 'wan san ti lu ti 万三蹄 萬三蹄 周庄 pork knuckle pork hock',
      description: 'A Zhouzhuang dish of slow-braised pork hock, usually shared.',
      descriptionZh: '周庄风味的慢卤猪蹄，通常适合多人分享。',
      order: '请问万三卤蹄有小份吗？', pinyin: 'Qǐngwèn Wànsān lǔtí yǒu xiǎofèn ma?',
      english: 'Do you have a small portion of Wan San braised pork hock?',
      tip: 'Ask about the size and total cost before sharing an order.',
      tipZh: '分享前可以先问份量和这一份的总价。',
      placeIds: ['wan-san-laolu']
    },
    {
      id: 'shrimp-shengjian', name: 'Pan-fried shrimp buns', cn: '大虾生煎', cuisine: 'jiangnan',
      kind: 'Buns · 包子', spice: 'Mild', aliases: 'da xia sheng jian shrimp shengjian 生煎包 霸王大虾生煎 大蝦生煎',
      description: 'Pan-fried buns with shrimp filling and a crisp base.',
      descriptionZh: '鲜虾作馅的生煎包，底部煎得酥脆。',
      order: '请给我一份大虾生煎。', pinyin: 'Qǐng gěi wǒ yí fèn dàxiā shēngjiān.',
      english: 'One serving of pan-fried shrimp buns, please.',
      tip: 'The filling can be very hot. Ask how many buns are in a portion.',
      tipZh: '内馅可能很烫，先放一放。也可以问“一份有几个？”',
      placeIds: ['xin-zhen-yuan']
    },
    {
      id: 'zhouzhuang-shrimp-wontons', name: 'Small shrimp wontons', cn: '虾肉小馄饨', cuisine: 'jiangnan',
      kind: 'Dumplings · 饺子', spice: 'Mild', aliases: 'xia rou xiao hun tun 小餛飩 虾馄饨 shrimp wonton soup',
      description: 'Small wontons with shrimp filling, served in a bowl of soup.',
      descriptionZh: '一碗汤里的虾肉小馄饨，皮薄个头小。',
      order: '请给我一碗虾肉小馄饨。', pinyin: 'Qǐng gěi wǒ yì wǎn xiāròu xiǎo húntun.',
      english: 'One bowl of small shrimp wontons, please.',
      tip: 'Ask about the filling and broth if you avoid pork or have a shellfish allergy.',
      tipZh: '不吃猪肉或对甲壳类过敏时，点单前请确认馅料和汤底。',
      placeIds: ['xin-zhen-yuan']
    },
    {
      id: 'shrimp-noodles-suzhou', name: 'Suzhou shrimp noodles', cn: '苏式五虾面', cuisine: 'jiangnan',
      kind: 'Noodles · 面', spice: 'Mild', aliases: 'su shi wu xia mian 蘇式五蝦麵 五虾面 river shrimp noodles',
      description: 'A Suzhou noodle dish built around river shrimp toppings.',
      descriptionZh: '以河虾浇头为特色的苏式面条。',
      order: '请问今天有苏式五虾面吗？', pinyin: 'Qǐngwèn jīntiān yǒu Sūshì wǔxiā miàn ma?',
      english: 'Do you have Suzhou shrimp noodles today?',
      tip: 'Ask if the shrimp topping is available before travelling specifically for it.',
      tipZh: '如果专程去吃，可以先问当天有没有这份虾浇头。',
      placeIds: ['baisheng-xiemaqiao']
    },
    {
      id: 'whitebait-eggs', name: 'Whitebait scrambled eggs', cn: '银鱼炒蛋', cuisine: 'jiangnan',
      kind: 'Eggs · 蛋', spice: 'Mild', aliases: 'yin yu chao dan 銀魚炒蛋 whitebait egg lake fish',
      description: 'Soft scrambled eggs with tiny whitebait, a regional lake-fish dish.',
      descriptionZh: '小银鱼与鸡蛋一起炒成的湖鲜菜。',
      order: '请给我一份银鱼炒蛋。', pinyin: 'Qǐng gěi wǒ yí fèn yínyú chǎodàn.',
      english: 'One serving of whitebait scrambled eggs, please.',
      tip: 'Order it to share with rice. It contains fish and eggs.',
      tipZh: '可以配米饭一起分享。这道菜含鱼和鸡蛋。',
      placeIds: ['shanshui-bacheng']
    }
  ];

  window.LUNCH_KUNSHAN = {
    cuisines,
    meals,
    places: places.map(place => ({
      sourceDate: 'Listing checked 3 Dec 2026',
      sourceDateZh: '资料查阅于2026年12月3日',
      ...place,
      dishes: meals.filter(meal => meal.placeIds.includes(place.id)).map(meal => meal.name + ' · ' + meal.cn)
    })),
    mealDetails: {
      'vegetarian-buffet': {
        verifiedDiet: ['vegetarian'],
        dietEvidence: { placeId: 'huiyuanchun-vegetarian', sourceUrl: vegetarianGuide, level: 'reported' },
        noteEn: 'The student guide and 2025 coverage describe a vegetarian buffet. Ask the restaurant about the day’s ingredients.',
        noteZh: '学生指南和2025年的报道均介绍这是素食自助。当天的具体配料请向餐厅确认。'
      }
    }
  };
})();
