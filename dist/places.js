// Real place listings researched 1 December 2026. Prices and live menu availability are not verified.
// English translations are reading aids; use the Chinese name and address when opening a map.
window.LUNCH_PLACES = [
  {
    id: 'dku-canteen',
    name: 'DKU Community Center Dining',
    cn: '昆山杜克大学社区中心餐厅',
    cuisine: 'chinese',
    cuisineLabel: 'Chinese & international · 中西餐',
    address: '昆山市杜克大道8号，社区中心西楼1–3层',
    area: 'On campus · 校内',
    note: 'The campus option between classes. Daily dishes change; check the counter menu. The student club guide documents vegetarian noodles and a salad bar. Campus access rules apply.',
    sourceUrl: 'https://faculty-affairs.dukekunshan.edu.cn/upcoming-events/mentoring-meal-initiative-fall-2026/',
    sourceLabel: 'DKU Faculty Affairs',
    sourceDate: 'Fall 2026 campus dining reference',
    dishes: ['Vegetarian noodles · 素浇面', 'Build-your-own salad · 自选沙拉'],
    menuSourceUrl: 'https://dku-plant-futures.github.io/guide/',
    menuSourceLabel: 'DKU Plant Futures student guide, 23 Nov 2024',
    addressSourceUrl: 'https://dku-web-admissions.s3.cn-north-1.amazonaws.com.cn/mainsite/2025/06/04150436/Living-in-Kunshan-and-Working-at-DKU.pdf#page=20'
  },
  {
    id: 'familymart-dku',
    name: 'FamilyMart · DKU Community Center',
    cn: '全家（昆山杜克大学社区中心）',
    cuisine: 'chinese',
    cuisineLabel: 'Quick bites · 简餐',
    address: '昆山市杜克大道8号，社区中心西楼1层',
    area: 'On campus · 校内',
    note: 'A quick campus stop. The student guide lists vegetable-and-mushroom buns and taro buns; availability changes. Campus access rules apply.',
    sourceUrl: 'https://dku-web-admissions.s3.cn-north-1.amazonaws.com.cn/mainsite/2025/06/04150436/Living-in-Kunshan-and-Working-at-DKU.pdf#page=20',
    sourceLabel: 'DKU living guide',
    sourceDate: '2025 guide',
    dishes: ['Vegetable & mushroom bun · 菜菇包', 'Sweet taro bun · 香芋包'],
    menuSourceUrl: 'https://dku-plant-futures.github.io/guide/',
    menuSourceLabel: 'DKU Plant Futures student guide, 23 Nov 2024'
  },
  {
    id: 'shark-burger',
    name: 'Shark Burger · Hefengyasong',
    cn: '鲨鱼堡堡（和风雅颂）',
    cuisine: 'western',
    cuisineLabel: 'Burgers · 汉堡',
    address: '昆山市和风雅颂36栋',
    area: 'Hefengyasong · 和风雅颂',
    note: 'A nearby burger stop named in the DKU student club guide, which reports a vegetarian burger. Confirm the current menu before making a special trip.',
    sourceUrl: 'https://dku-plant-futures.github.io/guide/',
    sourceLabel: 'DKU Plant Futures student guide',
    sourceDate: '23 Nov 2024',
    dishes: ['Vegetarian burger · 素食汉堡']
  },
  {
    id: 'mammamia',
    name: 'Mammamia! · Dayu Bay',
    cn: 'Mammamia意大利餐厅（大渔湾店）',
    cuisine: 'italian',
    cuisineLabel: 'Italian · 意大利菜',
    address: '昆山市玉山镇杜克大道505号大渔商业广场B07b',
    area: 'Dayu Bay · 大渔湾',
    note: 'An Italian restaurant at Dayu Bay, listed by the China-Italy Chamber of Commerce. Pizza and pasta are documented at brand level; confirm this branch’s current menu and prices.',
    sourceUrl: 'https://www.cameraitacina.com/services/projects/ospitalita-italiana',
    sourceLabel: 'China-Italy Chamber of Commerce',
    sourceDate: 'Listing checked 1 Dec 2026',
    dishes: ['Margherita pizza · 玛格丽特披萨', 'Pasta · 意大利面'],
    menuSourceUrl: 'https://www.citynewsservice.cn/articles/cns/lifestyle/cocktails-bites-on-us-win-a-voucher-from-mammamia-ekdqv8wm',
    menuSourceLabel: 'City News Service brand menu feature, 2025'
  },
  {
    id: 'kunchef',
    name: 'KunChef · Dayu Bay',
    cn: 'KunChef昆厨·牛排西餐厅（大渔湾店）',
    cuisine: 'western',
    cuisineLabel: 'Western & Taiwanese · 西餐／台式',
    address: '昆山市玉山镇杜克大道505号大渔商业广场D03',
    area: 'Dayu Bay · 大渔湾',
    note: 'A sit-down restaurant with beef noodles, burgers and pasta in its published listing. Check the menu for today’s options; this is not a verified under-¥25 recommendation.',
    sourceUrl: 'https://you.ctrip.com/food/77/22709575.html',
    sourceLabel: 'Ctrip restaurant listing',
    sourceDate: 'Listing checked 1 Dec 2026; menu undated',
    dishes: ['Taiwanese beef noodles · 招牌台湾地道牛肉面', 'Angus beef burger · 招牌澳洲安格斯超厚牛肉汉堡', 'Bacon cream pasta · 经典培根奶油汁扁面', 'Three-cup chicken · 宝岛三杯鸡']
  },
  {
    id: 'goobne',
    name: 'Goobne · Dayu Bay',
    cn: 'Goobne贡乃（大渔商业广场店）',
    cuisine: 'korean',
    cuisineLabel: 'Korean · 韩餐',
    address: '昆山市杜克大道505号大渔商业广场D09',
    area: 'Dayu Bay · 大渔湾',
    note: 'Korean chicken at Dayu Bay. The branch address is listed on Trip.com; a DKU alumni guide describes its Korean roast chicken. Check portion sizes and prices before ordering.',
    sourceUrl: 'https://kr.trip.com/restaurant/china/kunshan/detail/restaurant-57384911/',
    sourceLabel: 'Trip.com branch listing',
    sourceDate: 'Listing checked 1 Dec 2026',
    dishes: ['Korean roast chicken · 韩式烤鸡'],
    menuSourceUrl: 'https://blog.yueqianlin.com/p/2025%E5%B1%8A%E8%BF%94%E6%A0%A1%E6%8C%87%E5%8D%97/',
    menuSourceLabel: 'DKU alumni return guide, 2025'
  },
  {
    id: 'dayu-haitang',
    name: 'Dayu Haitang · Dayu Bay',
    cn: '大渔海棠·中餐厅',
    cuisine: 'cantonese',
    cuisineLabel: 'Cantonese · 粤菜',
    address: '昆山市玉山镇杜克大道505号大渔湾E03',
    area: 'Dayu Bay · 大渔湾',
    note: 'A Chinese sit-down restaurant at Dayu Bay. Published diner photos name shrimp dumplings, wonton noodles and fried rice. Current availability and prices need checking.',
    sourceUrl: 'https://www.investchn.com/home/news/detail/id/305717.html',
    sourceLabel: 'Kunshan High-Tech Zone report',
    sourceDate: '21 Sep 2022; listing cross-checked 1 Dec 2026',
    dishes: ['Crystal shrimp dumplings · 水晶虾饺', 'Wonton noodles · 云吞面', 'Emperor fried rice · 皇帝炒饭'],
    menuSourceUrl: 'https://www.dianping.com/shop/110235270/photos?pg=33',
    menuSourceLabel: 'Dianping dish-photo listing',
    addressSourceUrl: 'https://m.map.360.cn/?city=%E8%8B%8F%E5%B7%9E&k=%E8%8B%8F%E5%B7%9E%E5%B8%82%E6%98%86%E5%B1%B1%E5%B8%82%E6%9D%9C%E5%85%8B%E5%A4%A7%E9%81%93505%E5%8F%B7%E5%A4%A7%E6%B8%94%E6%B9%BE%E5%BA%95%E5%95%86c01&src=bendibao&t=map'
  },
  {
    id: 'huaer-hutong',
    name: 'Hua’er Hutong · Dayu Bay',
    cn: '花儿胡同',
    cuisine: 'chinese',
    cuisineLabel: 'Chinese · 中餐',
    address: '昆山市杜克大道505号大渔湾商业广场E05–06',
    area: 'Dayu Bay · 大渔湾',
    note: 'A named Dayu Bay restaurant for a shared meal. Listings differ on regional cuisine, so it is grouped as Chinese here. Confirm current dishes and prices in the restaurant.',
    sourceUrl: 'https://sg.trip.com/restaurant/china/kunshan/detail/restaurant-57385040/',
    sourceLabel: 'Trip.com branch listing',
    sourceDate: 'Listing checked 1 Dec 2026; older reviews',
    dishes: []
  },
  {
    id: 'dku-halal-dining',
    name: 'DKU Halal Dining · Conference Center', cn: '昆山杜克大学会议中心清真餐厅',
    cuisine: 'chinese', cuisineLabel: 'Campus dining · 校内餐饮', area: 'On campus · 校内',
    address: '昆山市杜克大道8号，昆山杜克大学会议中心一楼',
    note: 'DKU lists the halal dining counter in the Conference Center. Check today’s menu and campus access.',
    noteZh: '昆杜资料将清真餐厅列在会议中心。前往前请核对当天菜单及校园入校要求。',
    sourceUrl: 'https://commencement.dukekunshan.edu.cn/plan-your-visit/',
    sourceLabel: 'DKU Conference Center dining listing',
    sourceDate: 'DKU dining listing and 2021 faculty handbook',
    sourceDateZh: '昆杜餐饮信息及2021年《教师手册》',
    addressSourceUrl: 'https://www.dukekunshan.edu.cn/conference-center/',
    menuSourceUrl: 'https://newstatic.dukekunshan.edu.cn/dkumain/wp-content/uploads/mainsite/2022/09/FACULTY-HANDBOOK-_2021_V6.pdf#page=105',
    dishes: ['Halal noodle option · 清真面食（请问当天供应）']
  },
  ...(window.LUNCH_KUNSHAN?.places ?? [])
];

(() => {
  const near = 'near-dku';
  const far = 'farther-from-dku';
  const nearbyAreas = new Set(['On campus · 校内', 'Dayu Bay · 大渔湾', 'Hefengyasong · 和风雅颂']);
  const isNearby = place => nearbyAreas.has(place.area);
  const labels = [...new Set(window.LUNCH_PLACES.map(place => place.area))];

  function matches(place, selection) {
    if (!selection) return true;
    if (selection === near) return isNearby(place);
    if (selection === far) return !isNearby(place);
    return place.area === selection;
  }

  window.LunchAreas = { near, far, labels, isNearby, matches };
})();
