/* Local preferences and evidence-based price filtering; no sample purchases. */
(() => {
  const day = () => new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  function recent(record, today=day()) {
    if(typeof record.paidOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(record.paidOn))return false;
    const parsed=new Date(record.paidOn+'T00:00:00Z');
    if(!Number.isFinite(parsed.valueOf())||parsed.toISOString().slice(0,10)!==record.paidOn)return false;
    const age = (Date.parse(today)-parsed.valueOf())/86400000;
    return Number.isFinite(age) && age >= 0 && age <= 90;
  }
  function perPerson(record) { return Number.isInteger(record.priceFen)&&record.priceFen>0&&record.priceFen<=100000&&Number.isInteger(record.diners)&&record.diners>=1&&record.diners<=20 ? record.priceFen/100/record.diners : NaN; }
  function budgetCost(record, budgetMode) {
    if (!Number.isFinite(perPerson(record))) return NaN;
    return budgetMode === 'sharing' ? Math.round(record.priceFen / record.diners) / 100 : record.priceFen / 100;
  }
  function placesFor(meal, records = [], diet = '', area = '') {
    const detail = window.LUNCH_MEAL_DETAILS?.[meal.id];
    const ids = new Set(meal.placeIds);
    if (diet) {
      if (!detail?.verifiedDiet?.includes(diet) || !detail.dietEvidence?.placeId) return [];
      ids.clear();
      ids.add(detail.dietEvidence.placeId);
    } else {
      for (const record of records) {
        if (record.status === 'approved' && record.mealId === meal.id) ids.add(record.placeId);
      }
    }
    return window.LUNCH_PLACES.filter(place => ids.has(place.id) && window.LunchAreas.matches(place, area));
  }

  function priceFor(meal, records, today = day(), diet = '', area = '', { budgetMode, sample } = {}) {
    const allowed = new Set(placesFor(meal, records, diet, area).map(place => place.id));
    const status = sample === '1' ? 'sample' : 'approved';
    const eligible = records.filter(record =>
      record.status === status && record.mealId === meal.id && allowed.has(record.placeId) &&
      Number.isFinite(perPerson(record)) && recent(record, today)
    ).sort((a, b) => b.paidOn.localeCompare(a.paidOn));
    const latestByPlace=new Map();
    for(const record of eligible)if(!latestByPlace.has(record.placeId))latestByPlace.set(record.placeId,record);
    return [...latestByPlace.values()].sort((a,b)=>budgetCost(a,budgetMode)-budgetCost(b,budgetMode) || b.paidOn.localeCompare(a.paidOn))[0] || null;
  }
  function matches(meal, filters, records=[], saved=[]) {
    if (!window.LunchSearch.matches(meal, filters)) return false;
    if(filters.saved && !saved.includes(meal.id)) return false;
    if ((filters.area || filters.diet) && !placesFor(meal, records, filters.diet, filters.area).length) return false;
    if (!filters.budget && filters.sample !== '1') return true;
    const price = priceFor(meal, records, undefined, filters.diet, filters.area, filters);
    if (filters.sample === '1' && !price) return false;
    if (!filters.budget) return true;
    if(filters.budget==='unknown')return !price;
    return Boolean(price && budgetCost(price, filters.budgetMode) < Number(filters.budget));
  }
  const key='lunch-by-ear.saved.v1';
  let memory={meals:[],places:[]};
  try { const s=JSON.parse(localStorage.getItem(key)); if(s)for(const k of ['meals','places'])memory[k]=Array.isArray(s[k])?s[k].filter(x=>typeof x==='string'):[]; } catch {}
  function saved(kind,id){return memory[kind].includes(id);}
  function toggle(kind,id){if(!['meals','places'].includes(kind))return false;memory[kind]=saved(kind,id)?memory[kind].filter(x=>x!==id):[...memory[kind],id];try{localStorage.setItem(key,JSON.stringify(memory));}catch{}return saved(kind,id);}
  window.LunchPrefs={recent,perPerson,budgetCost,priceFor,placesFor,matches,saved,toggle,ids:kind=>[...memory[kind]]};
})();
