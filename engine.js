/* ================================================================
   APP — shared rendering engine, used by every trip.
   Trip data lives in trips/<id>.js (loaded before this file by
   trip.html) and is exposed as window.TRIP_DATA. This file should
   rarely need touching when adding or editing a trip.
================================================================ */

const TD = window.TRIP_DATA;
const TRIP           = TD.trip;
const HOTELS          = TD.hotels;
const HOTEL_MAP        = TD.hotelMap;
const DAYS            = TD.days;
const FOODS           = TD.foods || [];
const COSTS           = TD.costs || { transport:[], tickets:[] };
const TRANSPORT_ICONS = TD.transportIcons || ["🚶","🚆","🚌","🚗","✈"];
const FOOD_CITIES     = TD.foodCities || [];
const zhCache         = TD.zhTranslations || {};

/* ================================================================
   STATE & STORAGE — namespaced per trip so multiple trips never
   share (or overwrite) each other's lock state / edits / food list
================================================================ */
const LS_PREFIX      = TD.id + '_';
const LS_LOCK        = LS_PREFIX + 'locked';
const LS_TRANSIT     = LS_PREFIX + 'transits';
const LS_VISITCOSTS  = LS_PREFIX + 'visitcosts';
const LS_STOPTIMES   = LS_PREFIX + 'stoptimes';
const LS_FOODS       = LS_PREFIX + 'foods';

// One-time migration: the original single-trip app stored everything
// under 'eu26_*' keys. Carry that data over to the namespaced keys the
// first time this specific trip loads under the new scheme.
(function migrateLegacyStorage(){
  if(TD.id !== 'europe-2026') return;
  const legacyMap = {
    eu26_locked:     LS_LOCK,
    eu26_transits:   LS_TRANSIT,
    eu26_visitcosts: LS_VISITCOSTS,
    eu26_stoptimes:  LS_STOPTIMES,
    eu26_foods:      LS_FOODS
  };
  Object.keys(legacyMap).forEach(oldKey => {
    const newKey = legacyMap[oldKey];
    if(localStorage.getItem(newKey) === null && localStorage.getItem(oldKey) !== null){
      localStorage.setItem(newKey, localStorage.getItem(oldKey));
    }
  });
})();

