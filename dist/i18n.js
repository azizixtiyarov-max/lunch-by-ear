/* A small, dependency-free English / Chinese preference. Source data stays unchanged. */
(() => {
  'use strict';
  const key = 'lunch-by-ear.language.v1';
  let lang = 'en';
  try { lang = localStorage.getItem(key) === 'zh' ? 'zh' : 'en'; } catch {}
  const afterDot = value => String(value || '').split(' · ').at(-1);
  const t = (en, zh) => lang === 'zh' && zh != null ? zh : en;
  function setLang(value) {
    lang = value === 'zh' ? 'zh' : 'en';
    try { localStorage.setItem(key, lang); } catch {}
    if (typeof document !== 'undefined') document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    return lang;
  }
  function meal(source) {
    if (!source) return source;
    const detail = window.LUNCH_MEAL_DETAILS?.[source.id] || {};
    const result = {...source, ...detail, originalName:source.name, secondaryName:t(source.cn, source.name), dietNote:t(detail.noteEn, detail.noteZh)};
    if (lang === 'zh') {
      result.name = source.cn;
      for (const field of ['description','tip','placeNote','soundTitle','sound']) {
        const translation = detail[field + 'Zh'] || source[field + 'Zh'];
        if (translation) result[field] = translation;
      }
    }
    return result;
  }
  function place(source) {
    if (!source) return source;
    if (lang !== 'zh') return {...source, originalName:source.name, secondaryName:source.cn};
    return {
      ...source,
      note: source.noteZh || source.note,
      sourceDate: source.sourceDateZh || source.sourceDate,
      ...window.LUNCH_PLACE_TRANSLATIONS?.[source.id],
      originalName:source.name, name:source.cn, secondaryName:source.name,
      area:afterDot(source.area), cuisineLabel:afterDot(source.cuisineLabel),
      dishes:(source.dishes || []).map(afterDot)
    };
  }
  window.LunchI18n = {get lang(){return lang;}, t, setLang, meal, place};
  setLang(lang);
})();
