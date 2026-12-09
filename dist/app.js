(() => {
  'use strict';
  const meals=window.LUNCH_MEALS, places=window.LUNCH_PLACES, cuisines=window.LUNCH_CUISINES;
  const I=window.LunchI18n, P=window.LunchPrefs, t=(en,zh)=>I.t(en,zh);
  const main=document.querySelector('#main'), dialog=document.querySelector('#dialog'), drawer=document.querySelector('#map-player');
  const Areas = window.LunchAreas, Shopping = window.LunchShopping;
  let records=[], lastFocus, mapView;
  const priceExamples = [
    { mealId: 'aozao-noodles', placeId: 'aozao-tinglin', priceFen: 1800, diners: 1 },
    { mealId: 'xinjiang-chicken', placeId: 'xuefeng-northwest', priceFen: 6000, diners: 3 },
    { mealId: 'thai-basil-pork', placeId: 'tai-shang-huang', priceFen: 2400, diners: 1 }
  ].map((entry, index) => ({
    ...entry,
    status: 'sample',
    paidOn: new Date(Date.now() + 8 * 3600000 - (index + 1) * 86400000).toISOString().slice(0, 10)
  }));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const split=v=>I.lang==='zh'?(v?.split(' · ').at(-1)||v):(v?.split(' · ')[0]||v);
  const name=m=>I.lang==='zh'?m.cn:m.name;
  const cuisine=m=>split(cuisines.find(c=>c.id===m.cuisine)?.label||m.cuisineLabel);
  const spice=v=>({Mild:t('Mild','不辣'),Spicy:t('Spicy','辣'),Variable:t('Spice varies','辣度因店而异')}[v]);
  const opts=(values,current='')=>values.map(([value,label])=>`<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`).join('');
  const button=(action,label,id='',extra='')=>`<button type="button" class="smallbutton" data-action="${action}" data-id="${esc(id)}" ${extra}>${label}</button>`;
  function save(kind,id){return button('save',P.saved(kind,id)?t('Saved','已收藏'):t('Save','收藏'),id,`data-kind="${kind}" aria-pressed="${P.saved(kind,id)}"`);}
  function photosFor(mealId,placeId){return records.filter(r=>r.photo&&(!mealId||r.mealId===mealId)&&(!placeId||r.placeId===placeId));}
  function photoFor(mealId,placeId){const list=photosFor(mealId,placeId);return list.find(r=>r.photoKind===(mealId?'food':'storefront'))||(!mealId?list[0]:null);}
  const photoKind=r=>({food:t('Food','菜品'),storefront:t('Entrance','门店入口'),menu:t('Menu','菜单')}[r.photoKind]||t('Student photo','同学实拍'));
  function photo(record){return `<figure class="student-photo"><button type="button" data-action="photo" data-id="${esc(record.id)}" aria-label="${t('Enlarge student photo','放大同学照片')}"><img src="${esc(record.photo)}" loading="lazy" alt="${esc(photoKind(record))} · ${esc(record.shop)}"></button><figcaption><strong>${esc(photoKind(record))}</strong> · ${esc(record.shop)}<br>${esc(record.credit||t('Student contributor','同学投稿'))} · ${esc(record.paidOn)}</figcaption></figure>`;}
  function areaLabel(area) {
    if (area === Areas.near) return t('Near DKU', '昆杜周边');
    if (area === Areas.far) return t('Farther from DKU', '昆山其他区域');
    return area ? split(area) : t('All areas', '所有区域');
  }

  function areaOptions(selected) {
    return opts(['', Areas.near, Areas.far, ...Areas.labels].map(area => [area, areaLabel(area)]), selected);
  }

  function priceRecords(filters) {
    return filters.sample === '1' ? priceExamples : records;
  }

  function displayPrice(meal, filters) {
    return P.priceFor(meal, priceRecords(filters), undefined, filters.diet, filters.area, filters);
  }

  function priceLine(record, filters = {}) {
    if (!record) return `<span class="price-unconfirmed">${t('Price not confirmed', '价格待确认')}</span>`;
    const place = places.find(item => item.id === record.placeId);
    const sharing = filters.budgetMode === 'sharing';
    const sample = record.status === 'sample';
    const total = '¥' + (record.priceFen / 100).toFixed(2);
    const diners = t(record.diners === 1 ? '1 diner' : `${record.diners} diners`, `${record.diners} 人`);
    return `<strong class="meal-price">¥${P.budgetCost(record, filters.budgetMode).toFixed(2)} ${sharing ? t('/ person', '/ 人') : t('total', '总价')}</strong>
      ${sample ? `<span class="price-sample">${t('Sample price', '示例价格')}</span>` : ''}
      <span class="price-context">${sharing ? `${t(`${total} total`, `总价 ${total}`)} · ` : ''}${diners} · ${sample ? t('Example date', '示例日期') : t('Paid', '消费日期')} <time datetime="${esc(record.paidOn)}">${esc(record.paidOn)}</time></span>
      <a class="row-place" href="#map/${place.id}">${esc(name(place))}</a>`;
  }

  const finderFields = ['q', 'cuisine', 'area', 'budget', 'budgetMode', 'sample', 'diet', 'kind', 'spice', 'saved'];

  function finderQuery(filters) {
    const params = new URLSearchParams();
    for (const field of finderFields) {
      if (filters[field]) params.set(field, filters[field]);
    }
    return params.size ? '?' + params : '';
  }

  function mealHref(meal, filters = {}) {
    return esc('#meal/' + meal.id + finderQuery(filters));
  }

  function examplePhoto(meal) {
    return meal.id === 'scallion' ? heroPhoto : window.LUNCH_FOOD_PHOTOS?.[meal.id];
  }

  function mealCard(meal, filters = {}) {
    const { diet = '', area = '' } = filters;
    const locations = P.placesFor(meal, records, diet, area);
    const record = displayPrice(meal, filters);
    const studentPhoto = records.find(note => note.mealId === meal.id && note.photo && note.photoKind === 'food' &&
      locations.some(place => place.id === note.placeId));
    const sample = examplePhoto(meal);
    const image = studentPhoto?.photo || sample?.src;
    const label = cuisines.find(item => item.id === meal.cuisine);
    const place = locations[0];
    return `
      <article class="mealrow">
        <div class="dishmark ${meal.cuisine}" aria-hidden="true">
          ${image ? `<img src="${esc(image)}" alt="" loading="lazy">` : `<span lang="zh-CN">${label.short}</span>`}
        </div>
        <div class="mealrow-main">
          <p class="rowlabel">${cuisine(meal)} · ${spice(meal.spice)}</p>
          <h3><a href="${mealHref(meal, filters)}">${esc(name(meal))}</a></h3>
          <p class="dishcn" lang="${t('zh-CN', 'en')}">${esc(I.lang === 'zh' ? meal.name : meal.cn)}</p>
          <div class="price-line">${priceLine(record, filters)}</div>
          ${!record && place ? `<p class="meal-branch">${esc(split(place.area))} · ${esc(name(place))}</p>` : ''}
        </div>
        <div class="rowactions">${save('meals', meal.id)}</div>
      </article>`;
  }

  function sourceLinks(place) {
    return `<details class="sources">
      <summary>${t('Sources', '资料来源')}</summary>
      <p>${esc(I.place(place).sourceDate)}</p>
      <a href="${esc(place.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t('Place listing', '餐厅资料')}</a>
      ${place.menuSourceUrl ? `<a href="${esc(place.menuSourceUrl)}" target="_blank" rel="noopener noreferrer">${t('Menu reference', '菜品资料')}</a>` : ''}
      ${place.addressSourceUrl ? `<a href="${esc(place.addressSourceUrl)}" target="_blank" rel="noopener noreferrer">${t('Area or address reference', '区域或地址资料')}</a>` : ''}
    </details>`;
  }

  function placeCard(place, selected = false, mealId = '') {
    const localized = I.place(place);
    const related = meals.filter(meal => P.placesFor(meal, records).some(location => location.id === place.id));
    const picture = photoFor(null, place.id);
    const context = { area: place.area };
    return `
      <article class="placecard${selected ? ' selected' : ''}" id="place-${place.id}">
        <p class="rowlabel">${esc(split(place.area))} · ${esc(split(place.cuisineLabel))}</p>
        <h2><button class="place-title" data-action="selectplace" data-id="${place.id}" type="button">${esc(name(place))}</button></h2>
        <p class="address" lang="zh-CN">${esc(place.address)}</p>
        ${picture ? photo(picture) : ''}
        ${related.length ? `<div class="place-dishes">${related.map(meal =>
          `<a href="${mealHref(meal, context)}">${esc(name(meal))}</a>`).join('')}</div>` : ''}
        <p>${esc(localized.note)}</p>
        ${window.LunchMap.buttons(window.LunchMap.placeQuery(place))}
        <div class="minor-actions place-actions">
          ${save('places', place.id)}
          ${place.area !== 'On campus · 校内' ? `<a class="textlink" href="${esc(Shopping.deliveryHref({ meal: mealId, place: place.id }))}">${t('Find delivery', '查找外卖')}</a>` : ''}
          <button class="textlink" type="button" data-action="report" data-id="${place.id}">${t('Report a change', '反馈变化')}</button>
        </div>
        ${sourceLinks(place)}
      </article>`;
  }

  const heroPhoto = {
    src: 'assets/scallion-noodles-real.jpg',
    source: 'https://commons.wikimedia.org/wiki/File:%E8%91%B1%E8%8A%B1%E8%91%B1%E6%B2%B9%E6%8B%8C%E9%9D%A2.jpg',
    width: 1280,
    height: 720,
    alt: 'Scallion oil noodles with chopped green onions on a white plate',
    altZh: '白盘里的葱油拌面，撒有切碎的葱花',
    credit: 'Suginami',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
  };

  const quickFilters = [
    { field: 'diet', value: 'vegetarian', en: 'Vegetarian', zh: '素食', phrase: 'ask-vegetarian' },
    { field: 'diet', value: 'no-pork', en: 'No pork', zh: '无猪肉', phrase: 'ask-pork' },
    { field: 'diet', value: 'halal', en: 'Halal', zh: '清真', phrase: 'ask-halal' },
    { field: 'spice', value: 'Mild', en: 'Not spicy', zh: '不辣', phrase: 'no-chilli' }
  ];

  function quickFilterButtons(submit = false) {
    return quickFilters.map(({ field, value, en, zh }) => submit
      ? `<button class="filter-chip" type="submit" name="${field}" value="${value}">${t(en, zh)}</button>`
      : `<button class="filter-chip" type="button" data-quick-field="${field}" value="${value}" aria-pressed="false">${t(en, zh)}</button>`
    ).join('');
  }

  function studentGuideTip({ inset = false } = {}) {
    const source = t(
      'https://dku-plant-futures.github.io/guide/#sandwich-firstground-floor',
      'https://dku-plant-futures.github.io/zh/guide/#sandwich-%E4%B8%80%E6%A5%BC%E5%9C%B0%E9%9D%A2%E5%B1%82'
    );
    return `
      <section class="student-guide-note${inset ? ' student-guide-inset' : ''}" aria-label="${t('Tip from the DKU student guide', '昆杜学生指南小贴士')}">
        ${inset ? `<h2>${t('From the DKU student guide', '摘自昆杜学生指南')}</h2>` : ''}
        <div class="${inset ? '' : 'wrap '}guide-note-row">
          <figure>
            <blockquote>${t(
              '“Please remember to tell the staff that you want noodle with vegan soup.”',
              '“请务必告诉工作人员您需要纯素汤底。”'
            )}</blockquote>
            <figcaption><a href="${source}" target="_blank" rel="noopener noreferrer">${t('Plant Futures DKU · Student guide, Nov 2024', '昆杜植物未来社 · 2024 年 11 月学生指南')}</a></figcaption>
          </figure>
          <a class="smallbutton" href="#meal/campus-veg-noodles">${t('Hear the noodle order', '听素浇面的点单发音')}</a>
        </div>
      </section>`;
  }

  function mysteryDish(dish) {
    const picture = examplePhoto(dish);
    const heading = `<h3 id="mystery-dish" tabindex="-1"><a class="hero-dish-link" href="${mealHref(dish)}"><span lang="zh-CN">${esc(dish.cn)}</span> <span aria-hidden="true">·</span> <span lang="en">${esc(dish.name)}</span></a></h3>`;
    if (!picture) return heading;
    return `<figure class="hero-photo-note">
      <div class="hero-photo">
        <img src="${esc(picture.src)}" width="${picture.width}" height="${picture.height}" loading="lazy" alt="${esc(t(picture.alt, picture.altZh))}">
      </div>
      <figcaption>
        ${heading}
        <span class="hero-photo-credit">${photoCredit(picture)}</span>
      </figcaption>
    </figure>`;
  }

  // These levels are measured from the five local kitchen clips in 48 equal time windows.
  const kitchenWaveLevels = {
    scallion: [22,22,84,88,78,78,22,36,95,86,97,92,29,70,44,22,82,89,60,93,92,62,24,64,23,78,34,95,87,22,23,96,83,83,84,24,61,58,21,87,87,70,85,69,83,45,55,20],
    dumplings: [81,85,83,75,80,86,97,88,80,83,87,81,89,92,97,90,87,86,71,86,73,87,91,97,85,88,82,80,71,73,92,93,78,72,77,90,93,87,82,82,84,97,87,77,86,78,79,66],
    tomato: [36,38,71,73,70,74,35,39,59,93,64,71,71,44,82,50,59,97,61,46,41,49,80,57,72,68,40,44,40,59,88,69,63,73,42,41,40,78,54,81,54,36,91,69,51,47,43,38],
    wonton: [36,36,42,40,69,56,58,39,44,84,97,85,54,43,39,34,52,37,37,41,40,37,42,48,84,64,41,36,57,75,85,93,60,46,42,39,39,49,39,37,43,43,83,61,85,67,41,34],
    rice: [27,29,72,91,60,40,40,34,38,46,97,92,50,34,34,35,34,84,97,60,40,37,31,38,80,78,49,34,39,39,55,83,87,51,38,30,33,32,65,93,76,50,33,53,97,72,41,35]
  };

  function kitchenWave(dishId) {
    return kitchenWaveLevels[dishId].map(level => `<span style="--height: ${level}%"></span>`).join('');
  }

  function quickPhraseShelf() {
    const phrases = ['price', 'takeaway', 'no-chilli', 'one-portion']
      .map(id => window.LUNCH_ORDER_PHRASES.find(phrase => phrase.id === id));
    return `<section class="wrap quick-phrase-section" aria-labelledby="quick-phrase-title">
      <div class="quick-phrase-heading">
        <h2 id="quick-phrase-title">${t('Hear common phrases', '听常用点单短句')}</h2>
        <a href="phrasebook.html" download="Lunch-by-Ear-Offline.html">${t('Offline phrasebook', '离线点单手册')}</a>
      </div>
      <div class="quick-phrase-list">${phrases.map(phrase => `
        <button type="button" class="quick-phrase" data-action="speak" data-id="${phrase.id}">
          <span class="quick-phrase-icon" aria-hidden="true"></span>
          <span><strong>${esc(t(phrase.label, phrase.labelZh))}</strong><span lang="zh-CN">${esc(phrase.order)}</span></span>
        </button>`).join('')}
      </div>
    </section>`;
  }

  function home(params = new URLSearchParams()) {
    const mysteries = [
      ['scallion', 'Short bursts of chopping and the scrape of a knife across a wooden board.', '案板上响起几阵短促的切菜声，还有刀刃刮过木板的声音。'],
      ['dumplings', 'Hot oil crackles, then a spatula slides along the pan.', '热油噼啪作响，接着锅铲贴着锅底滑过。'],
      ['tomato', 'A spoon circles the inside of a wok over a soft bubbling sound.', '勺子沿着锅内打转，伴着轻轻的咕嘟声。'],
      ['wonton', 'A ladle scoops and pours, then lightly taps the rim of a bowl.', '汤勺舀起汤汁倒进碗里，最后轻碰了一下碗沿。'],
      ['rice', 'A dry rush and scrape repeat as a wok is lifted and tossed.', '炒锅反复颠起，传来一阵阵干脆的沙沙声和刮擦声。']
    ].map(([id, en, zh]) => ({ dish: meals.find(meal => meal.id === id), clue: t(en, zh) }));
    const requested = params.get('mystery') || params.get('phrase');
    let mysteryIndex = Math.max(0, mysteries.findIndex(({ dish }) => dish.id === requested));
    const progressLabel = () => t(`Sound ${mysteryIndex + 1} of ${mysteries.length}`, `第 ${mysteryIndex + 1} 段，共 ${mysteries.length} 段`);
    const picks = ['aozao-noodles', 'xinjiang-chicken', 'thai-basil-pork', 'mango-sticky-rice']
      .map(id => meals.find(meal => meal.id === id));
    const areas = [Areas.near, Areas.far, 'Zhouzhuang · 周庄'];

    main.innerHTML = `
      <section class="wrap guide-hero" aria-labelledby="home-title">
        <div class="hero-copy">
          <p class="hero-locality">${t('A FOOD GUIDE FOR DKU STUDENTS', '昆山杜克大学学生午餐指南')}</p>
          <h1 id="home-title">${t('Hear how', '听听怎么点，')}<br><span>${t('to order.', '开口点餐。')}</span></h1>
          <p class="hero-intro">${t(
            'Guess the dish from a kitchen sound, then practice ordering it in Mandarin. Explore dishes near DKU and across Kunshan.',
            '听厨房里的声音猜菜，再用普通话练习点单。一起找找昆杜周边和昆山各地的美食。'
          )}</p>
          <div class="hero-shortcuts">
            <a class="primary" href="#lunches">${t('Find a lunch', '找午餐')}</a>
            <a class="textlink" id="home-practice-link" href="#home?mystery=${mysteries[mysteryIndex].dish.id}&amp;phrase=${mysteries[mysteryIndex].dish.id}">${t('Practice an order', '练习点单')}</a>
          </div>
        </div>
        <div class="hero-media">
          <section class="sound-mystery" aria-labelledby="sound-mystery-title">
            <div class="sound-mystery-header">
              <h2 id="sound-mystery-title">${t('Sound mystery', '听声猜菜')}</h2>
              <p id="mystery-progress" aria-live="polite">${progressLabel()}</p>
            </div>
            <p class="sound-mystery-prompt">${t('What’s cooking?', '厨房里在做什么？')}</p>
            <div class="mystery-wave" aria-hidden="true">${kitchenWave(mysteries[mysteryIndex].dish.id)}</div>
            <div class="sound-mystery-actions">
              <button type="button" class="primary" id="mystery-play" aria-controls="mystery-audio">${t('Play the sound', '播放厨房声音')}</button>
              <button type="button" class="smallbutton" id="mystery-read" aria-expanded="false" aria-controls="mystery-clue">${t('Read the clue', '阅读线索')}</button>
              <button type="button" class="smallbutton" id="mystery-reveal" aria-controls="mystery-answer">${t('Reveal the dish', '揭晓菜名')}</button>
              <button type="button" class="textlink" id="mystery-next">${t('Another sound', '换一段声音')}</button>
            </div>
            <p id="mystery-clue" hidden>${esc(mysteries[mysteryIndex].clue)}</p>
            <p class="fineprint">${t('Recreated kitchen sound', '再创作的厨房声音')}</p>
            <p id="mystery-status" role="status"></p>
            <audio id="mystery-audio" src="${esc(mysteries[mysteryIndex].dish.audio)}" preload="none" hidden></audio>
          </section>
          <div class="hero-mystery-answer" id="mystery-answer" hidden>
            <div id="mystery-result"></div>
            <div id="home-practice"></div>
          </div>
        </div>
        <div class="hero-discover">
          <form id="home-search" class="hero-search-form" role="search">
            <div class="home-search">
              <label class="visually-hidden" for="home-query">${t('Search dishes', '搜索菜品')}</label>
              <input id="home-query" name="q" type="search" placeholder="${t('Noodles, 饺子, pizza…', '面、饺子、pizza…')}">
              <button class="primary" type="submit">${t('Search', '搜索')}</button>
            </div>
            <fieldset class="quick-filters">
              <legend>${t('Quick filters', '快速筛选')}</legend>
              <div class="filter-chips">${quickFilterButtons(true)}</div>
            </fieldset>
          </form>
          <div class="hero-places">
            <a class="hero-map-link" href="#map">${t('Explore the map', '浏览昆山地图')}</a>
            <a class="hero-map-link" href="#lunches?area=${Areas.far}">${t('Dishes farther from DKU', '昆山其他区域的菜品')}</a>
            <a class="hero-map-link" href="#groceries">${t('Groceries & shopping', '买菜与购物')}</a>
          </div>
        </div>
      </section>
      ${quickPhraseShelf()}
      ${studentGuideTip()}
      <div class="home-directory">
        <div class="wrap home-body">
          <section aria-labelledby="home-dishes-title">
            <div class="sectiontop">
              <h2 id="home-dishes-title">${t('Try something across town', '去昆山别处尝尝')}</h2>
              <a href="#lunches">${t(`All ${meals.length} dishes`, `全部 ${meals.length} 道菜`)}</a>
            </div>
            <div class="meal-list">${picks.map(meal => mealCard(meal)).join('')}</div>
          </section>
          <aside class="neighbourhood-note" aria-labelledby="home-places-title">
            <h2 id="home-places-title">${t('Where to eat', '去哪里吃')}</h2>
            <p>${t('Browse places by area.', '按区域浏览餐厅。')}</p>
            <div class="quick-places">
              ${areas.map(area => {
                const count = places.filter(place => Areas.matches(place, area)).length;
                return `<a href="#map?${new URLSearchParams({ area })}">
                  <strong>${esc(areaLabel(area))}</strong>
                  <span>${t(count === 1 ? '1 place' : `${count} places`, `${count} 家餐厅`)}</span>
                </a>`;
              }).join('')}
            </div>
            <a class="smallbutton" href="#map">${t('Open the map', '打开地图')}</a>
          </aside>
        </div>
      </div>
      <section class="wrap home-student-feed" aria-labelledby="home-notes-title">
        <div class="sectiontop">
          <h2 id="home-notes-title">${t('Student notes', '同学笔记')}</h2>
          <a href="#students">${t('View all notes', '查看全部笔记')}</a>
        </div>
        <div id="home-feed"></div>
      </section>`;

    const search = main.querySelector('#home-search');
    search.addEventListener('submit', event => {
      event.preventDefault();
      const query = new URLSearchParams();
      const q = search.elements.q.value.trim();
      const chip = event.submitter;
      const filter = chip?.getAttribute('name');
      if (q) query.set('q', q);
      if (['diet', 'spice'].includes(filter)) query.set(filter, chip.getAttribute('value'));
      location.hash = query.size ? 'lunches?' + query : 'lunches';
    });
    const kitchenAudio = main.querySelector('#mystery-audio');
    const wave = main.querySelector('.mystery-wave');
    const mysteryPlay = main.querySelector('#mystery-play');
    const mysteryStatus = main.querySelector('#mystery-status');
    const clueButton = main.querySelector('#mystery-read');
    const clue = main.querySelector('#mystery-clue');
    const revealButton = main.querySelector('#mystery-reveal');
    const progress = main.querySelector('#mystery-progress');
    const nextButton = main.querySelector('#mystery-next');
    const practiceLink = main.querySelector('#home-practice-link');
    const answer = main.querySelector('#mystery-answer');
    const result = main.querySelector('#mystery-result');
    const practice = main.querySelector('#home-practice');
    const showAudioError = () => {
      mysteryStatus.textContent = t('Sound unavailable. You can still read the clue.', '声音暂时无法播放，你仍然可以阅读线索。');
    };
    const revealDish = selection => {
      kitchenAudio.pause();
      const { dish } = mysteries[mysteryIndex];
      result.innerHTML = mysteryDish(dish);
      answer.hidden = false;
      revealButton.hidden = true;
      window.LunchPractice.mount(practice, dish, selection);
    };
    const saveMystery = revealed => {
      const { dish } = mysteries[mysteryIndex];
      const query = new URLSearchParams(location.hash.split('?')[1]);
      query.set('mystery', dish.id);
      if (revealed) query.set('phrase', dish.id);
      else query.delete('phrase');
      query.delete('request');
      history.replaceState(null, '', '#home?' + query);
    };
    const setClueOpen = open => {
      clue.hidden = !open;
      clueButton.setAttribute('aria-expanded', String(open));
      clueButton.textContent = open ? t('Hide the clue', '收起线索') : t('Read the clue', '阅读线索');
    };

    mysteryPlay.addEventListener('click', async () => {
      if (!kitchenAudio.paused && !kitchenAudio.ended) {
        kitchenAudio.pause();
        return;
      }
      mysteryStatus.textContent = '';
      const source = kitchenAudio.src;
      try {
        await kitchenAudio.play();
      } catch (error) {
        if (kitchenAudio.isConnected && kitchenAudio.src === source && error.name !== 'AbortError') showAudioError();
      }
    });
    for (const event of ['play', 'pause', 'ended']) {
      kitchenAudio.addEventListener(event, () => {
        const playing = !kitchenAudio.paused && !kitchenAudio.ended;
        mysteryPlay.toggleAttribute('data-playing', playing);
        mysteryPlay.textContent = playing
          ? t('Pause the sound', '暂停厨房声音')
          : t('Play the sound', '播放厨房声音');
      });
    }
    kitchenAudio.addEventListener('timeupdate', () => {
      const fraction = kitchenAudio.duration ? kitchenAudio.currentTime / kitchenAudio.duration : 0;
      const played = Math.floor(fraction * wave.children.length);
      for (const [index, bar] of Array.from(wave.children).entries()) bar.classList.toggle('played', index < played);
    });
    kitchenAudio.addEventListener('error', showAudioError);
    clueButton.addEventListener('click', () => setClueOpen(clue.hidden));
    practiceLink.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      kitchenAudio.pause();
      if (answer.hidden) {
        saveMystery(true);
        revealDish(mysteries[mysteryIndex].dish.id);
      }
      practice.querySelector('#practice-phrase').focus();
    });
    revealButton.addEventListener('click', () => {
      const { dish } = mysteries[mysteryIndex];
      saveMystery(true);
      revealDish(dish.id);
      result.querySelector('#mystery-dish').focus();
    });
    nextButton.addEventListener('click', () => {
      document.querySelectorAll('audio').forEach(audio => audio.pause());
      drawer.hidden = true;
      mysteryIndex = (mysteryIndex + 1) % mysteries.length;
      const { dish, clue: text } = mysteries[mysteryIndex];
      answer.hidden = true;
      revealButton.hidden = false;
      result.replaceChildren();
      practice.replaceChildren();
      clue.textContent = text;
      setClueOpen(false);
      kitchenAudio.src = dish.audio;
      wave.innerHTML = kitchenWave(dish.id);
      mysteryPlay.removeAttribute('data-playing');
      mysteryPlay.textContent = t('Play the sound', '播放厨房声音');
      mysteryStatus.textContent = '';
      progress.textContent = progressLabel();
      practiceLink.href = '#home?' + new URLSearchParams({ mystery: dish.id, phrase: dish.id });
      saveMystery(false);
    });
    if (params.has('phrase')) revealDish(params.get('phrase'));
    window.LunchCommunity.renderFeed(main.querySelector('#home-feed'), { limit: 3 });
  }

  function aboutPage() {
    const campus = window.LUNCH_CAMPUS_PHOTO;
    main.innerHTML = `
      <div class="wrap inside guide-page">
        <section class="about-intro" aria-labelledby="about-title">
          <div>
            <h1 id="about-title">${t('About Lunch by Ear', '关于 Lunch by Ear')}</h1>
            <p class="intro">${t(
              'Lunch by Ear helps Duke Kunshan University students find food near campus and across Kunshan. Each dish gives you the Chinese name and a spoken order to use at the counter.',
              'Lunch by Ear 帮助昆山杜克大学的同学在校园周边和昆山各地找吃的。每道菜都有中文菜名和点单发音，到店就能用。'
            )}</p>
            <a class="primary" href="#lunches">${t('Explore the dishes', '浏览菜品')}</a>
          </div>
          <figure class="about-campus">
            <img src="${esc(campus.src)}" width="960" height="720" loading="lazy"
              alt="${t('Fountain and buildings on the Duke Kunshan University campus', '昆山杜克大学校园的喷泉与建筑')}">
            <figcaption>
              ${t(campus.caption, campus.captionZh)} ·
              <a href="${esc(campus.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(campus.credit)}</a> ·
              <a href="${esc(campus.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(campus.license)}</a>
            </figcaption>
          </figure>
        </section>
        <section class="guide-sources" aria-labelledby="guide-sources-title">
          <h2 id="guide-sources-title">${t('How to read the guide', '如何使用这份指南')}</h2>
          <dl>
            <div>
              <dt>${t('Places and menus', '餐厅与菜单')}</dt>
              <dd>${t(
                'Restaurant cards link to their listing and menu sources where available. Use the map links for current directions.',
                '餐厅卡片附有店铺资料和可查到的菜单来源。行前可以通过地图链接查看路线。'
              )}</dd>
            </div>
            <div>
              <dt>${t('Student prices', '同学实付价格')}</dt>
              <dd>${t(
                'Budget filters use reviewed purchases from the past 90 days. A price includes the date, restaurant, and per-person amount.',
                '预算筛选使用近 90 天经审核的消费记录，价格旁会注明日期、餐厅和人均金额。'
              )}</dd>
            </div>
            <div>
              <dt>${t('Ordering audio', '点单语音')}</dt>
              <dd>${t(
                'The ordering clips use a synthesized male Mandarin voice. The kitchen sounds are recreated. You can slow the voice down or show the Chinese ordering card at the counter.',
                '点单短句使用普通话男声合成，厨房声音为再创作。你可以慢速播放，或到店直接出示中文点单卡。'
              )} <a href="https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh" target="_blank" rel="noopener noreferrer">${t('Voice model', '语音模型')}</a></dd>
            </div>
          </dl>
        </section>
      </div>`;
  }

  function contactPage() {
    main.innerHTML = `
      <section class="wrap inside guide-page">
        <h1>${t('Contact the guide', '联系我们')}</h1>
        <p class="intro">${t(
          'Have a lunch spot to share or a listing to correct? Send your note to the editor for review.',
          '想分享好吃的店，或者发现餐厅资料有变化？把你的发现提交给编辑审核。'
        )}</p>
        <div class="contact-options">
          <section>
            <h2>${t('Share a meal', '分享一餐')}</h2>
            <p>${t(
              'Tell us what you ordered, where you ate, and what it cost. You can add a photo and a tip for the next student.',
              '告诉我们你点了什么、在哪里吃、花了多少钱。也可以附上照片和一条给其他同学的建议。'
            )}</p>
            <a class="primary" href="#share">${t('Share your usual', '分享常吃的')}</a>
          </section>
          <section>
            <h2>${t('Correct a listing', '更新餐厅资料')}</h2>
            <p>${t(
              'Report a changed price, address, or menu item.',
              '反馈有变化的价格、地址或菜品。'
            )}</p>
            <form id="contact-report">
              <label for="contact-place">${t('Restaurant', '餐厅')}</label>
              <select id="contact-place" name="place" required>
                ${opts([['', t('Choose a restaurant', '选择餐厅')], ...places.map(place => [place.id, name(place)])])}
              </select>
              <button class="smallbutton" type="submit">${t('Report a change', '反馈变化')}</button>
            </form>
          </section>
        </div>
      </section>`;

    const form = main.querySelector('#contact-report');
    form.addEventListener('submit', event => {
      event.preventDefault();
      window.LunchCommunity.openReport(form.elements.place.value);
    });
  }

  const dietLabel = value => ({
    vegetarian: t('Vegetarian · reported', '素食 · 有资料'),
    vegan: t('Vegan · reported', '纯素 · 有资料'),
    'no-pork': t('No pork · reported', '无猪肉 · 有资料'),
    halal: t('Halal · reported', '清真 · 有资料')
  }[value]);
  function finder(params) {
    const dietaryOptions = ['vegetarian', 'vegan', 'no-pork', 'halal'].map(value => [value, dietLabel(value)]);
    const dishTypes = [...new Set(meals.map(meal => meal.kind))].map(kind => [kind, split(kind)]);
    main.innerHTML = `
      <section class="wrap inside">
        <header class="shopping-heading">
          <div>
            <h1>${t('Find a dish', '找菜品')}</h1>
            <p class="intro">${t('Search in English, Chinese or pinyin. Use Area to find dishes near DKU or farther out.', '支持中文、英文和拼音搜索。按区域筛选，找昆杜周边或昆山其他地方的菜品。')}</p>
          </div>
          <a class="smallbutton" href="#delivery">${t('Find lunch delivery', '找午餐外卖')}</a>
        </header>
        <form id="filters" class="filters expanded-filters" role="search">
          <label class="searchlab">
            ${t('Dish or ingredient', '菜名或食材')}
            <div><input name="q" type="search" value="${esc(params.get('q') || '')}" placeholder="${t('Noodles, 馄饨, niu rou', '面、馄饨、niu rou')}"></div>
          </label>
          <label>${t('Cuisine', '菜系')}
            <select name="cuisine">${opts([['', t('All cuisines', '所有菜系')], ...cuisines.map(item => [item.id, split(item.label)])], params.get('cuisine'))}</select>
          </label>
          <label>${t('Area', '区域')}
            <select name="area">${areaOptions(params.get('area'))}</select>
          </label>
          <div class="finder-budget">
            <label>${t('Dining', '用餐方式')}
              <select name="budgetMode">${opts([
                ['solo', t('Eating alone', '一个人吃')], ['sharing', t('Sharing', '一起分享')]
              ], params.get('budgetMode') || 'solo')}</select>
            </label>
            <label><span id="budget-label">${t('Order budget', '整份预算')}</span>
              <select name="budget">${opts([
                ['', t('Any budget', '不限预算')], ['15', t('Under ¥15', '低于 ¥15')],
                ['25', t('Under ¥25', '低于 ¥25')], ['40', t('Under ¥40', '低于 ¥40')],
                ['unknown', t('Price not confirmed', '价格待确认')]
              ], params.get('budget'))}</select>
            </label>
            <label class="checklabel sample-prices-toggle"><input name="sample" type="checkbox" value="1" ${params.get('sample') === '1' ? 'checked' : ''}>${t('Use sample prices', '使用示例价格')}</label>
          </div>
          <fieldset class="quick-filters finder-quick-filters">
            <legend>${t('Quick filters', '快速筛选')}</legend>
            <div class="filter-chips">${quickFilterButtons()}</div>
          </fieldset>
          <details class="more-filters" ${['diet', 'kind', 'spice', 'saved'].some(key => params.get(key)) ? 'open' : ''}>
            <summary>${t('Diet, spice & more', '饮食偏好、辣度等')}</summary>
            <div>
              <label>${t('Dietary preference', '饮食偏好')}
                <select name="diet">${opts([['', t('Any preference', '不限')], ...dietaryOptions], params.get('diet'))}</select>
              </label>
              <label>${t('Dish type', '菜品类型')}
                <select name="kind">${opts([['', t('All dishes', '所有类型')], ...dishTypes], params.get('kind'))}</select>
              </label>
              <label>${t('Spice', '辣度')}
                <select name="spice">${opts([['', t('Any spice level', '不限辣度')], ...['Mild', 'Spicy', 'Variable'].map(value => [value, spice(value)])], params.get('spice'))}</select>
              </label>
              <label class="checklabel"><input name="saved" type="checkbox" value="1" ${params.get('saved') ? 'checked' : ''}>${t('Only my saved dishes', '只看收藏')}</label>
            </div>
          </details>
        </form>
        <p id="budget-note" class="filter-note"></p>
        <p id="sample-note" class="filter-note sample-price-note" role="status" hidden>${t('Sample prices are fictional and only for trying the budget filter.', '示例价格为虚构数据，仅供体验预算筛选。')}</p>
        <p class="filter-note" id="filter-guidance" hidden></p>
        <div class="resultshead">
          <p id="count" role="status"></p>
          <div class="minor-actions">
            <button class="smallbutton" id="pick" type="button">${t('Pick for me', '帮我选一道')}</button>
            <button class="textlink" id="reset" type="button">${t('Clear filters', '清除筛选')}</button>
          </div>
        </div>
        <div id="pick-result" role="status"></div>
        <div id="results" class="meal-list finder-list"></div>
      </section>`;

    const form = main.querySelector('#filters');
    const pick = main.querySelector('#pick');
    const pickResult = main.querySelector('#pick-result');
    const guidance = main.querySelector('#filter-guidance');
    const results = main.querySelector('#results');
    const budget = form.elements.budget;
    const unknownBudget = budget.querySelector('option[value="unknown"]');
    const budgetLabel = form.querySelector('#budget-label');
    const budgetNote = main.querySelector('#budget-note');
    const sampleNote = main.querySelector('#sample-note');
    const chips = [...form.querySelectorAll('button[data-quick-field]')];
    let selection = {};
    let found = [];
    function update() {
      const sample = form.elements.sample.checked;
      if (sample && budget.value === 'unknown') budget.value = '';
      unknownBudget.disabled = sample;
      const params = new URLSearchParams([...new FormData(form)].filter(([, value]) => value));
      if (params.get('budgetMode') === 'solo') params.delete('budgetMode');
      selection = { ...Object.fromEntries(params), query: params.get('q') };
      const sharing = selection.budgetMode === 'sharing';
      budgetLabel.textContent = sharing ? t('Budget per person', '人均预算') : t('Order budget', '整份预算');
      const basis = sharing
        ? t('Sharing divides the order total by the recorded number of diners.', '一起分享时，按记录的用餐人数平摊点单总价。')
        : t('Eating alone uses the full order total.', '一个人吃时，按整份点单的总价计算。');
      budgetNote.textContent = sample ? basis : `${basis} ${t('Prices come from reviewed purchases in the last 90 days.', '价格来自近90天经审核的消费记录。')}`;
      sampleNote.hidden = !sample;
      const savedMeals = P.ids('meals');
      const prices = priceRecords(selection);
      found = meals.filter(meal => P.matches(meal, selection, prices, savedMeals));
      history.replaceState(null, '', '#lunches' + (params.size ? '?' + params : ''));
      main.querySelector('#count').textContent = t(found.length === 1 ? '1 dish' : `${found.length} dishes`, `${found.length} 道菜`);
      pick.disabled = !found.length;
      for (const chip of chips) {
        chip.setAttribute('aria-pressed', String(selection[chip.dataset.quickField] === chip.getAttribute('value')));
      }
      const selectedChip = quickFilters.find(chip => chip.field === 'diet' && chip.value === selection.diet) ||
        quickFilters.find(chip => chip.field === 'spice' && chip.value === selection.spice);
      guidance.hidden = !selectedChip;
      if (selectedChip) {
        const advice = selectedChip.field === 'spice'
          ? t('Not spicy shows dishes tagged Mild. For no chilli, ask the kitchen.', '不辣筛选显示标为温和口味的菜品。需要不加辣椒时请向店家说明。')
          : t('Check today’s ingredients and preparation with the restaurant.', '请向餐厅确认当天的配料和制作方式。');
        guidance.innerHTML = `${advice} <a href="#home?phrase=${selectedChip.phrase}">${t('Practice asking in Mandarin', '练习用普通话询问')}</a>`;
      }
      pickResult.replaceChildren();
      if (found.length) {
        results.innerHTML = found.map(meal => mealCard(meal, selection)).join('');
        return;
      }
      const numericBudget = Number(selection.budget) > 0;
      const hasUnpricedMatches = !sample && numericBudget && meals.some(meal =>
        P.matches(meal, { ...selection, budget: 'unknown' }, records, savedMeals));
      results.innerHTML = `<div class="empty">
        <h2>${numericBudget ? t('No dishes match this budget', '没有符合此预算的菜品') : t('No matching dishes', '没有符合条件的菜品')}</h2>
        <p>${hasUnpricedMatches
          ? t('Some matching dishes have no recent reviewed price. You can browse them and check the price with the restaurant.', '部分符合其他筛选条件的菜品暂无近期审核价格。你可以浏览这些菜品，再向店家确认价格。')
          : t('Try a different search, budget or filter.', '试试其他搜索词、预算或筛选条件。')}</p>
        ${hasUnpricedMatches ? `<button type="button" class="smallbutton" data-browse-unpriced>${t('Browse dishes with unconfirmed prices', '浏览价格待确认的菜品')}</button>` : ''}
      </div>`;
    }

    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    results.addEventListener('click', event => {
      if (!event.target.closest('[data-browse-unpriced]')) return;
      budget.value = 'unknown';
      update();
      budget.focus();
    });
    for (const chip of chips) {
      chip.addEventListener('click', () => {
        const control = form.elements.namedItem(chip.dataset.quickField);
        const value = chip.getAttribute('value');
        control.value = control.value === value ? '' : value;
        update();
      });
    }
    main.querySelector('#reset').addEventListener('click', () => {
      for (const control of form.querySelectorAll('input, select')) {
        if (control.type === 'checkbox') control.checked = false;
        else control.value = '';
      }
      form.elements.budgetMode.value = 'solo';
      update();
      form.elements.q.focus();
    });
    pick.addEventListener('click', () => {
      const meal = found[Math.floor(Math.random() * found.length)];
      if (!meal) return;
      const { diet, area } = selection;
      const price = displayPrice(meal, selection);
      const place = P.placesFor(meal, records, diet, area)[0];
      pickResult.innerHTML = `
        <div class="pick-note">
          <strong>${t('Try', '试试')} <a href="${mealHref(meal, selection)}">${esc(name(meal))}</a></strong>
          <p>${cuisine(meal)} · ${spice(meal.spice)}${place ? ' · ' + esc(split(place.area)) : ''}</p>
          ${priceLine(price, selection)}
        </div>`;
    });
    update();
  }

  function ordering(meal) {
    const common = window.LUNCH_ORDER_PHRASES;
    return `
      <section class="order-note">
        <h2>${t('How to order', '怎么点')}</h2>
        ${window.LunchPractice.requestControl(meal)}
        <div aria-live="polite" aria-atomic="true">
          <p class="orderzh" lang="zh-CN" data-order-text>${esc(meal.order)}</p>
          <p class="orderpinyin" lang="zh-Latn-pinyin" data-order-pinyin>${esc(meal.pinyin)}</p>
          ${I.lang === 'en' ? `<p data-order-meaning>${esc(meal.english)}</p>` : ''}
        </div>
        <div class="minor-actions">
          ${button('speak', t('Hear the order', '听点单'), meal.id, 'data-use-order')}
          ${button('speak', t('Slow', '慢速'), meal.id, 'data-use-order data-rate="0.75"')}
          ${button('copy', t('Copy Chinese', '复制中文'), meal.id, 'data-use-order')}
          ${button('order', t('Show to staff', '出示点单卡'), meal.id, 'data-use-order')}
        </div>
        <p class="fineprint">${t('Synthesized male Mandarin voice', '普通话男声合成语音')}</p>
        <details class="phrase-notes">
          <summary>${t('More phrases', '更多实用短语')}</summary>
          <div class="phrase-strip">${common.map(phrase => button('speak', t(phrase.label, phrase.labelZh), phrase.id)).join('')}</div>
        </details>
      </section>`;
  }

  function photoCredit(picture) {
    return `${t('Dish example', '菜品示例')} · <a href="${esc(picture.source)}" target="_blank" rel="noopener noreferrer">${esc(picture.credit)}</a>
      · <a href="${esc(picture.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(picture.license)}</a>
      · ${t('Resized', '已缩放')}`;
  }

  function sampleFigure(meal, picture) {
    return `<figure class="catalog-photo">
      <button type="button" data-action="example-photo" data-id="${meal.id}" aria-label="${t('Enlarge dish example', '放大菜品示例')}">
        <img src="${esc(picture.src)}" width="${picture.width}" height="${picture.height}" loading="lazy"
          alt="${esc(t(picture.alt, picture.altZh))}">
      </button>
      <figcaption>${photoCredit(picture)}</figcaption>
    </figure>`;
  }

  function detail(meal, filters) {
    const { diet = '', area = '' } = filters;
    const localized = I.meal(meal);
    const locations = P.placesFor(meal, records, diet, area);
    const price = displayPrice(meal, filters);
    const photos = photosFor(meal.id).filter(note => locations.some(place => place.id === note.placeId)).slice(0, 6);
    const example = examplePhoto(meal);
    const showExample = example && !photos.some(note => note.photoKind === 'food');
    const meta = window.LUNCH_MEAL_DETAILS?.[meal.id];
    const dietPlace = places.find(place => place.id === meta?.dietEvidence?.placeId);
    const hasAside = showExample || photos.length || meal.audio;
    const shareParams = new URLSearchParams({ meal: meal.id });
    if (locations.length === 1) shareParams.set('place', locations[0].id);
    const deliveryPlace = locations.length === 1 && locations[0].area !== 'On campus · 校内' ? locations[0].id : '';
    const backHref = esc('#lunches' + finderQuery(filters));
    main.innerHTML = `
      <div class="wrap inside">
        <a class="back" href="${backHref}">${t('Dishes', '菜品')}${area ? ' · ' + esc(areaLabel(area)) : ''}</a>
        <div class="dish-layout${hasAside ? '' : ' without-aside'}">
          <section class="dish-main">
            <p class="eyebrow">${cuisine(meal)}</p>
            <h1>${esc(name(meal))}</h1>
            <p class="chinesename" lang="${t('zh-CN', 'en')}">${esc(I.lang === 'zh' ? meal.name : meal.cn)}</p>
            <p class="intro">${esc(localized.description)}</p>
            <div class="price-line">${priceLine(price, filters)}</div>
            <div class="minor-actions">
              ${save('meals', meal.id)}
              <a class="smallbutton" href="${esc(Shopping.deliveryHref({ meal: meal.id, place: deliveryPlace }))}">${t('Find delivery', '查找外卖')}</a>
              <a href="#share?${shareParams}">${t('Share a price or photo', '分享价格或照片')}</a>
            </div>
            ${ordering(meal)}
            <details class="ordering-tip">
              <summary>${t('Ordering tip', '点菜小提示')}</summary>
              <p>${esc(localized.tip)}</p>
              ${meta?.verifiedDiet?.length && dietPlace ? `<p class="diet-note">
                ${meta.verifiedDiet.map(dietLabel).join(' · ')}:
                <a href="#map/${dietPlace.id}">${esc(name(dietPlace))}</a>.
                ${esc(localized.dietNote || t('Confirm today’s ingredients at the kitchen.', '请向餐厅确认当天配料。'))}
                <a href="${esc(t(meta.dietEvidence.sourceUrl, meta.dietEvidence.sourceUrlZh))}" target="_blank" rel="noopener noreferrer">${t('Read the source', '查看资料来源')}</a>
              </p>` : ''}
            </details>
          </section>
          ${hasAside ? `<aside class="dish-aside">
            ${showExample ? sampleFigure(meal, example) : ''}
            ${photos.length ? `<section class="photo-notebook">
              <h2>${t('From student visits', '同学到店实拍')}</h2>
              <div class="photo-gallery">${photos.map(photo).join('')}</div>
            </section>` : ''}
            ${meal.audio ? `<section class="sound-note">
              <h2>${t('Listen to the kitchen', '听听厨房的声音')}</h2>
              <audio controls preload="none" src="${meal.audio}"></audio>
              <p>${t('10-second sound recreation', '10 秒厨房声音再创作')}</p>
              ${localized.sound ? `<p>${esc(localized.sound)}</p>` : ''}
            </section>` : ''}
          </aside>` : ''}
        </div>
        <section class="related-places">
          <div class="sectiontop"><h2>${t('Where to look', '去哪里找')}</h2><a href="#map">${t('Places & map', '餐厅与地图')}</a></div>
          ${locations.length
            ? `<p class="sectionlede">${esc(localized.placeNote || t('Check the branch’s current menu and ingredients before you go.', '出发前可以确认当前菜单和配料。'))}</p>
              <div class="place-grid">${locations.map(place => placeCard(place, false, meal.id)).join('')}</div>`
            : `<p>${t('This dish is an ordering idea. Search nearby places for it:', '这道菜是点单灵感，可以搜索附近餐厅：')}</p>
              ${window.LunchMap.buttons('昆山市 ' + meal.cn)}`}
        </section>
      </div>`;
    window.LunchPractice.mountRequest(main.querySelector('.order-note'), meal);
  }

  function map(id, params) {
    main.innerHTML = `
      <div class="wrap inside">
        <h1>${t('Places & map', '餐厅与地图')}</h1>
        <p class="intro">${t('Browse restaurants near DKU or across Kunshan. Use Amap or Apple Maps to plan your route.', '浏览昆杜周边和昆山各地的餐厅，并用高德或苹果地图规划路线。')}</p>
        <form class="place-filters" role="search">
          <label>${t('Find a place', '搜索餐厅')}
            <input id="place-query" name="q" type="search" value="${esc(params.get('q') || '')}" placeholder="${t('Name, cuisine or address', '店名、菜系或地址')}">
          </label>
          <label>${t('Area', '区域')}<select name="area" id="area">${areaOptions(params.get('area'))}</select></label>
          <label>${t('Cuisine', '菜系')}
            <select name="cuisine" id="place-cuisine">${opts([['', t('All cuisines', '所有菜系')],
              ...cuisines.filter(item => places.some(place => place.cuisine === item.id)).map(item => [item.id, split(item.label)])
            ], params.get('cuisine'))}</select>
          </label>
        </form>
        <div id="mapview"></div>
        <div class="resultshead"><p id="place-count" role="status"></p></div>
        <div id="place-results" class="place-grid"></div>
      </div>`;
    const form = main.querySelector('.place-filters');
    const results = main.querySelector('#place-results');
    const mapNode = main.querySelector('#mapview');
    let selected = id;
    let found = [];

    function saveRoute() {
      const filters = new URLSearchParams([...new FormData(form)].filter(([, value]) => value));
      history.replaceState(null, '', '#map' + (selected ? '/' + selected : '') + (filters.size ? '?' + filters : ''));
    }

    function selectPlace(placeId) {
      selected = placeId;
      results.querySelectorAll('.placecard').forEach(card => card.classList.toggle('selected', card.id === 'place-' + placeId));
      saveRoute();
    }

    function update() {
      const filters = new FormData(form);
      const q = window.LunchSearch.normalize(filters.get('q'));
      found = places.filter(place => {
        if (!Areas.matches(place, filters.get('area'))) return false;
        if (filters.get('cuisine') && place.cuisine !== filters.get('cuisine')) return false;
        const searchable = window.LunchSearch.normalize([place.name, place.cn, place.area, place.cuisineLabel, place.address, ...place.dishes].join(' '));
        return q.split(/\s+/).every(word => searchable.includes(word));
      });
      if (!found.some(place => place.id === selected)) selected = null;
      main.querySelector('#place-count').textContent = t(found.length === 1 ? '1 place' : `${found.length} places`, `${found.length} 家餐厅`);
      results.innerHTML = found.length
        ? found.map(place => placeCard(place, place.id === selected)).join('')
        : `<p class="empty">${t('No places match. Try another area or cuisine.', '没有匹配的餐厅，试试其他区域或菜系。')}</p>`;
      if (!mapView) {
        mapView = window.LunchMap.overview(mapNode, found, selected, placeId => {
          selectPlace(placeId);
          results.querySelector('#place-' + placeId)?.scrollIntoView({ block: 'nearest' });
        });
      } else {
        mapView.update(found, selected);
      }
      saveRoute();
    }

    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    results.addEventListener('click', event => {
      const title = event.target.closest('[data-action="selectplace"]');
      if (!title) return;
      event.stopPropagation();
      selectPlace(title.dataset.id);
      mapView.update(found, selected);
      mapNode.scrollIntoView({ block: 'start' });
    });
    update();
  }

  function savedPage(){const sm=meals.filter(m=>P.saved('meals',m.id)),sp=places.filter(p=>P.saved('places',p.id));main.innerHTML=`<div class="wrap inside"><p class="eyebrow">${t('KEPT ON THIS DEVICE','保存在此设备')}</p><h1>${t('Saved','收藏')}</h1><p class="intro">${t('Keep the dishes and places you want to come back to. No account needed.','收藏想再吃的菜、想再去的店，无需注册。')}</p><section class="saved-section"><h2>${t('Saved dishes','收藏的菜品')}</h2><div class="meal-list finder-list">${sm.length?sm.map(m=>mealCard(m)).join(''):`<p class="empty">${t('Your saved dishes will appear here.','收藏的菜品会显示在这里。')} <a href="#lunches">${t('Find a dish','找一道菜')}</a></p>`}</div></section><section class="saved-section"><h2>${t('Saved places','收藏的餐厅')}</h2><div class="place-grid">${sp.length?sp.map(p=>placeCard(p)).join(''):`<p>${t('Save a place from the directory.','在餐厅目录中收藏一家店。')} <a href="#map">${t('Browse places','浏览餐厅')}</a></p>`}</div></section></div>`;}
  function showDialog(html, className = '') {
    const alreadyOpen = dialog.open;
    if (!alreadyOpen) lastFocus = document.activeElement;
    dialog.className = className;
    dialog.innerHTML = `<button class="dialogclose" data-action="close" type="button" aria-label="${t('Close', '关闭')}">×</button>${html}`;
    const heading = dialog.querySelector('h2');
    if (heading) {
      heading.id = 'dialog-title';
      dialog.setAttribute('aria-labelledby', heading.id);
      dialog.removeAttribute('aria-label');
    } else {
      dialog.removeAttribute('aria-labelledby');
      dialog.setAttribute('aria-label', t('Student photograph', '同学实拍'));
    }
    if (!alreadyOpen) dialog.showModal();
    dialog.querySelector('button').focus();
  }

  function orderFor(id) {
    return meals.find(meal => meal.id === id) || window.LUNCH_ORDER_PHRASES.find(phrase => phrase.id === id);
  }

  function speak(id, rate = 1, request = '') {
    const phrase = orderFor(id);
    if (!phrase) return;
    const combined = window.LunchPractice.compose(phrase, request);
    if (dialog.open) dialog.close();
    document.querySelectorAll('audio').forEach(audio => audio.pause());
    drawer.hidden = false;
    drawer.innerHTML = `
      <div class="drawercap">
        <div>
          <span class="eyebrow">${t('Male Mandarin voice · synthesized', '普通话男声合成语音')}</span>
          <strong lang="zh-CN">${esc(combined.order)}</strong>
          <span class="drawer-pinyin" lang="zh-Latn-pinyin">${esc(combined.pinyin)}</span>
        </div>
        <button type="button" data-action="closedrawer" aria-label="${t('Close audio player', '关闭语音播放器')}">×</button>
      </div>
      <audio controls aria-label="${t('Mandarin pronunciation', '普通话发音')}"></audio>
      <div class="minor-actions">
        ${button('speed', t('Normal', '正常'), '', 'data-rate="1" aria-pressed="' + (rate === 1) + '"')}
        ${button('speed', t('Slow · 0.75×', '慢速 · 0.75×'), '', 'data-rate="0.75" aria-pressed="' + (rate === 0.75) + '"')}
      </div>`;
    const audio = drawer.querySelector('audio');
    audio.defaultPlaybackRate = audio.playbackRate = rate;
    const player = window.LunchPractice.playlist(audio, () =>
      announce(t('Use the play control to hear the order.', '请按播放按钮听点单内容。')));
    player.load(combined.clipIds);
    player.play();
  }

  let announcementTimer;function announce(text){clearTimeout(announcementTimer);document.querySelector('#announce').textContent=text;announcementTimer=setTimeout(()=>document.querySelector('#announce').textContent='',4000);}
  const pageLabels = {
    home: ['Home', '首页'],
    lunches: ['Dishes', '菜品'],
    map: ['Places & Map', '餐厅与地图'],
    groceries: ['Groceries', '买菜购物'],
    delivery: ['Delivery', '外卖与配送'],
    students: ['Student Notes', '同学笔记'],
    about: ['About', '关于'],
    contact: ['Contact', '联系'],
    saved: ['Saved', '收藏'],
    share: ['Share your usual', '分享常吃的']
  };
  const nav = document.querySelector('#primarynav');
  const menuButton = document.querySelector('.menutoggle');
  const languageButton = document.querySelector('#language');

  function setMenuOpen(open) {
    nav.classList.toggle('expanded', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? t('Close', '关闭') : t('Menu', '菜单');
  }

  function updateChrome(page, params) {
    const deliverySection = params.has('store') || params.get('type') === 'groceries' ? 'groceries' : 'lunches';
    const section = { meal: 'lunches', share: 'contact', delivery: deliverySection }[page] || page;
    for (const link of document.querySelectorAll('[data-nav]')) {
      const id = link.dataset.nav;
      link.textContent = t(...pageLabels[id]);
      if (id === page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      link.toggleAttribute('data-current-section', id === section && id !== page);
    }
    setMenuOpen(false);
    languageButton.textContent = t('中文', 'English');
    languageButton.lang = t('zh-CN', 'en');
    languageButton.title = t('切换到中文', 'Switch to English');
    document.querySelector('.brand').setAttribute('aria-label', t('Lunch by Ear home', 'Lunch by Ear 首页'));
    document.querySelector('.skip').textContent = t('Skip to content', '跳转到正文');
    nav.setAttribute('aria-label', t('Main navigation', '主导航'));
    document.querySelector('.footerinfo').setAttribute('aria-label', t('Footer navigation', '页脚导航'));
    document.querySelector('#footer-description').textContent = t(
      'A student guide to eating and shopping in Kunshan.',
      '同学们的昆山美食与购物指南。'
    );
  }

  function studentPage() {
    main.innerHTML = `
      <section class="wrap inside">
        <h1>${t('Student notes', '同学们的午餐笔记')}</h1>
        <p class="intro">${t(
          'Real purchases, personal tips and photos, reviewed before appearing here.',
          '真实消费、亲身建议和照片，审核后在这里分享。'
        )}</p>
        <div id="student-feed"></div>
        ${studentGuideTip({ inset: true })}
      </section>`;
    window.LunchCommunity.renderFeed(main.querySelector('#student-feed'));
  }

  function render({ scrollToTop = true } = {}) {
    mapView?.destroy?.();
    mapView = null;
    document.querySelectorAll('audio').forEach(audio => audio.pause());
    drawer.hidden = true;
    if (dialog.open) dialog.close();

    const [path, query = ''] = location.hash.slice(1).split('?');
    const [route, id] = path.split('/');
    const meal = route === 'meal' ? meals.find(item => item.id === id) : null;
    const page = meal ? 'meal' : Object.hasOwn(pageLabels, route) ? route : 'home';
    const params = new URLSearchParams(query);

    updateChrome(page, params);
    switch (page) {
      case 'lunches': finder(params); break;
      case 'meal': detail(meal, Object.fromEntries(params)); break;
      case 'map': map(id, params); break;
      case 'groceries': Shopping.renderStores(main, params); break;
      case 'delivery': Shopping.renderDelivery(main, params); break;
      case 'saved': savedPage(); break;
      case 'students': studentPage(); break;
      case 'share': window.LunchCommunity.render(main); break;
      case 'about': aboutPage(); break;
      case 'contact': contactPage(); break;
      default: home(params);
    }
    const title = meal ? name(meal) : t(...pageLabels[page]);
    document.title = page === 'home'
      ? t('Lunch by Ear · Lunch around Kunshan', 'Lunch by Ear · 昆山午餐指南')
      : `${title} · Lunch by Ear`;
    if (scrollToTop) window.scrollTo(0, 0);
  }

  document.addEventListener('click', async event => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, id, kind, rate, request = '' } = target.dataset;
    const meal = meals.find(item => item.id === id);
    switch (action) {
      case 'save': {
        const saved = P.toggle(kind, id);
        target.textContent = saved ? t('Saved', '已收藏') : t('Save', '收藏');
        target.setAttribute('aria-pressed', String(saved));
        announce(saved ? t('Saved on this device.', '已保存在此设备。') : t('Removed from saved items.', '已取消收藏。'));
        if (location.hash.startsWith('#saved')) savedPage();
        else if (location.hash.startsWith('#lunches') && main.querySelector('[name=saved]')?.checked) {
          main.querySelector('#filters').dispatchEvent(new Event('change'));
        }
        break;
      }
      case 'speak':
        speak(id, Number(rate) || 1, request);
        break;
      case 'speed': {
        const audio = drawer.querySelector('audio');
        if (!audio) break;
        audio.defaultPlaybackRate = audio.playbackRate = Number(rate);
        drawer.querySelectorAll('[data-action=speed]').forEach(button => {
          button.setAttribute('aria-pressed', String(button === target));
        });
        break;
      }
      case 'closedrawer':
        drawer.querySelector('audio')?.pause();
        drawer.hidden = true;
        break;
      case 'close':
        dialog.close();
        break;
      case 'order': {
        const phrase = orderFor(id);
        if (!phrase) break;
        const combined = window.LunchPractice.compose(phrase, request);
        const extra = `data-request="${esc(request)}"`;
        showDialog(`<h2>${t('Show to staff', '出示点单卡')}</h2>
          <p class="orderzh" lang="zh-CN">${esc(combined.order)}</p>
          <p class="orderpinyin" lang="zh-Latn-pinyin">${esc(combined.pinyin)}</p>
          ${I.lang === 'en' ? `<p>${esc(combined.english)}</p>` : ''}
          <div class="minor-actions">
            ${button('speak', t('Hear the order', '听点单'), id, extra)}
            ${button('copy', t('Copy Chinese', '复制中文'), id, extra)}
          </div>`, 'counter-order');
        break;
      }
      case 'copy': {
        const phrase = orderFor(id);
        if (!phrase) break;
        const combined = window.LunchPractice.compose(phrase, request);
        try {
          await navigator.clipboard.writeText(combined.order);
          if (target.dataset.id === id && (target.dataset.request || '') === request) target.textContent = t('Copied', '已复制');
          announce(t('Chinese order copied.', '已复制中文点菜内容。'));
        } catch {
          showDialog(`<h2>${t('Select and copy', '选择并复制')}</h2><textarea class="copy-order" lang="zh-CN" aria-label="${t('Chinese order', '中文点单内容')}" readonly>${esc(combined.order)}</textarea>`);
          dialog.querySelector('textarea').select();
        }
        break;
      }
      case 'selectplace':
        location.hash = 'map/' + id;
        break;
      case 'report':
        window.LunchCommunity.openReport(id);
        break;
      case 'example-photo': {
        if (!meal) break;
        const picture = examplePhoto(meal);
        if (picture) showDialog(`<h2>${esc(name(meal))}</h2>
          <img class="enlarged-photo" src="${esc(picture.src)}" alt="${esc(t(picture.alt, picture.altZh))}">
          <p class="fineprint">${photoCredit(picture)}</p>`);
        break;
      }
      case 'photo': {
        const record = records.find(item => item.id === id);
        if (record) showDialog(`<img class="enlarged-photo" src="${esc(record.photo)}" alt="${esc(photoKind(record))} · ${esc(record.shop)}">
          <p>${esc(photoKind(record))} · ${esc(record.shop)}<br>${esc(record.credit)} · ${esc(record.paidOn)}</p>`);
        break;
      }
    }
  });
  languageButton.addEventListener('click', () => {
    I.setLang(I.lang === 'en' ? 'zh' : 'en');
    render({ scrollToTop: false });
  });
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    setMenuOpen(open);
    if (open) (nav.querySelector('[aria-current="page"]') || nav.querySelector('a')).focus();
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMenuOpen(false);
    if (location.hash === link.hash) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
    setMenuOpen(false);
    menuButton.focus();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.masthead') && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
    }
  });
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });
  dialog.addEventListener('close', () => {
    if (lastFocus?.isConnected) lastFocus.focus();
  });
  document.addEventListener('play', event => {
    if (event.target.tagName === 'AUDIO') {
      document.querySelectorAll('audio').forEach(audio => {
        if (audio !== event.target) audio.pause();
      });
    }
  }, true);
  window.addEventListener('hashchange', () => {
    render();
    main.focus({ preventScroll: true });
  });

  render();
  window.LunchCommunity.loadApproved().then(list => {
    records = list.filter(record => record.status === 'approved' && places.some(place => place.id === record.placeId));
    const route = location.hash.slice(1).split(/[/?]/)[0];
    if (records.length && !['share', 'about', 'contact', 'students', 'groceries', 'delivery'].includes(route)) render({ scrollToTop: false });
  }).catch(() => {});
})();