function todayISO(){
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
// Past trips become a read-only archive: no lock/unlock, no editing.
const IS_PAST_TRIP = !!(TRIP.endDate && TRIP.endDate < todayISO());

let state = { tab:'days', dayIdx:0, planIdxMap:{}, foodCityFilter:'all', foodNearActive:false, foodNearLoc:null, foodNearErr:'' };

function getActivePlanIdx(day){
  if(!day.plans) return -1;
  return state.planIdxMap[day.n] !== undefined ? state.planIdxMap[day.n] : 0;
}
function getActivePlan(day){
  if(!day.plans || !day.plans.length) return null;
  return day.plans[getActivePlanIdx(day)];
}

function getLocked() { if(IS_PAST_TRIP) return true; return localStorage.getItem(LS_LOCK) !== 'false'; }
function setLocked(v){ if(IS_PAST_TRIP) return; localStorage.setItem(LS_LOCK, v ? 'true' : 'false'); }

function getTransitEdits() {
  try { return JSON.parse(localStorage.getItem(LS_TRANSIT) || '{}'); } catch(e){ return {}; }
}
function saveTransitEdit(key, data) {
  const all = getTransitEdits();
  all[key] = data;
  localStorage.setItem(LS_TRANSIT, JSON.stringify(all));
}
function getTransitEdit(dayN, idx) {
  return getTransitEdits()[`d${dayN}_i${idx}`] || null;
}

function getVisitCostEdits(){ try{ return JSON.parse(localStorage.getItem(LS_VISITCOSTS)||'{}'); }catch(e){ return {}; } }
function getVisitCostEdit(dayN, idx){
  const k = `d${dayN}_i${idx}`;
  const all = getVisitCostEdits();
  return all.hasOwnProperty(k) ? all[k] : null;
}

const CITY_COORDS = {
  Amsterdam:[52.3676,4.9041], Zaandam:[52.4384,4.8264], Rotterdam:[51.9244,4.4777],
  Delft:[52.0116,4.3571], Scheveningen:[52.1045,4.2757], Utrecht:[52.0907,5.1214],
  Köln:[50.9375,6.9603], Heidelberg:[49.3988,8.6724], Zermatt:[46.0207,7.7491],
  Grindelwald:[46.6240,8.0344], Iseltwald:[46.7094,7.9681], Spiez:[46.6847,7.6910],
  Oberhofen:[46.7314,7.6687], Lauterbrunnen:[46.5930,7.9094], Zürich:[47.3769,8.5417],
  Lucerne:[47.0502,8.3093], "Zürich Flughafen":[47.4647,8.5492]
};

function getFoodList(){
  try{
    const raw = localStorage.getItem(LS_FOODS);
    if(raw){
      const parsed = JSON.parse(raw);
      if(Array.isArray(parsed) && parsed.length) return parsed;
    }
  }catch(e){}
  return FOODS.map(f => Object.assign({}, f));
}
function saveFoodList(list){
  localStorage.setItem(LS_FOODS, JSON.stringify(list));
}
function foodMapsUrl(food){
  const u = (food.mapsUrl || '').trim();
  if(/^https?:\/\//i.test(u)) return u;
  return mapsUrl(`${food.name}, ${food.city}`);
}
function haversineKm(lat1, lon1, lat2, lon2){
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
function foodCoords(food){
  if(food.lat != null && food.lng != null && !isNaN(+food.lat) && !isNaN(+food.lng))
    return [+food.lat, +food.lng];
  const c = CITY_COORDS[food.city];
  return c ? c : null;
}
function foodWithDistance(food, lat, lng){
  const coords = foodCoords(food);
  if(!coords) return Object.assign({}, food, { distKm: null });
  return Object.assign({}, food, { distKm: haversineKm(lat, lng, coords[0], coords[1]) });
}
function getTripFoodCities(){
  const set = new Set(FOOD_CITIES);
  DAYS.forEach(d => (d.cities || []).forEach(c => {
    if(CITY_COORDS[c] || set.has(c)) set.add(c);
  }));
  return [...set].sort();
}
function priceClass(price){
  if(price === '€') return 'is-e1';
  if(price === '€€') return 'is-e2';
  if(price === '€€€') return 'is-e3';
  return '';
}
function getStopTimeEdits(){ try{ return JSON.parse(localStorage.getItem(LS_STOPTIMES)||'{}'); }catch(e){ return {}; } }
function getStopTimeEdit(dayN, idx){
  const k = `d${dayN}_i${idx}`;
  const all = getStopTimeEdits();
  return all.hasOwnProperty(k) ? all[k] : null;
}

function parseDayDate(dateStr){
  const months = {Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
  const m = dateStr.match(/\w+,?\s+(\w+)\s+(\d+)/);
  if(!m) return null;
  const year = TRIP.startDate ? parseInt(TRIP.startDate.slice(0,4), 10) : new Date().getFullYear();
  return new Date(year, months[m[1]], parseInt(m[2]));
}
function isDayToday(day){
  const d = parseDayDate(day.date);
  if(!d) return false;
  const now = new Date();
  return d.getFullYear()===now.getFullYear() && d.getMonth()===now.getMonth() && d.getDate()===now.getDate();
}
function timeToMins(t){
  if(!t) return null;
  const m = String(t).match(/^(\d{1,2}):(\d{2})/);
  if(!m) return null;
  return parseInt(m[1])*60+parseInt(m[2]);
}
function getSchedStatus(arrive, depart){
  const now = new Date();
  const nowMins = now.getHours()*60+now.getMinutes();
  const arrMins = timeToMins(arrive);
  const depMins = timeToMins(depart);
  if(arrMins===null && depMins===null) return null;
  if(depMins!==null && nowMins>depMins+30) return 'done';
  if(depMins!==null && nowMins>depMins) return 'overdue';
  if(arrMins!==null && nowMins>=arrMins) return 'here';
  if(arrMins!==null && nowMins>=arrMins-20) return 'soon';
  return 'upcoming';
}

/* ================================================================
   HELPERS
================================================================ */
function h(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function hotelForDay(n){ const id=HOTEL_MAP[n]; return id?HOTELS.find(x=>x.id===id):null; }
function swissPassDay(n){
  const rp = TD.railPass;
  return !!rp && n >= rp.fromDay && n <= rp.toDay;
}

// Cost parsing helpers
function isPassCovered(s){ return !!s && /swiss pass|pass ✓|🇨🇭 swiss/i.test(String(s)); }
function isFreeStr(s){ if(!s) return false; const t=String(s).trim(); return /^free/i.test(t)||t==='0'; }
function dayCurrency(n){
  const cs = TD.currencySwitch;
  if(cs && n >= cs.atDay) return cs.after;
  return TRIP.currency || '€';
}
function parseCostNum(s){
  if(!s) return null;
  const t = String(s).trim();
  if(/^free$/i.test(t)||t==='0') return 0;
  if(isPassCovered(t)) return null;
  // Prefer the first currency-tagged amount (e.g. "CHF 25", "€10", "~¥2,700",
  // "MYR 2,091") so other digits in the text are ignored:
  // "2h CHF 25" → 25, "~¥2,700 (JR Kansai Area Pass 1-day)" → 2700.
  const NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
  const currM = t.match(new RegExp('(?:CHF|€|¥|￥|MYR|RM|\\$|£)\\s*~?\\s*' + NUM, 'i'));
  if(currM) return parseFloat(currM[1].replace(/,/g,''));
  // Fallback: first standalone number in the text, never gluing separate
  // numbers together (ranges like "60–90" → 60).
  const m = t.match(new RegExp(NUM));
  return m ? parseFloat(m[1].replace(/,/g,'')) : null;
}
// Derive a visit cost string from existing chips data if not explicitly set
function getVisitCostFromChips(chips){
  if(!chips||!chips.length) return '';
  const tc = chips.find(c=>c.k==='ticket');
  if(tc) return tc.t;
  const fc = chips.find(c=>c.k==='free'||c.k==='pass');
  if(fc) return fc.t;
  return '';
}

function mapsUrl(query){
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(String(query||'').trim());
}
function renderActionRow(query, copyText){
  const q = String(query||'').trim();
  if(!q) return '';
  const copy = copyText || q;
  return `<div class="action-row">
    <a class="action-btn" href="${h(mapsUrl(q))}" target="_blank" rel="noopener noreferrer">Maps</a>
    <button type="button" class="action-btn" data-copy="${h(copy)}">Copy address</button>
  </div>`;
}
function getTodayDayIdx(){
  const idx = DAYS.findIndex(d => isDayToday(d));
  return idx >= 0 ? idx : -1;
}
function isInTripWindow(){
  const first = parseDayDate(DAYS[0].date);
  const last  = parseDayDate(DAYS[DAYS.length - 1].date);
  if(!first || !last) return false;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  first.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);
  return now >= first && now <= last;
}
function getDayItems(day){
  const plan = getActivePlan(day);
  return plan ? plan.items : (day.items || []);
}
function getFirstTrain(day){
  return getDayItems(day).find(i => i.kind === 'train') || null;
}
function updateHash(){
  const tag = state.tab === 'days'
    ? 'day-' + DAYS[state.dayIdx].n
    : state.tab;
  history.replaceState(null, '', '#' + tag);
}
function setDayIdx(idx){
  if(idx < 0 || idx >= DAYS.length) return;
  state.dayIdx = idx;
  state.tab = 'days';
  renderAll();
}
function setTab(tab){
  state.tab = tab;
  renderAll();
}
function scrollRailToActive(){
  requestAnimationFrame(() => {
    const el = document.querySelector('.rail-item.is-active');
    const wrap = document.getElementById('rail-scroll');
    if(el && wrap){
      const left = el.offsetLeft - (wrap.clientWidth - el.offsetWidth) / 2;
      wrap.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  });
}

/* ================================================================
   RENDER: Daily cost estimate card
================================================================ */
function renderDailyCostCard(day){
  const sym = dayCurrency(day.n);
  const visitEdits = getVisitCostEdits();
  const transport = [];
  const visits = [];

  day.items.forEach((item, idx) => {
    if(item.kind === 'transit'){
      const edit = getTransitEdit(day.n, idx);
      const cost = (edit && edit.cost !== undefined) ? edit.cost : (item.cost || '');
      if(cost){
        const pass = isPassCovered(cost);
        transport.push({ name: item.mode || 'Transfer', cost, num: pass ? 0 : parseCostNum(cost), pass });
      }
    } else if(item.kind === 'train'){
      if(item.cost){
        const pass = isPassCovered(item.cost);
        const from = (item.from||'').split(' ')[0];
        const to   = (item.to||'').split(' ')[0];
        transport.push({ name:`${from} → ${to}`, cost:item.cost, num: pass ? 0 : parseCostNum(item.cost), pass });
      }
    } else if(item.kind === 'spot'){
      const key = `d${day.n}_i${idx}`;
      const hasEdit = visitEdits.hasOwnProperty(key);
      const vc = hasEdit ? visitEdits[key] : (item.visitCostStr || getVisitCostFromChips(item.chips));
      if(vc !== ''){
        visits.push({ name: item.name, cost: vc, num: parseCostNum(vc), free: isFreeStr(vc) });
      }
    }
  });

  // Subtotals — only sum numeric, non-pass, non-free entries
  const tNums = transport.filter(t=>!t.pass && t.num !== null && t.num > 0).map(t=>t.num);
  const vNums = visits.filter(v=>!v.free && v.num !== null && v.num > 0).map(v=>v.num);
  const tSum  = tNums.length ? tNums.reduce((a,b)=>a+b,0) : null;
  const vSum  = vNums.length ? vNums.reduce((a,b)=>a+b,0) : null;
  const total = (tSum !== null || vSum !== null) ? (tSum||0)+(vSum||0) : null;

  function tRow(t){
    const amt = t.pass
      ? `<span class="er-pass">Pass ✓</span>`
      : `<span class="er-amt">${h(t.cost)}</span>`;
    return `<div class="est-row"><span class="er-name">${h(t.name)}</span>${amt}</div>`;
  }
  function vRow(v){
    const amt = v.free
      ? `<span class="er-free">Free</span>`
      : `<span class="er-amt">${h(v.cost)}</span>`;
    return `<div class="est-row"><span class="er-name">${h(v.name)}</span>${amt}</div>`;
  }

  const tRows = transport.length
    ? transport.map(tRow).join('')
    : `<div class="est-row"><span class="er-name" style="opacity:.4;font-size:11px">—</span></div>`;

  const vRows = visits.length
    ? visits.map(vRow).join('')
    : `<div class="est-row"><span class="er-name" style="opacity:.4;font-size:11px">Unlock to add visit costs</span></div>`;

  const tSubHtml = tSum !== null
    ? `<div class="est-sub"><span class="es-lbl">Transport subtotal</span><span class="es-amt">~${sym} ${tSum.toFixed(0)}</span></div>` : '';
  const vSubHtml = vSum !== null
    ? `<div class="est-sub"><span class="es-lbl">Visits subtotal</span><span class="es-amt">~${sym} ${vSum.toFixed(0)}</span></div>` : '';

  const totalHtml = total !== null
    ? `<div class="est-total"><span class="et-lbl">Day Estimate</span><span class="et-amt">~${sym} ${total.toFixed(0)}</span></div>`
    : `<div class="est-total"><span class="et-lbl">Day Estimate</span><span class="et-amt" style="font-family:var(--mono);font-size:14px">—</span></div>`;

  return `<div class="est-card" id="est-card">
    <div class="est-head">Day Cost Estimate</div>
    <div class="est-section">
      <div class="est-slbl">Transport</div>
      ${tRows}
    </div>
    ${tSubHtml}
    <div class="est-section" style="padding-top:10px">
      <div class="est-slbl">Visits &amp; Tickets</div>
      ${vRows}
    </div>
    ${vSubHtml}
    ${totalHtml}
  </div>`;
}

/* ================================================================
   RENDER: Photo placeholder
================================================================ */
function renderPhoto(item){
  if(item.emoji){
    return `<div class="stop-photo has-emoji" aria-hidden="true">${h(item.emoji)}</div>`;
  }
  if(item.photoUrl){
    return `<div class="stop-photo"><img src="${h(item.photoUrl)}" alt="${h(item.name||'')}" loading="lazy" data-zoom="${h(item.photoUrl)}" data-zoom-alt="${h(item.name||'')}" /></div>`;
  }
  return `<div class="stop-photo">
    <span class="stop-photo-glyph">${h(item.glyph||'')}</span>
    <span class="stop-photo-label">${h(item.photo||'photo')}</span>
  </div>`;
}

/* ================================================================
   RENDER: Chips
================================================================ */
function renderChips(chips){
  if(!chips||!chips.length) return '';
  return `<div class="stop-meta">${chips.map(c=>`<span class="chip is-${h(c.k||'')}">${h(c.t)}</span>`).join('')}</div>`;
}

/* ================================================================
   RENDER: Transit segment (editable or locked)
================================================================ */
function renderTransit(item, dayN, idx, locked){
  const edit = getTransitEdit(dayN, idx);
  const icon = edit?.icon || item.icon || '🚶';
  const dur  = edit?.dur  !== undefined ? edit.dur  : (item.dur  || '');
  const cost = edit?.cost !== undefined ? edit.cost : (item.cost || '');
  const mode = edit?.mode !== undefined ? edit.mode : (item.mode || '');

  const key = `d${dayN}_i${idx}`;
  const dots = `<div class="transit-marker"><div class="transit-dots"><div class="transit-dot"></div><div class="transit-dot"></div><div class="transit-dot"></div></div></div>`;

  if(locked){
    const parts = [];
    if(icon) parts.push(`<span class="t-icon">${h(icon)}</span>`);
    if(dur)  parts.push(`<span class="t-dur">${h(dur)}</span>`);
    if(mode) parts.push(`<span class="t-sep">·</span><span>${h(mode)}</span>`);
    if(cost) parts.push(`<span class="t-sep">·</span><span class="t-cost">${h(cost)}</span>`);
    return `<div class="transit">${dots}<div class="transit-body">${parts.join('')}</div></div>`;
  }

  // Editable
  const iconOpts = TRANSPORT_ICONS.map(ic=>`<span class="ip-opt" data-key="${h(key)}" data-field="icon" data-val="${h(ic)}">${ic}</span>`).join('');
  return `<div class="transit">
    ${dots}
    <div class="transit-edit-wrap">
      <div class="icon-picker-wrap">
        <button class="te-icon-btn" id="ipbtn-${h(key)}" title="Change transport type">${h(icon)}</button>
        <div class="icon-picker-dropdown" id="ipdrop-${h(key)}">${iconOpts}</div>
      </div>
      <div class="te-field">
        <span class="te-label">duration</span>
        <input class="te-input" placeholder="e.g. 10 min" value="${h(dur)}" data-key="${h(key)}" data-field="dur" />
      </div>
      <span class="te-sep">·</span>
      <div class="te-field">
        <span class="te-label">mode / via</span>
        <input class="te-input" style="min-width:90px" placeholder="Walk / Bus…" value="${h(mode)}" data-key="${h(key)}" data-field="mode" />
      </div>
      <span class="te-sep">·</span>
      <div class="te-field">
        <span class="te-label">cost</span>
        <input class="te-input" style="min-width:70px" placeholder="€0 / free" value="${h(cost)}" data-key="${h(key)}" data-field="cost" />
      </div>
    </div>
  </div>`;
}

/* ================================================================
   RENDER: Train segment (intercity booked)
================================================================ */
function renderTrain(item){
  const costColor = item.cost && item.cost.toLowerCase().includes('pass')
    ? `color:rgba(79,107,58,.9);` : ``;
  return `<div class="train-seg">
    <div class="train-tag">Inter-city · ${h(item.op||'')}</div>
    <div class="train-route">${h(item.from)} <span class="arr">→</span> ${h(item.to)}</div>
    <div class="train-time">
      <b>${h(item.depart)} → ${h(item.arrive)}</b>
      <div>${h(item.date)} · <span style="${costColor}">${h(item.cost||'')}</span></div>
    </div>
    ${item.note?`<div style="grid-column:1/-1;font-size:11px;opacity:.7;padding-top:8px;border-top:1px solid rgba(255,255,255,.15);">${h(item.note)}</div>`:''}
  </div>`;
}

/* ================================================================
   RENDER: Pass activation
================================================================ */
function renderPass(item){
  const rp = TD.railPass;
  return `<div class="pass-seg">
    <div>
      <div class="pass-tag">${h((rp && rp.label) || 'Rail Pass')}</div>
    </div>
    <div style="flex:1">
      <div class="pass-name">${h(item.name)}</div>
      <div class="pass-note">${h(item.note)}</div>
    </div>
    <div class="pass-chips">${(item.chips||[]).map(c=>`<span class="pass-chip">${h(c.t)}</span>`).join('')}</div>
  </div>`;
}

/* ================================================================
   RENDER: Stop card (hotel / city / spot / flight)
================================================================ */
function renderStop(item, kindClass, marker, dayN, idx, locked, mapQuery){
  const chips = renderChips(item.chips);

  // Simplified Chinese translations (spots and city markers)
  const isCN = t => t && /[一-鿿]/.test(t);
  const showZH = item.kind === 'spot' || item.kind === 'city';
  const nameCN = showZH ? (isCN(zhCache[item.name]) ? zhCache[item.name] : '') : '';
  const noteCN = showZH && item.note ? (isCN(zhCache[item.note]) ? zhCache[item.note] : '') : '';

  // Visit cost field — only for spot items
  let visitCostHtml = '';
  if(item.kind === 'spot'){
    const key = `d${dayN}_i${idx}`;
    const edit = getVisitCostEdit(dayN, idx);
    const vc = edit !== null ? edit : (item.visitCostStr || getVisitCostFromChips(item.chips));
    if(!locked){
      visitCostHtml = `<div class="vc-row">
        <span class="vc-lbl">Visit cost</span>
        <input class="vc-input" placeholder="Free / €0" value="${h(vc)}" data-vckey="${h(key)}" />
      </div>`;
    } else {
      visitCostHtml = `<div class="vc-row">
        <span class="vc-lbl">Visit cost</span>
        ${vc ? `<span class="${isFreeStr(vc)?'vc-free':'vc-val'}">${h(vc)}</span>` : `<span class="vc-val" style="opacity:.3">—</span>`}
      </div>`;
    }
  }

  // Schedule time row
  const stKey = `d${dayN}_i${idx}`;
  const stEdit = getStopTimeEdit(dayN, idx);
  const stArrive = (stEdit && stEdit.arrive !== undefined ? stEdit.arrive : '') || item.arrive || '';
  const stDepart = (stEdit && stEdit.depart !== undefined ? stEdit.depart : '') || item.depart || '';
  let schedTimeHtml = '';
  if(!locked){
    schedTimeHtml = `<div class="st-row">
      <span class="st-lbl">Arrive</span>
      <input class="st-input" type="time" placeholder="09:00" value="${h(stArrive)}" data-stkey="${h(stKey)}" data-stfield="arrive" />
      <span class="st-sep">→</span>
      <span class="st-lbl">Leave</span>
      <input class="st-input" type="time" placeholder="10:30" value="${h(stDepart)}" data-stkey="${h(stKey)}" data-stfield="depart" />
    </div>`;
  } else if(stArrive || stDepart){
    const dayObj = DAYS.find(d=>d.n===dayN);
    const todayActive = dayObj ? isDayToday(dayObj) : false;
    let badgeHtml = '';
    if(todayActive){
      const status = getSchedStatus(stArrive, stDepart);
      const labels = {upcoming:'On Track',soon:'Arriving',here:'● Here Now',overdue:'⚠ Running Late',done:'✓ Done'};
      if(status) badgeHtml = `<span class="st-badge is-${status}">${labels[status]}</span>`;
    }
    const timeRange = [stArrive, stDepart].filter(Boolean).join(' → ');
    schedTimeHtml = `<div class="st-row"><span class="st-lbl">⏱</span><span class="st-time">${h(timeRange)}</span>${badgeHtml}</div>`;
  }

  return `<div class="stop ${h(kindClass)}">
    <div class="stop-marker">${h(marker)}</div>
    <div class="stop-card">
      ${renderPhoto(item)}
      <div class="stop-body">
        ${item.kicker?`<div class="stop-kicker">${h(item.kicker)}</div>`:''}
        <h3 class="stop-name">${h(item.name)}${nameCN?`<span class="zh-name">${h(nameCN)}</span>`:''}</h3>
        ${item.note?`<p class="stop-note">${h(item.note)}${noteCN?`<span class="zh-note">${h(noteCN)}</span>`:''}</p>`:''}
        ${item.time?`<div class="stop-meta"><span class="chip is-time">${h(item.time)}</span></div>`:''}
        ${schedTimeHtml}
        ${chips}
        ${visitCostHtml}
        ${mapQuery ? renderActionRow(mapQuery) : ''}
      </div>
    </div>
  </div>`;
}

/* ================================================================
   RENDER: Timeline
================================================================ */
function renderTimeline(day, locked){
  let html = '<div class="timeline">';
  const city = (day.cities && day.cities[0]) || '';

  getDayItems(day).forEach((item, idx) => {
    const mapQ = (item.kind === 'spot' || item.kind === 'city')
      ? `${item.name}, ${city}`
      : (item.kind === 'hotel' ? `${item.name}, ${city}` : '');
    if(item.kind === 'transit'){
      html += renderTransit(item, day.n, idx, locked);
    } else if(item.kind === 'train'){
      html += renderTrain(item);
    } else if(item.kind === 'pass'){
      html += renderPass(item);
    } else if(item.kind === 'hotel'){
      const htl = hotelForDay(day.n);
      const hotelMap = htl ? `${htl.name}, ${htl.addr}` : mapQ;
      html += renderStop(item, 'stop is-hotel', '⌂', day.n, idx, locked, hotelMap);
    } else if(item.kind === 'flight'){
      html += renderStop(item, 'stop is-flight', '✈', day.n, idx, locked, item.name);
    } else if(item.kind === 'city'){
      html += renderStop(item, 'stop is-city', '●', day.n, idx, locked, mapQ);
    } else {
      html += renderStop(item, 'stop', '○', day.n, idx, locked, mapQ);
    }
  });

  html += '</div>';
  return html;
}

/* ================================================================
   RENDER: Sidebar
================================================================ */
function renderSidebar(day){
  const hotel = hotelForDay(day.n);
  let html = '<div class="side">';

  if(hotel){
    html += `<div class="side-card hotel-card">
      <div class="side-title">Tonight's Stay</div>
      <p class="h-name">${h(hotel.name)}</p>
      <p class="h-addr">${h(hotel.addr)}</p>
      <div class="h-dates">
        <span>${h(hotel.inDate)}</span>
        <span>→</span>
        <b>${h(hotel.outDate)}</b>
      </div>
      <div class="tag-row">
        <span class="chip">${h(hotel.city)}</span>
        <span class="chip">${hotel.nights} night${hotel.nights>1?'s':''}</span>
      </div>
      ${renderActionRow(`${hotel.name}, ${hotel.addr}`, hotel.addr)}
    </div>`;
  } else {
    html += `<div class="side-card"><div class="side-title">Accommodation</div><p style="font-size:13px;color:var(--muted)">Check-out day — no stay tonight.</p></div>`;
  }

  if(swissPassDay(day.n)){
    const rp = TD.railPass;
    const passDay = day.n - (rp.fromDay - 1);
    const totalDays = rp.totalDays || (rp.toDay - rp.fromDay + 1);
    const perks = rp.perks || ['Trains ✓', 'Boats ✓'];
    html += `<div class="side-card">
      <div class="side-title" style="color:var(--leaf)">${h(rp.flag||'🎫')} ${h(rp.label||'Rail Pass')} Active</div>
      <p style="font-size:13px;color:var(--ink-2);line-height:1.5">Day <b>${passDay}</b> of ${totalDays}${rp.dateRange ? ` &nbsp;·&nbsp; ${h(rp.dateRange)}` : ''}</p>
      <div class="tag-row" style="margin-top:10px">
        ${perks.map(p=>`<span class="chip is-pass">${h(p)}</span>`).join('')}
      </div>
    </div>`;
  }

  html += renderDailyCostCard(day);

  html += '</div>';
  return html;
}

/* ================================================================
   RENDER: Day view
================================================================ */
function renderDaySummaryBar(day){
  const hotel = hotelForDay(day.n);
  const train = getFirstTrain(day);
  const todayTag = isDayToday(day) ? ' · Today' : '';
  return `<div class="day-summary-bar">
    <div class="ds-hotel">
      <div class="ds-title">Tonight${todayTag}</div>
      <p class="ds-main">${hotel ? h(hotel.name) : 'Check-out — travel day'}</p>
      ${hotel ? `<p class="ds-sub">${h(hotel.city)} · ${h(hotel.inDate)} → ${h(hotel.outDate)}</p>` : ''}
    </div>
    <div>
      <div class="ds-title">Cities</div>
      <p class="ds-main">${h(day.cities.join(' · '))}</p>
    </div>
    <div>
      <div class="ds-title">Train</div>
      <p class="ds-main">${train ? h(`${(train.from||'').split(' ')[0]} → ${(train.to||'').split(' ')[0]}`) : '—'}</p>
      ${train ? `<p class="ds-sub">${h(train.depart || '')}${train.arrive ? ' → ' + h(train.arrive) : ''}</p>` : ''}
    </div>
  </div>`;
}

function renderDayView(day, locked){
  const plan = getActivePlan(day);
  const title = plan ? plan.title : day.title;
  const blurb = plan ? plan.blurb : day.blurb;
  const dayForRender = plan ? Object.assign({}, day, { items: plan.items }) : day;

  const dateParts = day.date.split(', ');
  const eyebrow = dateParts[0] ? `Day ${day.n} · ${dateParts[0]}` : `Day ${day.n}`;
  const dateStr  = dateParts[1] || day.date;
  const planLabels = ['Option A', 'Option B', 'Option C'];

  const planSelector = day.plans ? `
    <div class="plan-selector" role="tablist" aria-label="Day itinerary options">
      ${day.plans.map((p,i)=>`<button type="button" role="tab" aria-selected="${i===getActivePlanIdx(day)?'true':'false'}" class="plan-tab${i===getActivePlanIdx(day)?' is-active':''}" data-plan="${i}">
        <span class="plan-tab-label">${h(p.label || planLabels[i] || 'Plan ' + (i + 1))}</span>
        <span class="plan-tab-title">${h(p.title)}</span>
      </button>`).join('')}
    </div>` : '';

  return `
    ${day.tentative ? `<div class="tentative"><div><b>TBD</b><br>This day is still being planned. Ideas and suggestions welcome!</div></div>` : ''}
    ${!locked ? `<div class="edit-notice">✏ Edit mode — fill in transport details below, then press Lock when done.</div>` : ''}
    ${planSelector}
    <div class="day-head">
      <div class="day-eyebrow">${h(eyebrow)}</div>
      <div class="day-progress">Day ${day.n} of ${DAYS.length} · ${h(day.cities.join(' · '))}${isDayToday(day) ? ' · Today' : ''}</div>
      <h2 class="day-title">${h(dateStr)} — <em>${h(title)}</em></h2>
      <p class="day-blurb">${h(blurb)}</p>
    </div>
    ${renderDaySummaryBar(day)}
    <div class="day-grid">
      <div>${renderTimeline(dayForRender, locked)}</div>
      ${renderSidebar(dayForRender)}
    </div>`;
}

/* ================================================================
   RENDER: Day Rail
================================================================ */
function renderRailWrap(current){
  const todayIdx = getTodayDayIdx();
  const showToday = isInTripWindow() && todayIdx >= 0;
  const progress = `Day ${DAYS[current].n} of ${DAYS.length}`;
  const rail = DAYS.map((d,i)=>{
    const parts = d.short.split(' ');
    const num   = parts[1]||'';
    const mo    = parts[0]||'';
    const cls   = [
      'rail-item',
      i===current?'is-active':'',
      i===todayIdx?'is-today':'',
      d.isMove?'has-move':''
    ].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-idx="${i}"${i===current?' aria-current="page"':''}>
      <span class="rail-num">D${d.n}</span>
      <span class="rail-date">${h(num)}</span>
      <span class="rail-mo">${h(mo)}</span>
      <span class="rail-city">${h(d.cities[0]||'')}</span>
    </button>`;
  }).join('');
  return `<div class="rail-wrap">
    <div class="day-nav">
      <button type="button" class="today-btn${showToday?'':' is-hidden'}" id="today-btn">Jump to today</button>
      <span class="day-progress-inline">${h(progress)} · ${h(DAYS[current].cities[0]||'')}</span>
    </div>
    <div class="rail-scroll" id="rail-scroll" role="tablist" aria-label="Trip days">${rail}</div>
  </div>`;
}

/* ================================================================
   RENDER: Overview tab
================================================================ */
function renderOverview(){
  return `<div class="ov-grid">${DAYS.map((d,i)=>{
    const ovItems = d.items || (d.plans && d.plans[0] && d.plans[0].items) || [];
    const spots = ovItems.filter(it => it.kind === 'spot').slice(0, 4).map(it => it.name);
    const todayCls = isDayToday(d) ? ' is-today' : '';
    const tbd = d.tentative ? '<span class="ov-pill" style="border-color:var(--brand-ochre);color:var(--brand-ochre)">TBD</span>' : '';
    return `<div class="ov-card${todayCls}" data-ov="${i}" role="button" tabindex="0">
      <div class="ov-num">${d.n}</div>
      <div>
        <div class="ov-date">${h(d.date)}</div>
        <h3 class="ov-h">${h(d.title)}</h3>
        <div class="ov-cities">${d.cities.map(c=>`<span class="ov-pill">${h(c)}</span>`).join('')}${tbd}</div>
        <div class="ov-spots">${spots.map(s=>`<span class="ov-spot">${h(s)}</span>`).join('')}</div>
      </div>
    </div>`;
  }).join('')}</div>`;
}

/* ================================================================
   RENDER: Hotels tab
================================================================ */
function renderHotels(){
  return `<div class="hotels-grid">${HOTELS.map(h_=>`
    <div class="hotel-full side-card">
      <div class="side-title">${h(h_.city)}</div>
      <p class="h-name">${h(h_.name)}</p>
      <p class="h-addr">${h(h_.addr)}</p>
      <div class="h-dates">
        <span>${h(h_.inDate)}</span>
        <span>→</span>
        <b>${h(h_.outDate)}</b>
      </div>
      <div class="tag-row">
        <span class="chip">${h_.nights} night${h_.nights>1?'s':''}</span>
      </div>
      ${renderActionRow(`${h_.name}, ${h_.addr}`, h_.addr)}
    </div>`).join('')}</div>`;
}

/* ================================================================
   RENDER: Food tab
================================================================ */
function filterFoodList(list){
  let out = list.slice();
  if(state.foodCityFilter === 'today'){
    const cities = getTodayDayIdx() >= 0 ? DAYS[getTodayDayIdx()].cities : [];
    out = out.filter(f => {
      const fc = (f.city || '').toLowerCase();
      return cities.some(c => {
        const cc = c.toLowerCase();
        return fc === cc || fc.includes(cc) || cc.includes(fc);
      });
    });
  } else if(state.foodCityFilter !== 'all'){
    out = out.filter(f => f.city === state.foodCityFilter);
  }
  if(state.foodNearActive && state.foodNearLoc){
    const { lat, lng } = state.foodNearLoc;
    out = out.map(f => foodWithDistance(f, lat, lng))
      .filter(f => f.distKm != null && f.distKm <= 30)
      .sort((a, b) => a.distKm - b.distKm);
  }
  return out;
}

function renderFoodCard(food, highlightNear){
  const price = food.price ? `<span class="food-price ${priceClass(food.price)}">${h(food.price)}</span>` : '';
  const cuisine = food.cuisine ? `<span class="chip">${h(food.cuisine)}</span>` : '';
  const city = `<span class="chip">${h(food.city)}</span>`;
  const dist = food.distKm != null
    ? `<div class="food-dist">~${food.distKm < 1 ? (food.distKm * 1000).toFixed(0) + ' m' : food.distKm.toFixed(1) + ' km'} away</div>` : '';
  const delBtn = IS_PAST_TRIP ? '' : `<button type="button" class="food-del" data-food-del="${h(food.id)}" aria-label="Remove">×</button>`;
  return `<article class="food-card${highlightNear ? ' is-near' : ''}" data-food-id="${h(food.id)}">
    <div class="food-card-head">
      <h3 class="food-name">${h(food.name)}</h3>
      ${delBtn}
    </div>
    <div class="food-meta">${city}${cuisine}${price}</div>
    ${dist}
    ${food.note ? `<p class="food-note">${h(food.note)}</p>` : ''}
    <div class="action-row">
      <a class="action-btn" href="${h(foodMapsUrl(food))}" target="_blank" rel="noopener noreferrer">Google Maps</a>
      <button type="button" class="action-btn" data-copy="${h(`${food.name}, ${food.city}`)}">Copy name</button>
    </div>
  </article>`;
}

function renderFood(){
  const all = getFoodList();
  const filtered = filterFoodList(all);
  const cities = getTripFoodCities();
  const todayIdx = getTodayDayIdx();
  const todayLabel = todayIdx >= 0
    ? `Today: ${h(DAYS[todayIdx].cities.join(' · '))}`
    : '';

  const filterBtns = [
    `<button type="button" class="food-filter${state.foodCityFilter==='all'?' is-active':''}" data-food-filter="all">All</button>`,
    todayIdx >= 0
      ? `<button type="button" class="food-filter${state.foodCityFilter==='today'?' is-active':''}" data-food-filter="today">${todayLabel || 'Today'}</button>`
      : '',
    ...cities.map(c =>
      `<button type="button" class="food-filter${state.foodCityFilter===c?' is-active':''}" data-food-filter="${h(c)}">${h(c)}</button>`
    )
  ].join('');

  const nearStatus = state.foodNearErr
    ? `<div class="food-near-status is-err">${h(state.foodNearErr)}</div>`
    : (state.foodNearActive && state.foodNearLoc
      ? `<div class="food-near-status">Showing places within ~30 km of you (${filtered.length} match${filtered.length===1?'':'es'})</div>`
      : '');

  const listHtml = filtered.length
    ? `<div class="food-grid">${filtered.map(f => renderFoodCard(f, state.foodNearActive)).join('')}</div>`
    : `<p style="font-size:14px;color:var(--muted);margin:0 0 24px;">No places match this filter. Try another city or add a spot below.</p>`;

  const cityOpts = cities.map(c => `<option value="${h(c)}">${h(c)}</option>`).join('');

  const addFormHtml = IS_PAST_TRIP ? '' : `<div class="food-form-wrap">
      <h3 class="food-form-title">Add a place</h3>
      <form class="food-form" id="food-add-form">
        <div class="ff-full">
          <label for="food-name">Name</label>
          <input id="food-name" name="name" required placeholder="e.g. Café de Reiger" />
        </div>
        <div>
          <label for="food-city">City</label>
          <select id="food-city" name="city" required>${cityOpts}</select>
        </div>
        <div>
          <label for="food-price">Price range</label>
          <select id="food-price" name="price">
            <option value="">—</option>
            <option value="€">€ budget</option>
            <option value="€€">€€ mid</option>
            <option value="€€€">€€€ splurge</option>
          </select>
        </div>
        <div>
          <label for="food-cuisine">Type / cuisine</label>
          <input id="food-cuisine" name="cuisine" placeholder="e.g. Dutch, fondue" />
        </div>
        <div>
          <label for="food-maps">Google Maps link (optional)</label>
          <input id="food-maps" name="mapsUrl" placeholder="Paste share link, or leave blank" />
        </div>
        <div class="ff-full">
          <label for="food-note">Note</label>
          <textarea id="food-note" name="note" placeholder="Reservation tip, dish to order…"></textarea>
        </div>
        <div class="food-form-actions">
          <button type="submit" class="food-add-btn">Add to list</button>
        </div>
      </form>
    </div>`;

  return `<div class="food-wrap">
    <p class="food-intro">Save restaurants and dishes you want to try. Each entry opens in Google Maps. Use <b>Near me</b> while travelling to see your list sorted by distance (allow location when prompted). Your list is saved in this browser.</p>
    <div class="food-toolbar">
      <button type="button" class="action-btn${state.foodNearActive?' is-active':''}" id="food-near-btn">Near me</button>
      ${state.foodNearActive ? '<button type="button" class="action-btn" id="food-near-off">Clear near me</button>' : ''}
      ${nearStatus}
    </div>
    <div class="food-filters" role="group" aria-label="Filter by city">${filterBtns}</div>
    ${state.foodNearActive ? '<h3 class="food-section-title">Near you now</h3>' : '<h3 class="food-section-title">Your food list</h3>'}
    ${listHtml}
    ${addFormHtml}
  </div>`;
}

/* ================================================================
   RENDER: Costs tab
================================================================ */
function renderCosts(){
  function block(title, rows){
    return `<div class="cost-block">
      <h3>${title}</h3>
      ${rows.map(r=>`<div class="cost-row">
        <div><span class="nm">${h(r.name)}</span><span class="sub">${h(r.sub)}</span></div>
        <span class="amt">${h(r.amt)}</span>
      </div>`).join('')}
    </div>`;
  }
  return `<div class="costs-wrap costs-wrap--single">
    <p class="costs-intro">Transport and entry tickets only. Hotel accommodation is listed under the Hotels tab (without prices here).</p>
    ${block('Transport', COSTS.transport)}
    ${block('Entry Tickets (est.)', COSTS.tickets)}
  </div>`;
}

/* ================================================================
   RENDER: Masthead
================================================================ */
function renderMast(locked){
  const lockLabel = locked
    ? `<span>🔒</span> Locked`
    : `<span>🔓</span> Unlocked — click to lock`;
  const lockCls = locked ? 'lock-btn is-locked' : 'lock-btn';
  const lockHtml = IS_PAST_TRIP
    ? `<span class="archived-badge">📦 Archived</span>`
    : `<button class="${lockCls}" id="lock-btn">${lockLabel}</button>`;

  const cityCount = new Set(DAYS.flatMap(d => d.cities || [])).size;
  const countBits = [];
  if(HOTELS.length) countBits.push(`${HOTELS.length} hotel${HOTELS.length>1?'s':''}`);
  if(cityCount) countBits.push(`${cityCount} cit${cityCount>1?'ies':'y'}`);

  return `
    <a class="back-link" href="index.html">← All trips</a>
    <div class="mast-row">
      <div>
        <div class="mast-meta">${h(TRIP.dates)}</div>
        <h1 class="mast-title">A ${DAYS.length}-day journey through <em>${h(TRIP.title)}</em></h1>
        <p class="mast-sub">${h(TRIP.subtitle)}${TRIP.tagline ? '. ' + h(TRIP.tagline) : ''}</p>
      </div>
      ${lockHtml}
    </div>
    <div class="mast-flights">
      ${TRIP.flightIn && TRIP.flightIn.airport ? `<span class="ar"><b>↓ Arrive</b> &nbsp; ${h(TRIP.flightIn.airport)} · ${h(TRIP.flightIn.date)} · ${h(TRIP.flightIn.time)}</span>` : ''}
      ${TRIP.flightOut && TRIP.flightOut.airport ? `<span><b>↑ Depart</b> &nbsp; ${h(TRIP.flightOut.airport)} · ${h(TRIP.flightOut.date)} · ${h(TRIP.flightOut.time)}</span>` : ''}
      <span><b>${DAYS.length} days</b>${countBits.length ? ' &nbsp; ' + h(countBits.join(' · ')) : ''}</span>
    </div>`;
}

/* ================================================================
   MAIN RENDER
================================================================ */
function renderAll(){
  if(state.tab === 'costs') state.tab = 'days';
  const locked = getLocked();
  const day    = DAYS[state.dayIdx];

  const tabContent = (() => {
    if(state.tab==='days'){
      return `
        <div class="legend">
          <span class="legend-dot hotel">Hotel / Flight</span>
          <span class="legend-dot train">Inter-city train</span>
          <span class="legend-dot city">City arrival</span>
          <span class="legend-dot spot">Stop</span>
        </div>
        ${renderRailWrap(state.dayIdx)}
        <div id="day-content">${renderDayView(day, locked)}</div>`;
    }
    if(state.tab==='overview') return renderOverview();
    if(state.tab==='hotels')   return renderHotels();
    if(state.tab==='food')     return renderFood();
    if(state.tab==='costs')    return renderCosts();
    return '';
  })();

  document.getElementById('root').innerHTML = `
    <div class="shell">
      <header class="mast">${renderMast(locked)}</header>
      <nav class="tabs">
        <button class="tab ${state.tab==='days'?'is-active':''}"     data-tab="days">Day-by-day</button>
        <button class="tab ${state.tab==='overview'?'is-active':''}" data-tab="overview">Overview</button>
        <button type="button" class="tab ${state.tab==='hotels'?'is-active':''}"   data-tab="hotels">Hotels</button>
        <button type="button" class="tab ${state.tab==='food'?'is-active':''}"     data-tab="food">Food</button>
        <!-- Costs tab hidden — day sidebar still shows per-day estimates -->
      </nav>
      <div id="tab-content">${tabContent}</div>
      <footer class="foot">
        <span>${h(TRIP.title)} · ${h(TRIP.dates)}</span>
        <span>Made with ♡ for family</span>
      </footer>
    </div>`;

  bindEvents();
  updateHash();
  if(state.tab === 'days') scrollRailToActive();
}

/* ================================================================
   EVENT BINDING
================================================================ */
function bindEvents(){
  const root = document.getElementById('root');

  // Tabs
  root.querySelectorAll('.tab[data-tab]').forEach(btn=>{
    btn.addEventListener('click',()=> setTab(btn.dataset.tab));
  });

  // Today
  const todayBtn = document.getElementById('today-btn');
  if(todayBtn){
    todayBtn.addEventListener('click', () => {
      const idx = getTodayDayIdx();
      if(idx >= 0) setDayIdx(idx);
    });
  }

  // Plan tabs
  root.querySelectorAll('.plan-tab[data-plan]').forEach(btn=>{
    btn.addEventListener('click',()=>{ state.planIdxMap[DAYS[state.dayIdx].n]=parseInt(btn.dataset.plan); renderAll(); });
  });

  // Rail
  root.querySelectorAll('.rail-item[data-idx]').forEach(btn=>{
    btn.addEventListener('click',()=> setDayIdx(parseInt(btn.dataset.idx, 10)));
  });

  // Overview cards
  root.querySelectorAll('.ov-card[data-ov]').forEach(card=>{
    const go = () => setDayIdx(parseInt(card.dataset.ov, 10));
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => {
      if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
  });

  // Food tab
  const nearBtn = document.getElementById('food-near-btn');
  if(nearBtn){
    nearBtn.addEventListener('click', () => {
      state.foodNearErr = '';
      if(!navigator.geolocation){
        state.foodNearErr = 'Location not supported in this browser.';
        renderAll();
        return;
      }
      nearBtn.disabled = true;
      nearBtn.textContent = 'Locating…';
      navigator.geolocation.getCurrentPosition(
        pos => {
          state.foodNearActive = true;
          state.foodNearLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          state.foodNearErr = '';
          nearBtn.disabled = false;
          nearBtn.textContent = 'Near me';
          renderAll();
        },
        err => {
          state.foodNearActive = false;
          state.foodNearLoc = null;
          state.foodNearErr = err.code === 1
            ? 'Location denied — enable location or pick “Today” / a city filter.'
            : 'Could not get location. Try again or filter by city.';
          nearBtn.disabled = false;
          nearBtn.textContent = 'Near me';
          renderAll();
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
      );
    });
  }
  const nearOff = document.getElementById('food-near-off');
  if(nearOff){
    nearOff.addEventListener('click', () => {
      state.foodNearActive = false;
      state.foodNearLoc = null;
      state.foodNearErr = '';
      renderAll();
    });
  }
  root.querySelectorAll('.food-filter[data-food-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.foodCityFilter = btn.dataset.foodFilter;
      renderAll();
    });
  });
  root.querySelectorAll('[data-food-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.foodDel;
      saveFoodList(getFoodList().filter(f => f.id !== id));
      renderAll();
    });
  });
  const foodForm = document.getElementById('food-add-form');
  if(foodForm){
    foodForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(foodForm);
      const name = String(fd.get('name') || '').trim();
      const city = String(fd.get('city') || '').trim();
      if(!name || !city) return;
      const entry = {
        id: 'food-' + Date.now(),
        name,
        city,
        cuisine: String(fd.get('cuisine') || '').trim(),
        price: String(fd.get('price') || '').trim(),
        note: String(fd.get('note') || '').trim(),
        mapsUrl: String(fd.get('mapsUrl') || '').trim()
      };
      const coords = CITY_COORDS[city];
      if(coords){ entry.lat = coords[0]; entry.lng = coords[1]; }
      saveFoodList(getFoodList().concat([entry]));
      foodForm.reset();
      state.foodCityFilter = city;
      renderAll();
    });
  }

  // Copy address
  root.querySelectorAll('[data-copy]').forEach(btn=>{
    btn.addEventListener('click', async e => {
      const text = e.currentTarget.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(text);
        e.currentTarget.classList.add('is-copied');
        const prev = e.currentTarget.textContent;
        e.currentTarget.textContent = 'Copied';
        setTimeout(() => {
          e.currentTarget.classList.remove('is-copied');
          e.currentTarget.textContent = prev;
        }, 1600);
      } catch(err) {
        window.prompt('Copy:', text);
      }
    });
  });

  // Lock button
  const lockBtn = document.getElementById('lock-btn');
  if(lockBtn) lockBtn.addEventListener('click',()=>{
    if(!getLocked()){
      setLocked(true); renderAll();
    } else {
      openModal();
    }
  });

  // Transit inputs (save on change)
  root.querySelectorAll('.te-input[data-key]').forEach(input=>{
    input.addEventListener('input', e=>{
      const { key, field } = e.target.dataset;
      const all = getTransitEdits();
      if(!all[key]) all[key] = {};
      all[key][field] = e.target.value;
      localStorage.setItem(LS_TRANSIT, JSON.stringify(all));
    });
  });

  // Icon picker buttons
  root.querySelectorAll('.te-icon-btn[id]').forEach(btn=>{
    btn.addEventListener('click', e=>{
      e.stopPropagation();
      const drop = document.getElementById(btn.id.replace('ipbtn-','ipdrop-'));
      if(drop) drop.classList.toggle('open');
    });
  });

  // Icon picker options
  root.querySelectorAll('.ip-opt[data-key]').forEach(opt=>{
    opt.addEventListener('click', e=>{
      e.stopPropagation();
      const { key, val } = e.target.dataset;
      const all = getTransitEdits();
      if(!all[key]) all[key] = {};
      all[key]['icon'] = val;
      localStorage.setItem(LS_TRANSIT, JSON.stringify(all));
      // Update button text in place
      const btn = document.getElementById(`ipbtn-d${key.split('_')[0].slice(1)}_${key.split('_')[1]}`);
      const parentDrop = e.target.closest('.icon-picker-dropdown');
      if(parentDrop) parentDrop.classList.remove('open');
      // Re-render day content only
      const day = DAYS[state.dayIdx];
      const locked = getLocked();
      const dc = document.getElementById('day-content');
      if(dc) dc.innerHTML = renderDayView(day, locked);
      bindEvents();
    });
  });

  // Visit cost inputs — save and refresh estimate card live
  root.querySelectorAll('.vc-input[data-vckey]').forEach(input=>{
    input.addEventListener('input', e=>{
      const key = e.target.dataset.vckey;
      const all = getVisitCostEdits();
      all[key] = e.target.value;
      localStorage.setItem(LS_VISITCOSTS, JSON.stringify(all));
      // Patch only the estimate card so the input doesn't lose focus
      const ec = document.getElementById('est-card');
      if(ec) ec.outerHTML = renderDailyCostCard(DAYS[state.dayIdx]);
    });
  });

  // Stop time inputs — save arrive/depart to localStorage
  root.querySelectorAll('.st-input[data-stkey]').forEach(input=>{
    input.addEventListener('change', e=>{
      const { stkey, stfield } = e.target.dataset;
      const all = getStopTimeEdits();
      if(!all[stkey]) all[stkey] = {};
      all[stkey][stfield] = e.target.value;
      localStorage.setItem(LS_STOPTIMES, JSON.stringify(all));
    });
  });

  // Close icon pickers on outside click
  document.addEventListener('click',()=>{
    document.querySelectorAll('.icon-picker-dropdown.open').forEach(d=>d.classList.remove('open'));
  }, {once:false});
}

/* ================================================================
   LOCK MODAL
================================================================ */
function openModal(){
  const overlay = document.getElementById('modal-overlay');
  const pw      = document.getElementById('modal-pw');
  const err     = document.getElementById('modal-err');
  overlay.classList.add('open');
  pw.value = '';
  err.textContent = '';
  pw.focus();
}
function closeModal(){
  document.getElementById('modal-overlay').classList.remove('open');
}

document.getElementById('modal-submit').addEventListener('click', ()=>{
  const pw  = document.getElementById('modal-pw');
  const err = document.getElementById('modal-err');
  if(pw.value === '12345'){
    setLocked(false);
    closeModal();
    renderAll();
  } else {
    err.textContent = 'Incorrect password.';
    pw.classList.add('shake');
    pw.value = '';
    setTimeout(()=>pw.classList.remove('shake'), 400);
  }
});

document.getElementById('modal-cancel').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', e=>{
  if(e.target === e.currentTarget) closeModal();
});
document.getElementById('modal-pw').addEventListener('keydown', e=>{
  if(e.key === 'Enter') document.getElementById('modal-submit').click();
});

/* ================================================================
   TRANSLATIONS: dev helper — run generateZHData() in console once,
   then paste the output into this trip's data file as zhTranslations.
================================================================ */
async function generateZHData(){
  const texts = new Set();
  DAYS.forEach(day => {
    const allItems = day.items
      ? day.items
      : (day.plans || []).flatMap(p => p.items || []);
    allItems.forEach(item => {
      if(item.kind === 'spot' || item.kind === 'city'){
        if(item.name) texts.add(item.name);
        if(item.note) texts.add(item.note);
      }
    });
  });
  const result = {};
  let done = 0;
  for(const text of texts){
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(text.slice(0,480))}`;
      const d = await (await fetch(url)).json();
      const t = Array.isArray(d[0]) ? d[0].map(c=>c[0]||'').join('') : '';
      if(t && /[一-鿿]/.test(t)) result[text] = t;
    } catch(e) {}
    console.log(`[ZH] ${++done}/${texts.size}: ${text.slice(0,50)}`);
  }
  const out = 'const ZH_TRANSLATIONS = ' + JSON.stringify(result, null, 2) + ';';
  console.log('\n=== Paste this into the trip data file (replace the ZH_TRANSLATIONS line) ===\n');
  console.log(out);
  return result;
}

/* ================================================================
   IMAGE ZOOM LIGHTBOX
================================================================ */
const imgZoomOverlay = document.getElementById('img-zoom-overlay');
const imgZoomImg     = document.getElementById('img-zoom-img');

function closeZoom(){
  imgZoomOverlay.classList.remove('open');
  imgZoomImg.src = '';
}

document.getElementById('root').addEventListener('click', e => {
  const img = e.target.closest('img[data-zoom]');
  if(!img) return;
  imgZoomImg.src = img.dataset.zoom;
  imgZoomImg.alt = img.dataset.zoomAlt || '';
  imgZoomOverlay.classList.add('open');
});

document.getElementById('img-zoom-close').addEventListener('click', closeZoom);
imgZoomOverlay.addEventListener('click', e => { if(e.target === imgZoomOverlay) closeZoom(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeZoom(); });

/* ================================================================
   INIT
================================================================ */
// Hash routing
(function initFromHash(){
  const hash = (location.hash || '').replace(/^#/, '');
  if(hash === 'overview' || hash === 'hotels' || hash === 'food') state.tab = hash;
  const m = hash.match(/^day-(\d+)$/);
  if(m){
    const idx = DAYS.findIndex(d => d.n === parseInt(m[1], 10));
    if(idx >= 0){ state.dayIdx = idx; state.tab = 'days'; }
  }
  if(isInTripWindow() && getTodayDayIdx() >= 0 && !location.hash){
    state.dayIdx = getTodayDayIdx();
    state.tab = 'days';
  }
})();

renderAll();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    location.reload();
  });
}
