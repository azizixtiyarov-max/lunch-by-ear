/* Chinese reading aids and dietary evidence. Candidate recipes are not dietary guarantees. */
(() => {
  'use strict';
  const details = {
    scallion: {
      descriptionZh:'细面拌上葱油与酱油，做法简单，葱香浓郁。',
      tipZh:'拌面是拌好酱汁的面条。点餐前可以问：“多少钱一碗？”',
      soundTitleZh:'案板上的葱', soundZh:'三阵短促的切葱声，接着是刀面扫过案板的声音。',
      dietaryCandidate:['vegetarian','vegan','no-pork'],
      noteEn:'Ask whether the noodles, scallion oil and sauce contain egg, lard or other animal ingredients.',
      noteZh:'请确认面条、葱油与酱汁是否含鸡蛋、猪油或其他动物成分。'
    },
    dumplings:{descriptionZh:'底部煎得酥脆，上层柔软。可以先蘸一点醋试试。',tipZh:'可以问：“一份有几个？”也请确认馅料。',soundTitleZh:'锅里的锅贴',soundZh:'热油噼啪作响，接着锅铲从锅贴底下滑过。',dietaryCandidate:[],noteEn:'Fillings often contain meat. The current filling has not been confirmed.',noteZh:'馅料常含肉类，目前尚未确认具体馅料。'},
    tomato:{descriptionZh:'番茄汁与嫩炒蛋盖在米饭上，饱腹又容易点单。',tipZh:'菜单上也可能写“西红柿炒鸡蛋”，指的是同一道番茄炒蛋。',soundTitleZh:'炒勺碰着铁锅',soundZh:'炒勺绕着锅转，番茄和鸡蛋在热锅里滋滋作响。',dietaryCandidate:['vegetarian','no-pork'],noteEn:'Contains egg. Ask whether cooking fat or stock contains meat; vegetarian preparation is not confirmed.',noteZh:'含鸡蛋。请确认炒菜油与高汤是否含肉类成分；尚未确认素食做法。'},
    wonton:{descriptionZh:'薄皮馄饨配清汤。选购前，先看菜单上的馅料说明。',tipZh:'小馄饨与大馄饨的大小、馅料和份量都可能不同。',soundTitleZh:'一勺热汤',soundZh:'汤勺舀起热汤倒入碗中，轻轻碰到碗沿。',dietaryCandidate:[],noteEn:'The filling and broth may contain pork, shrimp or other animal ingredients.',noteZh:'馅料与汤底可能含猪肉、虾或其他动物成分。'},
    rice:{descriptionZh:'米饭与蔬菜在热锅中翻炒，加上辣椒调味。点餐前可以先问辣度。',tipZh:'“少放辣椒”是少辣，“不放辣椒”是不加辣椒。',soundTitleZh:'米饭与热铁锅',soundZh:'米粒扫过锅面，每次颠锅都响起一阵沙沙声。',dietaryCandidate:['vegetarian','no-pork'],noteEn:'Ask about egg, meat, cooking fat and sauces; the dish name does not confirm its ingredients.',noteZh:'请确认是否含鸡蛋、肉类、猪油或荤酱料，不能仅凭菜名判断。'},
    'beef-noodles':{descriptionZh:'热汤、面条与牛肉片搭配成一碗面，辣椒油通常可以另加。',tipZh:'可以选择“小碗”或“大碗”，并确认价格与配料。',dietaryCandidate:['no-pork'],noteEn:'Beef is named, but stock and other ingredients are unverified. No-pork or halal suitability is not confirmed.',noteZh:'菜名含牛肉，但汤底及其他配料未核实；尚未确认无猪肉或清真做法。'},
    xiaolongbao:{descriptionZh:'小巧的蒸包里带着热汤汁，入口前先稍微晾凉。',tipZh:'“一笼”指一笼蒸包，可以先问一笼有几个。',dietaryCandidate:[],noteEn:'Common versions contain pork and meat-based soup. Ask about the filling.',noteZh:'常见做法含猪肉与肉汤，请向店家确认馅料。'},
    'mapo-tofu':{descriptionZh:'嫩豆腐配上辣椒、花椒酱汁，米饭通常需要另外点。',tipZh:'这道菜常含肉末。如需素食，请先确认能否做无肉、无荤汤的版本。',dietaryCandidate:[],noteEn:'The standard dish often contains minced meat. A vegetarian version would require a separate request.',noteZh:'常见做法含肉末；素食版本需要另外向厨房提出要求并确认。'},
    bibimbap:{descriptionZh:'米饭配蔬菜、其他配料与拌饭酱。石锅版本底部可能有焦香锅巴。',tipZh:'“酱另放”表示把酱汁单独装，也请确认包含哪些配料。',dietaryCandidate:['vegetarian','no-pork'],noteEn:'Ask about meat toppings, egg and the sauce. A vegetable-heavy bowl is not necessarily vegetarian.',noteZh:'请确认肉类配料、鸡蛋和酱汁；蔬菜多不代表一定是素食。'},
    'korean-chicken':{descriptionZh:'不同餐厅提供烤鸡或炸鸡。独自用餐时，先确认是否有单人份。',tipZh:'Goobne 以烤鸡为特色，请向大渔湾门店确认酱汁、份量和当天菜单。',placeNoteZh:'一份昆山杜克校友指南介绍了 Goobne 的韩式烤鸡。请向大渔湾门店确认份量、酱汁和价格。',dietaryCandidate:['no-pork'],noteEn:'Ask about sauces and other ingredients. Chicken alone does not establish no-pork preparation.',noteZh:'请确认酱汁及其他配料；鸡肉菜品不等于已确认无猪肉成分。'},
    pizza:{descriptionZh:'番茄、马苏里拉奶酪与罗勒的经典搭配，整张披萨可以和朋友分享。',tipZh:'可以问：“披萨多大？”并确认配料与菜单价格。',placeNoteZh:'品牌资料介绍了玛格丽特披萨，中国意大利商会另有大渔湾门店信息。请确认该门店的现行菜单。',dietaryCandidate:['vegetarian','no-pork'],noteEn:'Contains dairy. Ask about cheese ingredients and toppings before choosing it for a vegetarian diet.',noteZh:'含乳制品。如需素食，请确认奶酪成分与其他配料。'},
    pasta:{descriptionZh:'意大利面配番茄酱汁，是浏览意餐菜单时一个容易询问的选项。',tipZh:'请确认是否加入奶酪、肉类或海鲜，各家厨房做法不同。',placeNoteZh:'Mammamia 品牌资料提到意大利面；番茄口味是点餐建议，具体酱汁需向大渔湾门店确认。',dietaryCandidate:['vegetarian','vegan','no-pork'],noteEn:'Ask whether the pasta contains egg and whether the sauce includes butter, cheese, meat or seafood.',noteZh:'请确认面条是否含鸡蛋，以及酱汁是否含黄油、奶酪、肉或海鲜。'},
    burger:{descriptionZh:'面包夹牛肉饼，配料依厨房而定。配菜可能另外收费。',tipZh:'“套餐”通常包含多种搭配，请确认是否包含薯条和饮料。',placeNoteZh:'KunChef 的公开门店资料列有安格斯牛肉汉堡。请确认当天菜单和价格。',dietaryCandidate:['no-pork'],noteEn:'Check for bacon, mixed-meat patties and sauce ingredients; no-pork preparation has not been verified.',noteZh:'请确认是否含培根、混合肉饼或含肉酱汁；尚未核实无猪肉做法。'},
    curry:{descriptionZh:'浓咖喱酱配米饭，蔬菜、鸡肉或炸排配料依餐厅而定。',tipZh:'点餐前问清配料，蔬菜配料不代表咖喱酱不含肉。',dietaryCandidate:[],noteEn:'Curry sauce and cutlets may contain meat or animal stock. Ingredients are unverified.',noteZh:'咖喱酱与炸排可能含肉类或荤高汤，具体成分尚未核实。'},
    'vegetable-bun':{descriptionZh:'热乎的菜菇包适合课间垫肚子，先看看蒸柜当天有什么。',tipZh:'一个包子可能更适合作为点心，请确认份量和配料。',placeNoteZh:'2024 年 11 月的 DKU Plant Futures 指南列出了校内全家的菜菇包，请确认今天是否有售。',dietaryCandidate:['vegetarian','vegan','no-pork'],verifiedDiet:['vegetarian'],noteEn:'Reported as vegetarian by DKU Plant Futures in November 2024. Confirm today’s ingredients; vegan preparation is not verified.',noteZh:'DKU Plant Futures 在 2024 年 11 月将其列为素食选项。请确认当天配料；尚未核实纯素做法。',dietEvidence:{level:'published-student-report',sourceUrl:'https://dku-plant-futures.github.io/guide/#-familymart',date:'2024-11-23',placeId:'familymart-dku'}},
    'veg-burger':{descriptionZh:'昆山杜克学生指南提到，附近的鲨鱼堡堡提供素食汉堡。',tipZh:'如果有饮食要求，请确认饼体、酱汁和制作方式。',placeNoteZh:'2024 年 11 月的 DKU Plant Futures 指南提到这款素食汉堡，当前是否有售仍需确认。',dietaryCandidate:['vegetarian','no-pork'],verifiedDiet:['vegetarian'],noteEn:'Reported as vegetarian by DKU Plant Futures in November 2024. Check today’s patty and sauces; this is not a restaurant certification.',noteZh:'DKU Plant Futures 在 2024 年 11 月将其列为素食选项。请确认当前肉饼替代品和酱汁；这不是餐厅认证。',dietEvidence:{level:'published-student-report',sourceUrl:'https://dku-plant-futures.github.io/guide/#-vegetarian-friendly-restaurants',date:'2024-11-23',placeId:'shark-burger'}},
    'shrimp-dumplings':{descriptionZh:'半透明外皮包裹虾馅，通常以小蒸笼盛放。',tipZh:'可以先问一笼有几个。这道菜含虾。',placeNoteZh:'大渔海棠的公开食客图片标题提到水晶虾饺，只能作为菜单线索，不能证明当天有售。',dietaryCandidate:[],noteEn:'Contains shrimp; the filling can also include pork or lard. Ask the kitchen.',noteZh:'含虾，馅料也可能含猪肉或猪油，请向厨房确认。'},
    'wonton-noodles':{descriptionZh:'面条与云吞一起盛在热汤里，点单前可以先问馅料。',tipZh:'云吞是粤语地区对馄饨的称呼，馅料可能含猪肉或虾。',placeNoteZh:'大渔海棠的公开食客图片标题提到云吞面，请确认现行菜单。',dietaryCandidate:[],noteEn:'Broth and wonton fillings may contain pork, shrimp or other animal ingredients.',noteZh:'汤底和云吞馅可能含猪肉、虾或其他动物成分。'},
    'taiwan-noodles':{descriptionZh:'牛肉与面条配浓郁汤底，KunChef 的公开门店资料列有台湾牛肉面。',tipZh:'请问清汤底辣度与价格，这是堂食餐厅的用餐选择。',dietaryCandidate:['no-pork'],noteEn:'Ask about broth and sauces; the named beef ingredient does not verify all other ingredients.',noteZh:'请确认汤底和酱汁；菜名里的牛肉不能证明其他配料成分。'}
  };
  details['campus-veg-noodles'] = {
    verifiedDiet: ['vegetarian', 'no-pork'],
    dietEvidence: {
      placeId: 'dku-canteen',
      sourceUrl: 'https://dku-plant-futures.github.io/guide/#sandwich-firstground-floor',
      sourceUrlZh: 'https://dku-plant-futures.github.io/zh/guide/#sandwich-%E4%B8%80%E6%A5%BC%E5%9C%B0%E9%9D%A2%E5%B1%82',
      level: 'reported'
    },
    noteEn: 'Plant Futures DKU describes the vegetable noodles with vegan broth on request in its November 2024 guide. Ask about the day’s ingredients and preparation.',
    noteZh: '昆杜植物未来社的2024年11月指南介绍了可换纯素汤底的素浇面。当天配料和制作方式请向窗口确认。'
  };
  details['campus-halal-noodles'] = {
    verifiedDiet: ['halal'],
    dietEvidence: {
      placeId: 'dku-halal-dining',
      sourceUrl: 'https://newstatic.dukekunshan.edu.cn/dkumain/wp-content/uploads/mainsite/2022/09/FACULTY-HANDBOOK-_2021_V6.pdf#page=105',
      level: 'university-reported'
    },
    noteEn: 'DKU lists this halal counter and its 2021 handbook mentions halal noodles. Confirm today’s choices at the counter.',
    noteZh: '昆杜列有这个清真餐厅，2021年手册提到清真面食。当天供应请向窗口确认。'
  };
  for (const detail of Object.values(details)) {
    detail.verifiedDiet ||= [];
    detail.dietaryCandidate ||= [];
  }
  window.LUNCH_MEAL_DETAILS = { ...details, ...window.LUNCH_KUNSHAN?.mealDetails };
  window.LUNCH_PLACE_TRANSLATIONS = {
    'dku-canteen':{note:'适合课间就近用餐。每天菜品会变化，请查看窗口菜单。学生指南提到素浇面和自选沙拉，进入校园需符合校方规定。',sourceLabel:'昆山杜克大学教师事务办公室',sourceDate:'2026 年秋季校内餐饮资料',menuSourceLabel:'DKU Plant Futures 学生指南，2024 年 11 月 23 日'},
    'familymart-dku':{note:'校内的快捷用餐点。学生指南提到菜菇包与香芋包，供应会变化。进入校园需符合校方规定。',sourceLabel:'昆山杜克生活指南',sourceDate:'2025 年指南',menuSourceLabel:'DKU Plant Futures 学生指南，2024 年 11 月 23 日'},
    'shark-burger':{note:'DKU 学生社团指南提到的一家附近汉堡店，报告有素食汉堡。专程前往前，请确认现行菜单。',sourceLabel:'DKU Plant Futures 学生指南',sourceDate:'2024 年 11 月 23 日'},
    mammamia:{note:'中国意大利商会列出的大渔湾意大利餐厅。品牌资料介绍了披萨与意面，请向这家门店确认当前菜单和价格。',sourceLabel:'中国意大利商会',sourceDate:'资料查询日期：2026 年 12 月 1 日',menuSourceLabel:'City News Service 品牌菜单介绍，2025 年'},
    kunchef:{note:'提供堂食的餐厅，公开资料列有牛肉面、汉堡和意面。请查看当天菜单，尚未确认有 25 元以下的用餐选择。',sourceLabel:'携程餐厅资料',sourceDate:'资料查询日期：2026 年 12 月 1 日；菜单未注明日期'},
    goobne:{note:'大渔湾的韩式鸡肉餐厅。Trip.com 列出了门店地址，DKU 校友指南介绍了韩式烤鸡。点餐前请确认份量与价格。',sourceLabel:'Trip.com 门店资料',sourceDate:'资料查询日期：2026 年 12 月 1 日',menuSourceLabel:'DKU 校友返校指南，2025 年'},
    'dayu-haitang':{note:'大渔湾的中餐堂食餐厅。公开食客图片提到虾饺、云吞面与炒饭，当前供应和价格仍需确认。',sourceLabel:'昆山高新区报道',sourceDate:'报道日期：2022 年 9 月 21 日；资料复核：2026 年 12 月 1 日',menuSourceLabel:'大众点评菜品图片资料'},
    'huaer-hutong':{note:'适合与朋友分享菜品的大渔湾餐厅。不同资料的菜系分类不一致，因此这里归为中餐。请向店内确认现行菜品与价格。',sourceLabel:'Trip.com 门店资料',sourceDate:'资料查询日期：2026 年 12 月 1 日；含较早评价'}
  };
})();
