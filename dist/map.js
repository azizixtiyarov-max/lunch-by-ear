/* The street map uses WGS84 positions from place-evidence.js. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[ch]));
  const t = (en, zh) => window.LunchI18n?.t(en, zh) || en;
  const displayName = place => t(place.name, place.cn);
  const cityCentre = [31.345, 120.972];
  const campusCentre = [31.4154, 120.8930];

  function links(query) {
    return {
      amap: 'https://uri.amap.com/search?' + new URLSearchParams({
        keyword: query, city: '昆山', view: 'map', src: 'LunchByEar', callnative: '1'
      }),
      apple: 'https://maps.apple.com/search?' + new URLSearchParams({ query })
    };
  }

  function placeQuery(place) {
    return place.cn + ' ' + place.address;
  }

  function buttons(query, compact = false) {
    const urls = links(query);
    return `<div class="maplinks${compact ? ' compact' : ''}">
      <a href="${esc(urls.amap)}" target="_blank" rel="noopener noreferrer">${t('Amap 高德', '高德地图')}</a>
      <a href="${esc(urls.apple)}" target="_blank" rel="noopener noreferrer">${t('Apple Maps', '苹果地图')}</a>
    </div>`;
  }

  function overview(container, places = window.LUNCH_PLACES || [], selectedId, onSelect) {
    const evidence = window.LUNCH_PLACE_EVIDENCE || {};
    const anchors = window.LUNCH_MAP_ANCHORS || [];
    const L = window.L;
    container.innerHTML = `
      <section class="area-map" aria-label="${t('Restaurant map', '餐厅地图')}">
        <div class="mapheading">
          <h2>${t('Kunshan restaurant map', '昆山餐厅地图')}</h2>
          <a class="map-external" href="https://www.openstreetmap.org/#map=11/31.345/120.972" target="_blank" rel="noopener noreferrer">
            ${t('Larger map', '查看大地图')}
          </a>
        </div>
        <div class="live-map" role="region" aria-label="${t('Interactive restaurant map', '餐厅互动地图')}"></div>
        <p class="map-status" role="status"></p>
        <p class="map-reference" hidden>${t('Campus reference', '校园参考点')} ·
          ${anchors.map(anchor => `<a href="${esc(anchor.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(t(anchor.name, anchor.cn))}</a>`).join(', ')}</p>
        <p class="mapcaption" hidden>${t('Street tiles unavailable. Restaurant map links remain available.', '街道地图暂时无法加载。仍可使用餐厅地图链接。')}</p>
        <div class="map-selected" hidden></div>
      </section>`;
    const frame = container.querySelector('.live-map');
    const status = container.querySelector('.map-status');
    const campusReference = container.querySelector('.map-reference');
    const tileMessage = container.querySelector('.mapcaption');
    const panel = container.querySelector('.map-selected');
    const externalMap = container.querySelector('.map-external');
    let map;
    let campusMarkers = [];
    let pinned = [];
    let restaurantMarkers = [];

    const markerIcon = (type = '', label = '') => L.divIcon({
      className: 'lunch-pin-shell',
      html: `<span class="lunch-pin ${type}" aria-hidden="true">${label}</span>`,
      iconSize: [30, 36], iconAnchor: [15, 32], popupAnchor: [0, -30]
    });

    function pinPopup(place) {
      const location = evidence[place.id];
      const dishes = window.LunchI18n?.place(place).dishes || place.dishes;
      const names = dishes.slice(0, 2).map(dish => dish.split(' · ')[0]).join(' · ');
      return `<strong>${esc(displayName(place))}</strong><p lang="zh-CN">${esc(place.address)}</p>
        ${names ? `<p>${esc(names)}</p>` : ''}
        ${buttons(placeQuery(place), true)}
        <a class="pin-source" href="${esc(location.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t('Location source', '位置来源')}</a>`;
    }

    function showSelected(place) {
      panel.hidden = !place;
      panel.innerHTML = place ? `
        <div><strong>${esc(displayName(place))}</strong><p lang="zh-CN">${esc(place.address)}</p>
          ${evidence[place.id] ? '' : `<p>${t('Use the address links for this listing.', '这家店请通过地址链接查看。')}</p>`}
        </div>${buttons(placeQuery(place), true)}` : '';
    }

    function markSelection() {
      for (const { marker, group } of restaurantMarkers) {
        marker.getElement().classList.toggle('is-selected', group.some(({ place }) => place.id === selectedId));
      }
    }

    function selectVenue(place) {
      selectedId = place.id;
      showSelected(place);
      markSelection();
      onSelect?.(place.id);
    }

    function branchChooser(group) {
      const content = document.createElement('div');
      content.innerHTML = `<strong>${t('Choose a restaurant', '选择餐厅')}</strong>
        <ul class="pin-choices">${group.map(({ place }) => `<li><button type="button" value="${esc(place.id)}">${esc(displayName(place))}</button></li>`).join('')}</ul>`;
      content.addEventListener('click', event => {
        const choice = group.find(({ place }) => place.id === event.target.closest('button')?.value);
        if (choice) selectVenue(choice.place);
      });
      return content;
    }

    function renderRestaurantMarkers() {
      for (const { marker } of restaurantMarkers) marker.remove();
      // Combine overlapping hit areas at this zoom while keeping every branch selectable.
      const groups = [];
      for (const place of pinned) {
        const { lat, lon } = evidence[place.id];
        const point = map.project([lat, lon]);
        const group = [{ place, lat, lon, point }];
        for (let index = groups.length - 1; index >= 0; index--) {
          if (groups[index].some(item => Math.abs(item.point.x - point.x) < 38 && Math.abs(item.point.y - point.y) < 44)) {
            group.push(...groups.splice(index, 1)[0]);
          }
        }
        groups.push(group);
      }
      restaurantMarkers = groups.map(group => {
        const [{ place, lat, lon }] = group;
        const multiple = group.length > 1;
        const label = multiple ? t(`${group.length} restaurants`, `${group.length} 家餐厅`) : displayName(place);
        const chooser = multiple ? branchChooser(group) : null;
        const marker = L.marker([lat, lon], {
          icon: multiple ? markerIcon('count-pin', group.length) : markerIcon(),
          title: label, keyboard: true
        }).addTo(map).bindPopup(chooser || pinPopup(place), { maxWidth: 255 });
        const control = marker.getElement();
        control.setAttribute('aria-label', label);
        if (!multiple) marker.on('click', () => selectVenue(place));
        const selectFromKeyboard = () => {
          if (chooser && marker.isPopupOpen()) chooser.querySelector('button').focus({ preventScroll: true });
          else if (!chooser) selectVenue(place);
        };
        marker.on('keypress', ({ originalEvent }) => {
          if (originalEvent.key === 'Enter') selectFromKeyboard();
        });
        control.addEventListener('keydown', event => {
          if (event.key !== ' ') return;
          event.preventDefault();
          marker.openPopup();
          selectFromKeyboard();
        });
        chooser?.addEventListener('keydown', event => {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          marker.closePopup();
          control.focus({ preventScroll: true });
        });
        return { marker, group };
      });
      markSelection();
    }

    if (L) {
      map = L.map(frame, { scrollWheelZoom: false, zoomControl: true }).setView(cityCentre, 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map).on('tileerror', () => { tileMessage.hidden = false; });
      map.on('moveend', () => {
        const center = map.getCenter();
        externalMap.href = `https://www.openstreetmap.org/#map=${map.getZoom()}/${center.lat.toFixed(5)}/${center.lng.toFixed(5)}`;
      });
      campusMarkers = anchors.map(anchor => L.marker([anchor.lat, anchor.lon], {
        icon: markerIcon('campus-pin', '校'), interactive: false, keyboard: false, zIndexOffset: -1000
      }));
      map.on('zoomend', renderRestaurantMarkers);
      requestAnimationFrame(() => { if (container.isConnected) map.invalidateSize(); });
    } else {
      frame.innerHTML = `<p class="map-unavailable">${t('Map unavailable. Use Amap or Apple Maps from any listing below.', '地图暂时无法加载，可通过下方每家店的高德或苹果地图链接查看。')}</p>`;
    }

    function update(nextPlaces = places, selected = selectedId) {
      places = nextPlaces;
      selectedId = selected;
      const active = places.find(place => place.id === selected);
      pinned = places.filter(place => evidence[place.id]?.scope === 'venue');
      status.textContent = t(`${pinned.length} of ${places.length} places have sourced pins · Map links on every listing`,
        `${places.length} 家餐厅中有 ${pinned.length} 家的标记有据可查 · 每家都提供地图链接`);
      showSelected(active);
      if (!map) return;
      const showCampus = places.some(window.LunchAreas.isNearby);
      campusReference.hidden = !showCampus || !campusMarkers.length;
      for (const marker of campusMarkers) {
        if (showCampus && !map.hasLayer(marker)) marker.addTo(map);
        else if (!showCampus && map.hasLayer(marker)) map.removeLayer(marker);
      }
      const activePin = pinned.find(place => place.id === active?.id);
      if (activePin) {
        const { lat, lon } = evidence[activePin.id];
        map.setView([lat, lon], 17, { animate: false });
      } else {
        const positions = pinned.map(place => [evidence[place.id].lat, evidence[place.id].lon]);
        if (showCampus) positions.push(...anchors.map(anchor => [anchor.lat, anchor.lon]));
        if (positions.length > 1) map.fitBounds(positions, { padding: [35, 35], maxZoom: 16, animate: false });
        else if (positions.length) map.setView(positions[0], 16, { animate: false });
        else map.setView(showCampus ? campusCentre : cityCentre, showCampus ? 16 : 11, { animate: false });
      }
      renderRestaurantMarkers();
      if (activePin) restaurantMarkers.find(({ group }) => group.some(({ place }) => place.id === activePin.id)).marker.openPopup();
    }

    update();
    return { update, destroy() { map?.remove(); } };
  }

  window.LunchMap = { links, placeQuery, buttons, overview };
})();
