(() => {
  'use strict';
  const I = window.LunchI18n;
  const areas = window.LunchAreas;
  const t = (en, zh) => I.t(en, zh);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const kinds = {
    convenience: ['Convenience store', '便利店'],
    supermarket: ['Supermarket', '超市'],
    market: ['Fresh market', '农贸市场'],
    membership: ['Membership store', '会员店'],
    shopping: ['Shopping district', '购物街区']
  };

  const providers = {
    meituan: {
      name: 'Meituan Delivery', cn: '美团外卖',
      note: ['Search nearby restaurants and grocery stores after setting your delivery address.', '设置收货地址后，可搜索附近的餐厅和超市。'],
      url: 'https://i.waimai.meituan.com/',
      action: ['Open Meituan ordering', '打开美团外卖'],
      app: 'https://waimai.meituan.com/mobile/download/default',
      appAction: ['Get the app', '下载美团外卖']
    },
    taobao: {
      name: 'Taobao Flash Shopping', cn: '淘宝闪购',
      note: ['Look for meals, fruit and supermarket essentials. Open 淘宝闪购 on your phone.', '在手机上打开淘宝闪购，可查找餐食、水果和超市日用品。'],
      url: 'https://apps.apple.com/cn/app/id507161324',
      action: ['Taobao Flash Shopping on iOS', '淘宝闪购 iOS 版']
    },
    hema: {
      name: 'Hema', cn: '盒马',
      note: ['Use the Hema app to check which groceries can be delivered to your address.', '打开盒马 App，查看你的地址可配送的生鲜和日用品。'],
      url: 'https://apps.apple.com/cn/app/id1063183999',
      action: ['Hema on iOS', '盒马 iOS 版']
    },
    rtmart: {
      name: 'RT-Mart Fresh', cn: '大润发优鲜',
      note: ['RT-Mart’s grocery app and WeChat mini-program are both called 大润发优鲜.', '在大润发优鲜 App 或同名微信小程序选购生鲜和日用品。'],
      url: 'https://www.rt-mart.com.cn/member/home',
      action: ['RT-Mart ordering options', '大润发线上购物入口'],
      app: 'https://apps.apple.com/cn/app/id1204634317',
      appAction: ['RT-Mart Fresh on iOS', '大润发优鲜 iOS 版']
    },
    aldi: {
      name: 'ALDI', cn: '奥乐齐',
      note: ['Scan the QR code on ALDI’s site with WeChat to open its store.', '微信扫描奥乐齐官网二维码，进入奥乐齐商城。'],
      url: 'https://www.aldi.cn/ourshops/weChatminiprogram/',
      action: ['ALDI WeChat store', '奥乐齐微信商城']
    },
    sams: {
      name: 'Sam’s Club China', cn: '山姆会员商店',
      note: ['Members can use the Sam’s Club China app to check delivery and shop.', '会员可以在山姆会员商店 App 查看配送范围并选购商品。'],
      url: 'https://apps.apple.com/cn/app/id818237113',
      action: ['Sam’s Club China on iOS', '山姆会员商店 iOS 版']
    }
  };

  const campusStore = window.LUNCH_PLACES.find(place => place.id === 'familymart-dku');
  const stores = [
    {
      id: campusStore.id, name: campusStore.name, cn: campusStore.cn,
      kind: 'convenience', area: campusStore.area, address: campusStore.address,
      addressEn: 'DKU Community Center, 8 Duke Avenue',
      note: ['Snacks, drinks and toiletries between classes.', '课间可买零食、饮料和洗漱用品。'],
      source: 'https://campus-life.dukekunshan.edu.cn/residence-life/about/'
    },
    {
      id: 'dayu-bay-shopping', name: 'Dayu Bay Commercial Street', cn: '大渔湾湖滨风情商业街',
      kind: 'shopping', area: 'Dayu Bay · 大渔湾',
      address: '昆山市杜克大道505号', addressEn: '505 Duke Avenue, Kunshan',
      note: ['Shops, cafés and restaurants across the road from DKU.', '昆杜对面的湖滨街区，有商铺、咖啡店和餐厅。'],
      source: 'https://www.ks.gov.cn/kss/ds2022/202403/5a4cd9ac3c4c4b86ae28ee045b41c316.shtml'
    },
    {
      id: 'hema-mixc', name: 'Hema Fresh · Kunshan MixC', cn: '盒马鲜生（昆山万象汇店）',
      kind: 'supermarket', area: 'West Kunshan · 昆山城西',
      address: '昆山市前进西路1266号昆山万象汇B1层', addressEn: 'Kunshan MixC, B1, 1266 Qianjin West Road',
      note: ['Fresh fruit, vegetables, seafood and prepared meals.', '可以买新鲜水果、蔬菜、海鲜和熟食。'],
      source: 'https://map.gaode.com/place/B0FFM3VBFR', provider: 'hema'
    },
    {
      id: 'rt-mart-kunshan', name: 'RT-Mart · Kunshan', cn: '大润发（昆山店）',
      kind: 'supermarket', area: 'Central Kunshan · 昆山市中心',
      address: '昆山市玉山镇朝阳中路688号负一楼', addressEn: 'B1, 688 Chaoyang Middle Road, Yushan',
      note: ['A large supermarket with a fresh-food section and prepared food downstairs.', '大型超市，负一楼设有生鲜区，也可以买到熟食。'],
      source: 'https://www.rt-mart.com.cn/stores/store-info?storeId=1011', provider: 'rtmart'
    },
    {
      id: 'aldi-golden-eagle', name: 'ALDI · Kunshan Golden Eagle', cn: '奥乐齐（昆山金鹰店）',
      kind: 'supermarket', area: 'Central Kunshan · 昆山市中心',
      address: '昆山市珠江中路199号金鹰国际购物中心A座负一层', addressEn: 'Golden Eagle Shopping Center, Building A, B1, 199 Zhujiang Middle Road',
      note: ['A supermarket for pantry staples and everyday groceries.', '适合买日常食材、主食和零食。'],
      source: 'https://www.ks.gov.cn/kss/ksyw/202505/e36075a5026a4dbba1faa674e1e6b059.shtml', provider: 'aldi'
    },
    {
      id: 'sams-kunshan', name: 'Sam’s Club · Kunshan', cn: '山姆会员商店（昆山店）',
      kind: 'membership', area: 'South Kunshan · 昆山城南',
      address: '昆山市中华园路与珑庭路交界处', addressEn: 'Zhonghuayuan Road at Longting Road, Kunshan',
      note: ['A member warehouse for bulk groceries and household supplies.', '适合大包装采购的会员制商店。'],
      source: 'https://cms.samsclub.cn/shoplist', provider: 'sams'
    },
    {
      id: 'huaqiao-market', name: 'Huaqiao Food Market', cn: '花桥集贸市场',
      kind: 'market', area: 'Huaqiao · 花桥',
      address: '昆山市花桥镇光明路1359号', addressEn: '1359 Guangming Road, Huaqiao',
      note: ['A local fresh market for produce and ingredients to cook with.', '本地菜市场，适合买蔬菜和做饭食材。'],
      source: 'https://www.ks.gov.cn/kss/bmgg/202501/e5072e07ce4241bb9d2fafe2b3e10ef9.shtml'
    }
  ];

  function external(url, label, className) {
    return `<a class="${className}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  }

  function deliveryHref(params = {}) {
    const search = new URLSearchParams(Object.entries(params).filter(([, value]) => value));
    return '#delivery' + (search.size ? '?' + search : '');
  }

  function option(value, label, selected) {
    return `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(label)}</option>`;
  }

  function localizedName(place) {
    return t(place.name, place.cn);
  }

  function areaLabel(area) {
    return t(...area.split(' · '));
  }

  function storeCard(store) {
    const directions = window.LunchMap.buttons(window.LunchMap.placeQuery(store));
    return `<article class="shopping-card" id="shop-${store.id}">
      <p class="shopping-category">${t(...kinds[store.kind])} · ${esc(areaLabel(store.area))}</p>
      <h2>${esc(localizedName(store))}</h2>
      ${I.lang === 'en' ? `<p class="shopping-cn" lang="zh-CN">${esc(store.cn)}</p>` : ''}
      <p class="shopping-address" lang="${t('en', 'zh-CN')}">${esc(t(store.addressEn, store.address))}</p>
      <p class="shopping-note">${t(...store.note)}</p>
      <div class="shopping-actions">
        ${directions}
        ${store.provider ? `<a class="primary" href="${deliveryHref({ store: store.id })}">${t('Order options', '线上购物')}</a>` : ''}
      </div>
      ${external(store.source, t('Store source', '地点资料'), 'shopping-source')}
    </article>`;
  }

  function renderStores(root, params) {
    const areaNames = [...new Set(stores.map(store => store.area))];
    root.innerHTML = `<section class="wrap inside shopping-page">
      <header class="shopping-heading">
        <div>
          <h1>${t('Groceries & shopping', '买菜与购物')}</h1>
          <p class="intro">${t('Find groceries, fresh markets and everyday essentials around Kunshan.', '在昆山找超市、菜市场和日常用品。')}</p>
        </div>
        <a class="primary" href="${deliveryHref({ type: 'groceries' })}">${t('Order groceries', '下单买菜')}</a>
      </header>
      <form class="shopping-filters" role="search" aria-label="${t('Find stores', '查找店铺')}">
        <div class="shopping-field">
          <label for="shop-query">${t('Store or item', '店名或商品')}</label>
          <input id="shop-query" name="q" type="search" maxlength="100" value="${esc(params.get('q')?.slice(0, 100) || '')}"
            placeholder="${t('Hema, fruit, 超市', '盒马、水果、ALDI')}">
        </div>
        <div class="shopping-field">
          <label for="shop-area">${t('Area', '区域')}</label>
          <div class="shopping-select">
            <select id="shop-area" name="area">
              ${option('', t('All areas', '所有区域'), params.get('area'))}
              ${option(areas.near, t('Near DKU', '昆杜周边'), params.get('area'))}
              ${option(areas.far, t('Farther from DKU', '昆山其他区域'), params.get('area'))}
              ${areaNames.map(area => option(area, areaLabel(area), params.get('area'))).join('')}
            </select>
          </div>
        </div>
        <div class="shopping-field">
          <label for="shop-kind">${t('Store type', '店铺类型')}</label>
          <div class="shopping-select">
            <select id="shop-kind" name="kind">
              ${option('', t('All stores', '所有类型'), params.get('kind'))}
              ${Object.entries(kinds).map(([id, label]) => option(id, t(...label), params.get('kind'))).join('')}
            </select>
          </div>
        </div>
      </form>
      <div class="resultshead"><p id="shop-count" role="status"></p>
        <button class="textlink" type="button" id="shop-clear" hidden>${t('Clear filters', '清除筛选')}</button>
      </div>
      <div class="shopping-grid" id="shop-results"></div>
    </section>`;
    const form = root.querySelector('.shopping-filters');
    const clear = root.querySelector('#shop-clear');
    const count = root.querySelector('#shop-count');
    const results = root.querySelector('#shop-results');
    const normalize = window.LunchSearch.normalize;

    function update() {
      const { q, area, kind } = Object.fromEntries(new FormData(form));
      const words = normalize(q).split(/\s+/).filter(Boolean);
      const matches = stores.filter(store => {
        if (!areas.matches(store, area) || (kind && kind !== store.kind)) return false;
        const haystack = normalize([store.name, store.cn, store.area, store.address, store.addressEn, ...kinds[store.kind], ...store.note].join(' '));
        return words.every(word => haystack.includes(word));
      });
      const next = new URLSearchParams(Object.entries({ q: q.trim(), area, kind }).filter(([, value]) => value));
      history.replaceState(null, '', '#groceries' + (next.size ? '?' + next : ''));
      clear.hidden = !next.size;
      count.textContent = t(matches.length === 1 ? '1 location' : `${matches.length} locations`, `${matches.length} 处`);
      results.innerHTML = matches.length ? matches.map(storeCard).join('') : `<div class="empty">
        <h2>${t('No stores match', '没有符合条件的店铺')}</h2>
        <p>${t('Try a different item, area or store type.', '试试其他商品、区域或店铺类型。')}</p>
      </div>`;
    }

    form.addEventListener('submit', event => event.preventDefault());
    form.elements.q.addEventListener('input', update);
    form.addEventListener('change', event => {
      if (event.target.matches('select')) update();
    });
    clear.addEventListener('click', () => {
      form.elements.q.value = '';
      form.elements.area.value = '';
      form.elements.kind.value = '';
      update();
      form.elements.q.focus();
    });
    update();
  }

  function lookupFields(entries) {
    if (!entries.length) return '';
    return `<section class="delivery-lookup" aria-labelledby="lookup-title">
      <h2 id="lookup-title">${t('Search in the delivery app', '在配送 App 内搜索')}</h2>
      ${entries.map(({ label, value }, index) => `<div class="delivery-query">
        <label for="delivery-query-${index}">${label}</label>
        <div>
          <input id="delivery-query-${index}" type="text" lang="zh-CN" value="${esc(value)}" readonly>
          <button type="button" class="smallbutton" data-copy-query="${index}"
            aria-label="${t('Copy', '复制')} ${label}">${t('Copy', '复制')}</button>
        </div>
      </div>`).join('')}
      <p class="delivery-status" role="status"></p>
    </section>`;
  }

  function providerCard(provider, featured) {
    return `<article class="shopping-card delivery-card">
      <h3>${esc(localizedName(provider))}</h3>
      ${I.lang === 'en' ? `<p class="shopping-cn" lang="zh-CN">${esc(provider.cn)}</p>` : ''}
      <p class="shopping-note">${t(...provider.note)}</p>
      <div class="shopping-actions">
        ${external(provider.url, t(...provider.action), featured ? 'primary' : 'smallbutton')}
        ${provider.app ? external(provider.app, t(...provider.appAction), 'shopping-source') : ''}
      </div>
    </article>`;
  }

  function renderDelivery(root, params) {
    const store = stores.find(item => item.id === params.get('store'));
    const place = window.LUNCH_PLACES.find(item => item.id === params.get('place'));
    const meal = window.LUNCH_MEALS.find(item => item.id === params.get('meal'));
    const groceries = Boolean(store) || params.get('type') === 'groceries';
    const destinations = groceries
      ? store?.provider ? [store.provider, 'meituan', 'taobao'] : ['meituan', 'hema', 'rtmart', 'aldi', 'sams', 'taobao']
      : ['meituan', 'taobao'];
    const entries = [];
    if (store) entries.push({ label: t('Store name', '店名'), value: store.cn });
    else if (place) entries.push({ label: t('Restaurant name', '餐厅名称'), value: place.cn });
    if (meal) entries.push({ label: t('Dish name', '菜名'), value: meal.cn });
    root.innerHTML = `<section class="wrap inside shopping-page delivery-page">
      <header class="shopping-heading">
        <div>
          <h1>${groceries ? t('Order groceries', '下单买菜') : t('Find lunch delivery', '找午餐外卖')}</h1>
          <p class="intro">${t(
            'Set your delivery address in the service you choose. It shows which stores deliver to you, what’s available and the final price.',
            '在配送平台填写收货地址，即可查看可配送的店铺、商品和最终价格。'
          )}</p>
        </div>
        <nav class="delivery-types" aria-label="${t('Order type', '下单类型')}">
          <a class="${groceries ? 'smallbutton' : 'primary'}" href="#delivery"${groceries ? '' : ' aria-current="page"'}>${t('Lunch', '午餐')}</a>
          <a class="${groceries ? 'primary' : 'smallbutton'}" href="${deliveryHref({ type: 'groceries' })}"${groceries ? ' aria-current="page"' : ''}>${t('Groceries', '买菜')}</a>
        </nav>
      </header>
      ${lookupFields(entries)}
      <section class="delivery-options" aria-labelledby="provider-title">
        <h2 id="provider-title">${t('Where to order', '下单平台')}</h2>
        <div class="shopping-grid">${destinations.map((id, index) => providerCard(providers[id], index === 0)).join('')}</div>
        <p class="fineprint delivery-checkout">${t('Checkout and payment take place with the store or delivery service.', '请在店家或配送平台完成结算和付款。')}</p>
      </section>
    </section>`;
    root.querySelector('.delivery-lookup')?.addEventListener('click', async event => {
      const button = event.target.closest('[data-copy-query]');
      if (!button) return;
      const field = root.querySelector('#delivery-query-' + button.dataset.copyQuery);
      const status = root.querySelector('.delivery-status');
      try {
        await navigator.clipboard.writeText(field.value);
        status.textContent = t('Copied. Paste it into the delivery app.', '已复制，可粘贴到配送 App 内。');
      } catch {
        field.select();
        field.focus();
        status.textContent = t('Text selected. Copy it to use in the delivery app.', '文字已选中，请复制后在配送 App 内搜索。');
      }
    });
  }

  window.LunchShopping = { renderStores, renderDelivery, deliveryHref };
})();
