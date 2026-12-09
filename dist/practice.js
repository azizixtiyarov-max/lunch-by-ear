/* Inline player. Every clip has a written order and can be started by the user. */
(() => {
  'use strict';
  const { t } = window.LunchI18n;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  const requests = ['takeaway', 'no-chilli', 'less-spicy'].map(id =>
    window.LUNCH_ORDER_PHRASES.find(phrase => phrase.id === id));

  function requestAllowed(phrase, request) {
    return request.id === 'takeaway' || !/(?:少|不|不要)(?:放|加)辣椒/.test(phrase.order);
  }

  function requestControl(phrase) {
    return `<label class="order-request">
      ${t('Add a request (optional)', '添加要求（选填）')}
      <select data-order-request>
        <option value="">${t('No extra request', '无额外要求')}</option>
        ${requests.filter(request => requestAllowed(phrase, request)).map(request =>
          `<option value="${esc(request.id)}">${esc(t(request.label, request.labelZh))}</option>`
        ).join('')}
      </select>
    </label>`;
  }

  function requestFromLocation(phrase) {
    const request = new URLSearchParams(location.hash.split('?')[1]).get('request');
    return requests.some(option => option.id === request && requestAllowed(phrase, option)) ? request : '';
  }

  function replaceOrderParams(values) {
    const [path, query] = location.hash.split('?');
    const params = new URLSearchParams(query);
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    history.replaceState(null, '', (path || '#home') + (params.size ? '?' + params : ''));
  }

  function compose(phrase, requestId) {
    const request = requests.find(item => item.id === requestId && requestAllowed(phrase, item));
    return request ? {
      order: phrase.order + request.order,
      pinyin: phrase.pinyin + ' ' + request.pinyin,
      english: phrase.english + ' ' + request.english,
      clipIds: [phrase.id, request.id],
    } : { ...phrase, clipIds: [phrase.id] };
  }

  function displayOrder(container, phrase, requestId) {
    const combined = compose(phrase, requestId);
    container.querySelector('[data-order-text]').textContent = combined.order;
    container.querySelector('[data-order-pinyin]').textContent = combined.pinyin;
    const meaning = container.querySelector('[data-order-meaning]');
    if (meaning) meaning.textContent = combined.english;
    for (const button of container.querySelectorAll('[data-use-order]')) {
      button.dataset.id = phrase.id;
      button.dataset.request = requestId;
      if (button.dataset.action === 'copy') button.textContent = t('Copy Chinese', '复制中文');
    }
    return combined;
  }

  function mountRequest(container, meal) {
    const picker = container.querySelector('[data-order-request]');
    picker.value = requestFromLocation(meal);
    displayOrder(container, meal, picker.value);
    picker.addEventListener('change', () => {
      replaceOrderParams({ request: picker.value });
      displayOrder(container, meal, picker.value);
    });
  }

  function playlist(audio, onError) {
    let ids = [];
    let index = 0;
    let version = 0;
    function loadClip() {
      version++;
      audio.src = 'assets/ordering/' + ids[index] + '.m4a';
    }
    function play() {
      const attempt = version;
      audio.play().catch(error => {
        if (audio.isConnected && attempt === version && error.name !== 'AbortError') onError();
      });
    }
    audio.addEventListener('ended', () => {
      if (!audio.isConnected) return;
      if (index + 1 < ids.length) {
        index++;
        loadClip();
        play();
      } else if (index) {
        index = 0;
        loadClip();
      }
    });
    audio.addEventListener('error', () => {
      if (audio.isConnected) onError();
    });
    return {
      play,
      load(clipIds) {
        audio.pause();
        ids = clipIds;
        index = 0;
        loadClip();
      }
    };
  }

  function mount(container, meal, selection) {
    const choices = [
      { ...meal, label: meal.name, labelZh: meal.cn },
      ...window.LUNCH_ORDER_PHRASES
    ];
    const current = choices.find(phrase => phrase.id === selection) || choices[0];

    container.innerHTML = `
      <section class="practice-card" aria-label="${t('Mandarin ordering practice', '普通话点单练习')}">
        <label class="practice-label" for="practice-phrase">${t('Practice an order', '练习点单')}</label>
        <select id="practice-phrase">
          ${choices.map(item => `<option value="${esc(item.id)}"${current.id === item.id ? ' selected' : ''}>
            ${esc(t(item.label, item.labelZh))}
          </option>`).join('')}
        </select>
        ${requestControl(meal)}
        <div class="practice-text" aria-live="polite" aria-atomic="true">
          <p class="practice-chinese" lang="zh-CN" data-order-text></p>
          <p class="practice-pinyin" lang="zh-Latn-pinyin" data-order-pinyin></p>
          ${window.LunchI18n.lang === 'en' ? '<p class="practice-meaning" data-order-meaning></p>' : ''}
        </div>
        <div class="practice-actions">
          <button type="button" id="practice-play" class="primary practice-play" aria-controls="practice-audio">${t('Listen in Mandarin', '听普通话')}</button>
          <button type="button" id="practice-slow" class="smallbutton" aria-controls="practice-audio" aria-pressed="false">${t('Slow · 0.75×', '慢速 · 0.75×')}</button>
          <button type="button" id="practice-show" class="smallbutton" data-action="order" data-use-order>${t('Show to staff', '出示点单卡')}</button>
        </div>
        <div class="practice-links">
          <button type="button" id="practice-copy" class="textlink" data-action="copy" data-use-order>${t('Copy Chinese', '复制中文')}</button>
          <a href="phrasebook.html" download="Lunch-by-Ear-Offline.html">${t('Download offline phrasebook', '下载离线点单手册')}</a>
        </div>
        <p class="fineprint practice-voice">${t('Synthesized male Mandarin voice', '普通话男声合成语音')}</p>
        <p id="practice-status" class="practice-status" role="status" hidden></p>
        <audio id="practice-audio" preload="none" hidden></audio>
      </section>`;

    const selector = container.querySelector('#practice-phrase');
    const audio = container.querySelector('#practice-audio');
    const play = container.querySelector('#practice-play');
    const slow = container.querySelector('#practice-slow');
    const status = container.querySelector('#practice-status');
    const request = container.querySelector('[data-order-request]');
    const player = playlist(audio, () => {
      setStatus(t('Audio is unavailable. You can still read or show the order above.', '语音暂时不可用。您仍可以阅读或出示上面的点单内容。'));
      syncPlay();
    });
    let selected = current;

    function setStatus(message = '') {
      status.textContent = message;
      status.hidden = !message;
    }

    function syncPlay() {
      const paused = audio.paused || audio.ended;
      play.textContent = paused ? t('Listen in Mandarin', '听普通话') : t('Pause', '暂停');
      play.classList.toggle('playing', !paused);
    }

    function setPhrase(phrase, requestId = '') {
      selected = phrase;
      request.parentElement.hidden = phrase.id !== meal.id;
      request.value = request.parentElement.hidden ? '' : requestId;
      const combined = displayOrder(container, phrase, request.value);
      setStatus();
      player.load(combined.clipIds);
      syncPlay();
    }

    selector.addEventListener('change', () => {
      const next = choices.find(item => item.id === selector.value);
      if (next) {
        setPhrase(next);
        replaceOrderParams({ phrase: next.id, request: '' });
      }
    });

    request.addEventListener('change', () => {
      const value = request.value;
      replaceOrderParams({ request: value });
      setPhrase(selected, value);
    });

    play.addEventListener('click', () => {
      if (!audio.paused && !audio.ended) {
        audio.pause();
        return;
      }
      setStatus();
      player.play();
    });

    slow.addEventListener('click', () => {
      const enabled = slow.getAttribute('aria-pressed') !== 'true';
      slow.setAttribute('aria-pressed', String(enabled));
      audio.defaultPlaybackRate = audio.playbackRate = enabled ? 0.75 : 1;
      setStatus(enabled ? t('Slow playback selected.', '已选择慢速播放。') : t('Normal speed selected.', '已选择正常语速。'));
    });

    for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, syncPlay);
    setPhrase(current, requestFromLocation(current));
  }

  window.LunchPractice = { mount, requestControl, mountRequest, compose, playlist };
})();
