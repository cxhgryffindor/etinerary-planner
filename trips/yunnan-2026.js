// =============================================================
// TRIP DATA TEMPLATE — copy this file to trips/<your-id>.js and
// fill it in to plan a new trip.
//
// HOW TO USE:
//   1. Copy this file → trips/<your-id>.js (e.g. trips/japan-2027.js)
//   2. Fill in TRIP, HOTELS, HOTEL_MAP, DAYS, FOODS, COSTS, PHOTOS below
//   3. Put photos in img/<your-id>/ and reference them from PHOTOS
//   4. Update window.TRIP_DATA.id at the bottom to match <your-id>
//   5. Add an entry to trips/_registry.js pointing at this file
//   6. Push to GitHub → GitHub Pages auto-refreshes
//
// railPass / currencySwitch (at the bottom) are OPTIONAL — delete
// them entirely if this trip has no multi-day travel pass or no
// mid-trip currency change. Everything else follows the same shape
// as trips/europe-2026.js.
// =============================================================

// Wrapped in an IIFE so these names (TRIP, HOTELS, DAYS…) stay local to this
// file — trip.html loads one trip file + engine.js as plain <script> tags
// that share one global scope, and engine.js has its own top-level TRIP/
// HOTELS/DAYS consts, so this file's versions must NOT leak out as globals.
(function(){

// ── Trip metadata ────────────────────────────────────────────
const TRIP = {
  title:    "New Trip",
  subtitle: "Country · Country",
  dates:    "Mon 1 Jan – Sun 14 Jan, 2027",
  flightIn:  { airport:"", date:"", time:"" },
  flightOut: { airport:"", date:"", time:"" }
};

// ── Hotels ───────────────────────────────────────────────────
const HOTELS = [
  // { id:"hotel1", name:"", addr:"", city:"", inDate:"", outDate:"", nights:1, cost:"" }
];

// ── Which hotel each day maps to ─────────────────────────────
const HOTEL_MAP = {
  // 1:"hotel1"
};

// ── Spot glyphs (decorative symbols shown when no photo) ─────
const G = {
  spot:"◇", train:"◧", hotel:"⌂"
};

// ── Transport icons for the edit-mode picker ─────────────────
const TRANSPORT_ICONS = ["🚶","🚆","🚂","🚌","🚗","🚠","⛴","🚣","🚲","🛺","🚡","✈","🚐","🛳"];

// ── Food wishlist (defaults — Food tab also saves to browser) ─
const FOOD_CITIES = [
  // "City1","City2"
];

const FOODS = [
  // { id:"food-1", name:"", city:"", cuisine:"", price:"€", note:"", lat:0, lng:0 }
];

// ── Costs tab ────────────────────────────────────────────────
const COSTS = {
  hotels: HOTELS.map(h => ({ name:h.name, sub:`${h.city} · ${h.nights} night${h.nights>1?'s':''}`, amt:h.cost })),
  transport: [
    // { name:"", sub:"", amt:"" }
  ],
  tickets: [
    // { name:"", sub:"", amt:"" }
  ]
};

// ── Shared photo URLs ─────────────────────────────────────────
const PHOTOS = {
  // key: "img/<your-id>/file.jpg"
};

// ── Days ────────────────────────────────────────────────────
const DAYS = [
  // { n:1, date:"Mon, Jan 1", short:"Jan 1",
  //   title:"", cities:["City1"], tentative:true,
  //   blurb:"",
  //   items:[
  //     { kind:"spot", name:"", note:"", arrive:"09:00", depart:"10:00", glyph:G.spot }
  //   ]
  // }
];

// ── Simplified Chinese translations (optional) ────────────────
const ZH_TRANSLATIONS = {};

// ── Bridge object read by engine.js — see trips/europe-2026.js
// for a full explanation of each field.
window.TRIP_DATA = {
  id: "REPLACE-WITH-YOUR-ID",
  trip: Object.assign({}, TRIP, {
    startDate: "2027-01-01",
    endDate:   "2027-01-14",
    currency:  "€"
    // tagline: "Optional one-line flavor text under the subtitle"
  }),
  hotels: HOTELS,
  hotelMap: HOTEL_MAP,
  glyphs: G,
  transportIcons: TRANSPORT_ICONS,
  foodCities: FOOD_CITIES,
  foods: FOODS,
  costs: COSTS,
  photos: PHOTOS,
  days: DAYS,
  zhTranslations: ZH_TRANSLATIONS

  // Optional — delete if this trip has no multi-day rail/travel pass:
  // railPass: {
  //   flag: "🎫", label: "Rail Pass", dateRange: "3–8 Jan",
  //   fromDay: 3, toDay: 8, perks: ["Trains ✓"]
  // },

  // Optional — delete if this trip stays in one currency throughout:
  // currencySwitch: { atDay: 8, after: "USD" }
};

})();
