// =============================================================
// TRIP DATA — Japan 2026 (Kansai · Autumn Foliage)
// Edit THIS file to update this trip. See trips/_registry.js for
// the trip list and trips/europe-2026.js for a fully-worked example.
//
// Ticket prices are approximate (late-2025 published prices) — check
// each temple's site before you go; autumn special openings change yearly.
// =============================================================

// Wrapped in an IIFE so these names (TRIP, HOTELS, DAYS…) stay local to this
// file — trip.html loads one trip file + engine.js as plain <script> tags
// that share one global scope, and engine.js has its own top-level TRIP/
// HOTELS/DAYS consts, so this file's versions must NOT leak out as globals.
(function () {
  // ── Trip metadata ────────────────────────────────────────────
  const TRIP = {
    title: "Japan",
    subtitle: "Kyoto · Uji · Nara · Osaka · Himeji · Kobe — Autumn Foliage",
    dates: "Sat 28 Nov – Sat 5 Dec, 2026",
    flightIn: {
      airport: "Kansai Airport T1",
      date: "Sat 28 Nov",
      time: "21:00",
    },
    flightOut: {
      airport: "Kansai Airport T1",
      date: "Sat 05 Dec",
      time: "19:00",
    },
  };

  // ── Hotels ───────────────────────────────────────────────────
  const HOTELS = [
    {
      id: "foursister",
      name: "Kyoto Four Sisters Residence",
      addr: "387 Bishamoncho, Nishinotoin-dori Takeyamachi Sagaru, Nakagyo-ku, Kyoto",
      city: "Kyoto",
      inDate: "Sat 28 Nov",
      outDate: "Tue 1 Dec",
      nights: 3,
      cost: "MYR 3,820",
    },
    {
      id: "shinkou",
      name: "Shinkou House UE",
      addr: "3-8-11 Higashi-Obase, Higashinari-ku, Osaka (near JR Tamatsukuri / Tsuruhashi)",
      city: "Osaka",
      inDate: "Tue 1 Dec",
      outDate: "Sat 5 Dec",
      nights: 4,
      cost: "MYR 2,091",
    },
  ];

  // ── Which hotel each day maps to ─────────────────────────────
  const HOTEL_MAP = {
    1: "foursister",
    2: "foursister",
    3: "foursister",
    4: "shinkou",
    5: "shinkou",
    6: "shinkou",
    7: "shinkou",
    8: null,
  };

  // ── Spot glyphs (decorative symbols shown when no photo) ─────
  const G = {
    spot: "◇",
    train: "◧",
    hotel: "⌂",
    temple: "卍",
    shrine: "⛩",
    leaf: "❦",
    street: "⌑",
    bridge: "╫",
    bamboo: "‖",
    castle: "✺",
    falls: "〰",
    deer: "❀",
    view: "◬",
    shop: "⌬",
  };

  // ── Transport icons for the edit-mode picker ─────────────────
  const TRANSPORT_ICONS = [
    "🚶", "🚆", "🚂", "🚌", "🚗", "🚠", "⛴", "🚣", "🚲", "🛺", "🚡", "✈", "🚐", "🛳",
  ];

  // ── Food wishlist (defaults — Food tab also saves to browser) ─
  const FOOD_CITIES = ["Kyoto", "Arashiyama", "Osaka", "Uji", "Nara", "Himeji", "Kobe", "Minoh"];

  const FOODS = [
    { id: "food-nishiki", name: "Nishiki Market", city: "Kyoto", cuisine: "Market", price: "¥", note: "5 min walk from the Kyoto hotel. Most stalls open ~10:00.", lat: 35.005, lng: 135.7649 },
    { id: "food-yudofu", name: "Yudofu near Nanzen-ji", city: "Kyoto", cuisine: "Tofu kaiseki", price: "¥¥", note: "Nanzen-ji area is famous for simmered tofu (e.g. Okutan, Junsei).", lat: 35.0115, lng: 135.7925 },
    { id: "food-arabica", name: "% Arabica Arashiyama", city: "Arashiyama", cuisine: "Coffee", price: "¥", note: "Riverside by Togetsukyo — queue moves fast.", lat: 35.0128, lng: 135.6776 },
    { id: "food-dotonbori", name: "Dotonbori street food", city: "Osaka", cuisine: "Takoyaki / kushikatsu", price: "¥", note: "Kukuru / Wanaka takoyaki, Daruma kushikatsu.", lat: 34.6687, lng: 135.5013 },
    { id: "food-nakatanidou", name: "Nakatanidou", city: "Nara", cuisine: "Yomogi mochi", price: "¥", note: "Famous high-speed mochi pounding show.", lat: 34.6823, lng: 135.8277 },
    { id: "food-uji-tokichi", name: "Nakamura Tokichi Honten", city: "Uji", cuisine: "Matcha soba / parfait", price: "¥¥", note: "By JR Uji Stn. Take a queue ticket on arrival.", lat: 34.8899, lng: 135.8008 },
    { id: "food-uji-omotesando", name: "Byodo-in Omotesando tea shops", city: "Uji", cuisine: "Matcha sweets", price: "¥", note: "Matcha soft-serve, dango, tea tastings.", lat: 34.8893, lng: 135.8075 },
    { id: "food-himeji-anago", name: "Anago-meshi / Himeji oden", city: "Himeji", cuisine: "Local", price: "¥¥", note: "Conger-eel rice or oden with ginger-soy, in the arcades by the station.", lat: 34.8295, lng: 134.6905 },
    { id: "food-kobebeef", name: "Kobe beef dinner set", city: "Kobe", cuisine: "Teppanyaki", price: "¥¥¥", note: "Sets near Sannomiya from ~¥8,000. Book ahead (e.g. Steak Aoyama, Mouriya).", lat: 34.6937, lng: 135.1955 },
    { id: "food-roushouki", name: "Roushouki pork buns (Nankinmachi)", city: "Kobe", cuisine: "Street food", price: "¥", note: "Famous ~¥100 butaman; queue moves fast. Closed some Mondays.", lat: 34.6880, lng: 135.1880 },
    { id: "food-momiji", name: "Momiji tempura", city: "Minoh", cuisine: "Snack", price: "¥", note: "Deep-fried maple leaves sold along the Minoh falls trail.", lat: 34.8395, lng: 135.4706 },
    { id: "food-newbabe-kyoto", name: "New Babe Kyoto (ニューベイブ京都)", city: "Kyoto", cuisine: "Tonkatsu", price: "¥¥", note: "Kyoto branch (opened Mar 2026) of the Osaka tonkatsu shop in Tabelog's Tonkatsu 100. Thick-cut branded pork. 164 Tokusayama-cho, Shimogyo-ku, ~5 min walk from Shijo / Karasuma Stn. Good for lunch or dinner on Day 2 or 3. Expect a queue, or check Tabelog for reservations.", lat: 35.0010, lng: 135.7580 },
    { id: "food-torori-kawaramachi", name: "Torori Tenshi no Warabimochi — Kyoto Kawaramachi (とろり天使のわらびもち)", city: "Kyoto", cuisine: "Warabi-mochi drink / sweets", price: "¥", note: "Soft, wobbly warabi-mochi in a cup, often with kinako or matcha milk. The Kawaramachi branch has a shop-only soft-serve. Fits Day 3's dinner and shopping stop at Shijo-Kawaramachi. Check the exact spot on Maps. Osaka also has a Tenjinbashi main shop.", lat: 35.0045, lng: 135.7690 },
    { id: "food-mooken", name: "MooKEN cream puffs (Shinsaibashi)", city: "Osaka", cuisine: "Cream puffs", price: "¥", note: "Tiny crisp cream puffs filled with custard, from ~¥80 each. 1-5-26 Shinsaibashi-suji, on the Shinsaibashi shopping street. ⚠ Open only Wed–Sun, 11:00–15:00, so it's CLOSED on Day 4 (Tue) and shut by the evening. Only workable as a midday detour, e.g. Day 7 (Fri) after Minoh: Umeda → Midosuji Line 3 stops to Shinsaibashi, arriving before 15:00. Small shop, so it may sell out early.", lat: 34.6742, lng: 135.5013 },
    { id: "food-okoppe", name: "Okhotsk Okoppe Milk Stand — Hanshin Umeda (オホーツクおこっぺミルクスタンド)", city: "Osaka", cuisine: "Milk soft-serve / parfait", price: "¥", note: "Rich soft-serve made with milk from North Plain Farm in Okoppe, Hokkaido. Also parfaits and crepes. Hanshin Department Store Umeda Main Store, B2F, right by JR Osaka / Umeda. Fits Day 7's Umeda afternoon.", lat: 34.7015, lng: 135.4985 },
  ];

  // ── Costs tab ────────────────────────────────────────────────
  const COSTS = {
    hotels: HOTELS.map((h) => ({
      name: h.name,
      sub: `${h.city} · ${h.nights} night${h.nights > 1 ? "s" : ""}`,
      amt: h.cost,
    })),
    transport: [
      { name: "Private airport transfer KIX → Kyoto hotel", sub: "Booked · 28 Nov night", amt: "booked" },
      { name: "ICOCA IC card (load ~¥5,000 to start)", sub: "Main ticket for the whole trip — trains, subway, buses, lockers, konbini. No day-pass beats it except the JR Kansai Area Pass on 3 Dec", amt: "~¥5,000+" },
      { name: "Kyoto hotel → Osaka hotel (Tozai + Keihan + JR Loop)", sub: "1 Dec", amt: "~¥860" },
      { name: "Nara → Tsuruhashi → Shin-Imamiya (Kintetsu + JR)", sub: "2 Dec", amt: "~¥870" },
      { name: "Hotel → Keihan → Uji → JR Nara (2 Dec)", sub: "Uji & Nara day", amt: "~¥1,210" },
      { name: "JR Kansai Area Pass — 1-day (WEST QR) for Himeji + Kobe", sub: "3 Dec · buy online via JR-West before the day · saves ~¥500 vs ICOCA (~¥3,300)", amt: "~¥2,700" },
      { name: "Shinki Bus Sannomiya ⇄ Kobe Sanda Premium Outlets (return)", sub: "3 Dec · not covered by the JR pass", amt: "~¥1,370" },
      { name: "Bus Minoh-Kayano → Katsuo-ji (Hankyu #30 direct)", sub: "4 Dec · check timetable", amt: "~¥500" },
      { name: "Taxi Katsuo-ji → top of Minoh falls (5 pax = 2 taxis or 1 large)", sub: "4 Dec · only must-taxi leg · NOT included in daily estimates", amt: "~¥5,000–6,000 total" },
      { name: "Extra suitcase (if needed) — Rinku outlet luggage shops / Don Quijote", sub: "5 Dec · or buy on 4 Dec at Don Quijote / Yodobashi", amt: "~¥5,000–20,000" },
      { name: "Optional taxi budget (bracketed 🚕 options in each day, 5 pax)", sub: "Optional 🚕 options in each day · NOT included in daily estimates", amt: "~¥15,000–25,000 total if used often" },
      { name: "Luggage forwarding Kyoto → Osaka hotel (Yamato, optional)", sub: "Send 30 Nov, arrives 1 Dec", amt: "~¥2,000–2,500/bag" },
      { name: "Hotel → Tennoji (lockers) → Rinku Town → KIX (JR)", sub: "5 Dec · + coin locker ~¥800", amt: "~¥1,500" },
    ],
    tickets: [
      { name: "Kiyomizu-dera — Morning visit", sub: "Kyoto · 29 Nov", amt: "~¥500" },
      { name: "Fushimi Inari Taisha", sub: "Kyoto · 1 Dec", amt: "Free" },
      { name: "Tofuku-ji — Tsutenkyo & Kaisando (autumn)", sub: "Kyoto · 1 Dec · +¥500 for Hojo garden", amt: "~¥1,000" },
      { name: "Nanzen-ji Sanmon gate (optional)", sub: "Kyoto · 29 Nov · grounds & aqueduct free", amt: "~¥600" },
      { name: "Eikando — Autumn night illumination", sub: "Kyoto · 29 Nov · 17:30–20:30", amt: "¥1,000" },
      { name: "Okochi Sanso (incl. matcha & sweet)", sub: "Arashiyama · 30 Nov", amt: "~¥1,000" },
      { name: "Jojakko-ji", sub: "Arashiyama · 30 Nov", amt: "~¥500" },
      { name: "Randen Arashiyama Stn foot bath (incl. towel)", sub: "Arashiyama · 30 Nov", amt: "~¥250" },
      { name: "Tenryu-ji — Sogenchi garden", sub: "Arashiyama · 30 Nov · +¥300 for buildings", amt: "~¥500" },
      { name: "Kiyomizu-dera — Autumn night viewing", sub: "Kyoto · 30 Nov · final night of 2026 season", amt: "~¥500" },
      { name: "Komyo-in, Tofuku-ji sub-temple (NEW)", sub: "Kyoto · 1 Dec · donation", amt: "~¥500" },
      { name: "Osaka Castle Main Tower (天守閣)", sub: "Osaka · 1 Dec · park is free", amt: "~¥1,200" },
      { name: "Nishinomaru Garden (NEW)", sub: "Osaka · 1 Dec", amt: "~¥200" },
      { name: "Byodo-in garden + museum", sub: "Uji · 2 Dec", amt: "~¥700" },
      { name: "Byodo-in Phoenix Hall interior (timed slot)", sub: "Uji · 2 Dec", amt: "~¥300" },
      { name: "Todai-ji Daibutsuden", sub: "Nara · 2 Dec", amt: "~¥800" },
      { name: "Kasuga Taisha inner area (optional)", sub: "Nara · 2 Dec · grounds free", amt: "~¥700" },
      { name: "Shika senbei (deer crackers)", sub: "Nara · 2 Dec", amt: "~¥200" },
      { name: "Tsutenkaku observation deck (NEW, optional)", sub: "Osaka · 2 Dec", amt: "~¥1,200" },
      { name: "Himeji Castle (+ Kokoen combo)", sub: "Himeji · 3 Dec · non-resident price from Mar 2026", amt: "~¥2,500+" },
      { name: "Kobe Sanda Premium Outlets", sub: "Sanda · 3 Dec · tax-free w/ passport", amt: "Free entry" },
      { name: "Kobe Port Tower (optional)", sub: "Kobe · 3 Dec", amt: "~¥1,000" },
      { name: "Katsuo-ji", sub: "Minoh · 4 Dec", amt: "~¥500" },
      { name: "Shitenno-ji central precinct + garden", sub: "Osaka · 5 Dec · outer grounds free", amt: "¥500 + ¥300" },
      { name: "HEP FIVE Ferris wheel (NEW)", sub: "Umeda · 4 Dec", amt: "~¥800" },
      { name: "Minoh Park & Minoh Falls", sub: "Minoh · 4 Dec", amt: "Free" },
    ],
  };

  // ── Shared photo URLs ─────────────────────────────────────────
  const PHOTOS = {
    cover: "img/japan-2026/kansai autumn.jpg",
    airport: "img/japan-2026/airport.jpg",
    kyotohotel: "img/japan-2026/kyotohotel.jpg",
    kiyomizu: "img/japan-2026/kiyomizu morning.jpeg",
    ninenzaka: "img/japan-2026/ninenzaka.jpeg",
    eikando: "img/japan-2026/elkando.jpeg",
    fushimi: "img/japan-2026/fushimi.jpg",
    osakahotel: "img/japan-2026/osakahotel.jpeg",
    osakacastle: "img/japan-2026/osakacastle.jpeg",
    dotonbori: "img/japan-2026/dotonbori.jpeg",
    tofuku: "img/japan-2026/tofuku.jpg",
    katsuoji: "img/japan-2026/Katsuoji.jpg",
    minoh: "img/japan-2026/minoh.jpg",
    rinku: "img/japan-2026/rinku.jpg",
    arashiyamaview: "img/japan-2026/arashiyama viewpoint.jpg",
    bamboo: "img/japan-2026/bamboo.jpeg",
    bluebottle: "img/japan-2026/bluebottle.jpg",
    keageincline: "img/japan-2026/Keage Incline.jpeg",
    mainstreet: "img/japan-2026/mainstreet.jpeg",
    neneno: "img/japan-2026/nenenomichi.jpeg",
    nishiki: "img/japan-2026/nishiki.jpg",
    nonomiya: "img/japan-2026/nonomiya.jpeg",
    okochisanso: "img/japan-2026/okochisanso.jpg",
    starbucks: "img/japan-2026/starbucks.jpeg",
    suirokaku: "img/japan-2026/Suirokakau.jpeg",
    tenryu: "img/japan-2026/tenryu.jpeg",
    yasaka: "img/japan-2026/Yasaka.jpeg",
    yasakadori: "img/japan-2026/yasakadori.jpg",
    jojakko: "img/japan-2026/jojakko.jpeg",
    togetsukyo: "img/japan-2026/togetsukyo.jpeg",
    kimonoforest: "img/japan-2026/kimonoforest.jpeg",
    daimaru: "img/japan-2026/daimaru.jpeg",
    donquijote: "img/japan-2026/donquijote.jpeg",
    hozenji: "img/japan-2026/hozenji.jpeg",
    nishinomaru: "img/japan-2026/nishinomaru.jpeg",
    shinsaibashi: "img/japan-2026/shinsaibashi.jpg",
    midosuji: "img/japan-2026/midosuji.jpg",
    komyo: "img/japan-2026/komyo.jpeg",
    abeno: "img/japan-2026/abeno.jpg",
    himeji: "img/japan-2026/himeji.jpeg",
    kasuga: "img/japan-2026/kasugataisha.jpeg",
    kofukuji: "img/japan-2026/kofukuji.jpeg",
    kokoen: "img/japan-2026/kokoen.jpeg",
    kotozoka: "img/japan-2026/kotozoka.jpeg",
    mochi: "img/japan-2026/mochi.jpeg",
    narapark: "img/japan-2026/narapark.jpg",
    sandaoutlet: "img/japan-2026/sandaoutlet.jpeg",
    tachibana: "img/japan-2026/tachibana.jpeg",
    todaiji: "img/japan-2026/todaij.jpg",
    todaijimain: "img/japan-2026/toto.jpeg",
    ujiomote: "img/japan-2026/ujiomote.jpg",
    xmasmarket: "img/japan-2026/xmasmarket.jpg",
    byodo: "img/japan-2026/byodo.jpeg",
    shinseikai: "img/japan-2026/shinseikai.jpeg"
    
    

  };

  // ── Days ────────────────────────────────────────────────────
  const DAYS = [
    // =========================================================
    // DAY 1 · Sat 28 Nov · ARRIVE KANSAI → KYOTO
    // =========================================================
    { n: 1, date: "Sat, Nov 28", short: "Nov 28", isMove: true,
      title: "Arrive Kansai → Kyoto ✈",
      cities: ["Kansai Airport", "Kyoto"], tentative: false,
      blurb: "Land at KIX 21:00, meet the private transfer and head straight to the Kyoto hotel. Early night, because tomorrow starts at 6:30. 🌧 WEATHER: showers forecast for tonight and tomorrow morning (~9–15°C). Pack a compact umbrella in your carry-on and a warm layer (nights ~5–8°C). Konbini sell ¥500 umbrellas if you forget.",
      items: [
        { kind: "flight", name: "Arrive Kansai Airport T1", photoUrl:PHOTOS.airport, note: "Fill in Visit Japan Web before flying and have the QR codes ready — immigration + customs ~45–60 min. Add ICOCA to Apple/Google Wallet, or buy a physical ICOCA at the JR ticket office.", time: "21:00" },
        { kind: "transit", icon: "🚐", dur: "~75–90 min", cost: "Booked", mode: "Private airport transfer → Kyoto hotel", note: "Message the driver once you clear customs." },
        { kind: "hotel", name: "Check in — Kyoto Four Sisters Residence", photoUrl:PHOTOS.kyotohotel, note: "🚕 Taxi tip for 5 people: standard Japanese taxis seat 4 passengers max. Either take 2 taxis together, or book a large taxi (Jumbo / 6–9 seater) via the hotel front desk, the GO app, or Uber (choose 'XL' in Kyoto/Osaka). Large taxis cost ~1.3–1.5× a normal one and can carry suitcases. All taxis take cards and IC cards. The hotel is on Nishinotoin-dori (north of Nijo-dori). Its nearest stations are Nijojo-mae (Tozai Line, ~11 min walk), Karasuma-Oike (Tozai/Karasuma, ~12 min) and Marutamachi (Karasuma Line, ~10 min). Shijo / Kawaramachi are 25–35 min on foot, so take the subway or a taxi. Grab breakfast supplies at a konbini nearby. 🧾 TAX-FREE 2026 (NEW RULES from 1 Nov 2026): shops now charge the full price including 10% tax. You get the tax back AFTER customs confirms at KIX on departure. Show your passport at every tax-free purchase (¥5,000+ excl. tax, per store, per day), keep the receipts, and don't use consumables (cosmetics, snacks) before you leave. See Day 8 for the airport steps.", arrive: "23:00" },
      ],
    },

    // =========================================================
    // DAY 2 · Sun 29 Nov · KIYOMIZU · HIGASHIYAMA LANES · NISHIKI · HOTEL REST · SHIMOGAMO · KEAGE · EIKANDO NIGHT
    // =========================================================
    { n: 2, date: "Sun, Nov 29", short: "Nov 29",
      title: "Kiyomizu-dera, Old Kyoto Lanes, Nishiki, Shimogamo & Eikando at Night",
      cities: ["Kyoto"], tentative: false,
      blurb: "A lighter mix with only three real temple and shrine visits today (Kiyomizu-dera at dawn, Shimogamo in the afternoon and Eikando at night). In between it\'s old-Kyoto streets, food and photo spots instead of more temples. Kiyomizu at opening (the night visit is tomorrow), then the stone lanes of Sannenzaka, Ninenzaka and the hidden Ishibe-koji alley, with coffee in the tatami Starbucks. Graze through Nishiki Market for lunch, then a midday rest at the hotel. Afternoon at Shimogamo Shrine's ancient Tadasu no Mori forest, then the Keage Incline and Nanzen-ji's brick aqueduct, a sit-down café break, then Eikando\'s famous night illumination and dinner in Pontocho. ☔ WEATHER: forecast shows morning showers, clearing later and cooler (~10–16°C). Nishiki Market is covered and the middle of the day is a hotel rest, so the showery morning is easy to handle. Bring umbrellas and wear shoes with grip. It\'s also a Sunday, so the Higashiyama crowds peak from 10:00. Starting at 06:30 matters.",
      items: [
        { kind: "transit", icon: "🚌", dur: "~50 min", cost: "~¥450", mode: "Walk ~12 min to Karasuma-Oike → Karasuma Line 1 stop → Shijo → City Bus 207 (from Shijo-Karasuma) → Kiyomizu-michi → 10–13 min uphill walk", note: "Leave the hotel by 05:40. Early Sunday buses are sparse, so check the first 207 on Google Maps the night before. (🚕 Recommended at this hour for the group: 2 taxis ~¥2,000 each, or 1 large taxi ~¥3,000–3,500, ~15–20 min door to door, so you can leave at ~06:05. Ask the front desk to book the night before.) Taxi fares are not included in the day's cost estimate." },
        { kind: "spot", name: "Kiyomizu-dera (Morning)", photoUrl:PHOTOS.kiyomizu, note: "Opens 06:00. Before 08:00 the wooden stage and the maple valley below are almost empty. Walk to Okunoin for the classic view back at the stage. Daytime ticket is separate from tomorrow's night viewing. In light rain the maples look richer and the mist over the valley photographs beautifully; the main hall is covered.", arrive: "06:30", depart: "08:15", glyph: G.temple,
          chips: [{ t: "~¥500", k: "ticket" }, { t: "Opens 06:00", k: "time" }, { t: "Go before 8am", k: "tip" }, { t: "☔ Showers AM", k: "tip" }] },
        { kind: "spot", name: "Sannenzaka & Ninenzaka", photoUrl:PHOTOS.ninenzaka, note: "Stone-paved slopes of old wooden shops. Quiet before 09:00; shops start opening ~09:00–10:00. Detour to Yasaka-dori for the Hokan-ji pagoda shot. 🛍 Most shops here open 09:00–10:00, after you've passed. You'll come back up these slopes tomorrow evening (Day 3) when many stay open late for the night viewing. Buy Kiyomizu-yaki ceramics and yatsuhashi then.", arrive: "08:15", depart: "09:20", glyph: G.street,
          chips: [{ t: "Free", k: "free" }] },
        { kind: "food", icon: "☕", name: "Starbucks Ninenzaka Yasaka Chaya", photoUrl:PHOTOS.starbucks, note: "The world-famous Starbucks inside a 100-year-old wooden townhouse, with no sign outside except a noren curtain. Upstairs you sit on tatami mats (shoes off). It opens 08:00, so it's a warm, dry break if it's still showering, and it's quiet before 09:00.", time: "08:45" },
        { kind: "spot", name: "Hokan-ji — Yasaka Pagoda viewpoint", photoUrl:PHOTOS.yasakadori,note: "The classic Kyoto postcard shot: the five-storey pagoda at the top of Yasaka-dori's stone lane. It's 2 min off Ninenzaka, and before 09:30 you'll have it nearly to yourselves. Photo from outside only, no need to go in.", arrive: "09:20", depart: "09:35", glyph: G.view,
          chips: [{ t: "Free (outside)", k: "free" }, { t: "Photo spot", k: "tip" }] },
        { kind: "spot", name: "Ishibe-koji & Nene-no-michi (石塀小路 · ねねの道)", photoUrl:PHOTOS.neneno, note: "Kyoto's most atmospheric hidden alley: a narrow stone-paved lane between old ryokan walls, entered by a tiny gap off Nene-no-michi. It feels like a film set, especially wet with rain. Then stroll Nene-no-michi's wide stone promenade to Maruyama Park.", arrive: "09:40", depart: "10:05", glyph: G.street,
          chips: [{ t: "Free", k: "free" }, { t: "Quiet, keep voices down", k: "tip" }] },
        { kind: "spot", name: "Yasaka Shrine", photoUrl:PHOTOS.yasaka, note: "Via Maruyama Park. The vermilion west gate looks straight down Shijo-dori into Gion.", arrive: "10:10", depart: "10:25", glyph: G.shrine,
          chips: [{ t: "Free · 24 hrs", k: "free" }] },
        { kind: "transit", icon: "🚶", dur: "~20–25 min", cost: "Free", mode: "Walk west along Shijo-dori (covered arcades) across the Kamo river to Nishiki (enter at the Teramachi end)", note: "~1.4 km, flat, mostly under covered sidewalks. (🚕 2 taxis ~¥1,000 each if legs are tired.)" },
        { kind: "food", icon: "🍢", name: "Nishiki Market food crawl = lunch (錦市場)", photoUrl:PHOTOS.nishiki, note: "'Kyoto's Kitchen': a 400m covered market street with ~130 stalls, so it's dry if it rains. Graze your way through lunch: tamagoyaki (sweet omelette) at Miki Keiran, tako-tamago (baby octopus with a quail egg inside), fresh yuba and tofu doughnuts, grilled wagyu or unagi skewers, matcha warabi-mochi, and soy-milk soft-serve. ⚠ Eat at the stall where you buy; walking while eating is banned here. Many stalls are cash only. Pop into Nishiki Tenmangu shrine at the east end (1 min). 🛍 SHOP HERE (Kyoto food souvenirs): Aritsugu (有次), a 450-year-old knife maker that engraves your name for free; Uchida / Nishiki Takakuraya pickles (tsukemono, vacuum-packed for travel); Kyoto shichimi spice blends; dried yuba; matcha and hojicha tea. The east end runs straight into the Teramachi & Shinkyogoku covered arcades, see Day 3 night.", time: "10:50" },
        { kind: "transit", icon: "🚇", dur: "~30 min", cost: "~¥220", mode: "Walk out the west end of Nishiki → Shijo Stn (5 min) → Karasuma Line 2 stops → Marutamachi → walk ~10 min to hotel", note: "If anyone wants to keep browsing first, the Teramachi & Shinkyogoku covered arcades start at Nishiki's east end. (🚕 2 taxis ~¥1,200 each from Nishiki to the hotel, ~10 min.) Taxi fares are not included in the day's cost estimate." },
        { kind: "hotel", name: "Midday rest at the hotel — Kyoto Four Sisters Residence", photoUrl:PHOTOS.kyotohotel, note: "Replaces Nijo Castle. You've been up since ~05:30, and tonight is the Eikando queue + dinner, so this is a proper break: nap, drop Nishiki shopping, and change into warm layers (it's ~8°C after dark at Eikando). Grab hot drinks or snacks at the konbini nearby.", arrive: "13:00", depart: "14:00" },
        { kind: "transit", icon: "🚕", dur: "~15–20 min", cost: "Taxi — not in estimate", mode: "Taxi hotel → Shimogamo Shrine (下鴨神社), south entrance of Tadasu no Mori", note: "2 taxis ~¥1,500 each, or 1 large taxi ~¥2,500. Ask the driver for 'Shimogamo-jinja, Tadasu no Mori' so you're dropped at the south end of the forest path. Public-transport option (~35 min, ~¥480): walk to Nijojo-mae → Tozai Line → Sanjo-Keihan → Keihan Line → Demachiyanagi (terminus) → ~5 min walk. Taxi fares are not included in the day's cost estimate." },
        { kind: "spot", name: "Shimogamo Shrine & Tadasu no Mori (下鴨神社 · 糺の森)", note: "UNESCO site and one of Kyoto's oldest shrines (older than the city itself). The approach is Tadasu no Mori, an ancient forest of zelkova and hackberry trees with streams beside a wide, flat gravel path (~500 m), with no steps. Its autumn colour usually comes late, at the end of Nov to early Dec, so it should look good today. At the end is the vermilion Romon gate and the main shrine. Inside the grounds, look for the Aioi-sha with its 'married' twin trees, and the Kawai Shrine (河合神社) near the entrance, known for beauty charms shaped like hand mirrors. The Kamo Mitarashi Chaya teahouse near the shrine is said to be where mitarashi dango was invented, if you want a snack.", arrive: "14:20", depart: "15:00", glyph: G.shrine,
          chips: [{ t: "Free", k: "free" }, { t: "06:30–17:00", k: "time" }, { t: "Flat gravel path", k: "tip" }, { t: "UNESCO", k: "tip" }] },
        { kind: "transit", icon: "🚆", dur: "~30 min", cost: "~¥440", mode: "Walk ~8 min south to Demachiyanagi Stn → Keihan Line → Sanjo (Keihan) → Tozai Line → Keage", note: "Demachiyanagi is the Keihan terminus at the bottom of the forest, so everyone gets a seat. Sanjo → Keage on the Tozai Line is 3 stops. Exit Keage Stn by exit 1 for the Incline / Nejiri-manpo tunnel (2 min). (🚕 2 taxis ~¥1,800 each, ~20 min.) Taxi fares are not included in the day's cost estimate." },
        { kind: "spot", name: "Keage Incline & Nejiri-manpo tunnel (蹴上インクライン)", photoUrl:PHOTOS.keageincline, note: "Right outside Keage Stn: a disused 1890s boat railway, now a tree-lined slope you can walk along the old tracks. It's a favourite photo spot. The brick 'twisted' Nejiri-manpo tunnel underneath leads toward Nanzen-ji.", arrive: "15:30", depart: "15:45", glyph: G.bridge,
          chips: [{ t: "Free", k: "free" }, { t: "Photo spot", k: "tip" }] },
        { kind: "spot", name: "Suirokaku Aqueduct at Nanzen-ji (水路閣)", photoUrl:PHOTOS.suirokaku, note: "~10 min walk from the Incline via the Nejiri-manpo tunnel and Nanzen-ji's Sanmon gate. Just a quick photo walk, not a full temple visit. The red-brick Roman-style aqueduct runs through Nanzen-ji's grounds among the maples, and the giant Sanmon gate is on the way. The grounds are free. Climb the Sanmon (~¥600) only if you want the view.", arrive: "15:55", depart: "16:20", glyph: G.bridge,
          chips: [{ t: "Free", k: "free" }, { t: "Sanmon optional ~¥600", k: "ticket" }] },
        { kind: "food", icon: "☕", name: "Blue Bottle Coffee Kyoto (café break)", photoUrl:PHOTOS.bluebottle, note: "A beautifully restored machiya café with a courtyard, 3 min from Nanzen-ji. Sit down, warm up and rest your legs with coffee and a pastry for ~30 min before the Eikando queue (Eikando's gate is ~8–10 min walk north). Toilets are here, so use them before queuing.", time: "16:25" },
        { kind: "spot", name: "Eikando Temple — Night Illumination", photoUrl:PHOTOS.eikando, note: "Kyoto's most famous autumn temple. 2026 light-up runs 20 Nov – 6 Dec, 17:30–20:30 (gate closes 21:00). Daytime visitors are cleared after 16:00 and it's a separate ¥1,000 ticket, so queue from ~17:00. Don't miss the pond reflection and the Tahoto pagoda view. Bring a warm layer; it drops to ~8°C after dark.", arrive: "17:00", depart: "19:30", glyph: G.leaf,
          chips: [{ t: "Night ¥1,000", k: "ticket" }, { t: "17:30–20:30", k: "time" }, { t: "Queue by 17:00", k: "tip" }] },
        { kind: "transit", icon: "🚇", dur: "~15–20 min walk + 8 min ride", cost: "~¥260", mode: "Walk ~15–20 min back to Keage Stn → Tozai Line → Kyoto-Shiyakusho-mae (for Pontocho)", note: "From Kyoto-Shiyakusho-mae it's ~10 min walk to the north end of Pontocho. (🚕 Recommended after the cold Eikando queue: 2 taxis ~¥1,500 each, or 1 large taxi ~¥2,500, straight to Pontocho from the road outside Eikando.)" },
        { kind: "food", icon: "🏮", name: "Dinner — Pontocho Alley", note: "A narrow, lantern-lit lane along the Kamo river with yakitori, obanzai (Kyoto home cooking) and izakaya. Most places post menus outside. It's ~10 min from Kyoto-Shiyakusho-mae Stn.", time: "20:00" },
        { kind: "transit", icon: "🚇", dur: "~10 min walk + 5 min ride + 11 min walk", cost: "~¥220", mode: "Walk to Kyoto-Shiyakusho-mae → Tozai Line 2 stops → Nijojo-mae → walk to hotel", note: "Pontocho → hotel is ~37 min on foot, too far after this day. (🚕 Easiest: 2 taxis ~¥1,500 each, or 1 large taxi ~¥2,500, from Kiyamachi / Kawaramachi-dori.)" },
      ],
    },

    // =========================================================
    // DAY 3 · Mon 30 Nov · ARASHIYAMA → HOTEL REST → GION → KIYOMIZU NIGHT
    // =========================================================
    { n: 3, date: "Mon, Nov 30", short: "Nov 30",
      title: "Arashiyama & Kiyomizu-dera at Night",
      cities: ["Arashiyama", "Kyoto"], tentative: false,
      blurb: "Paced for the group: a compact loop with ~4 km less walking than the original plan and a proper rest before the evening. The bamboo forest before 8am while it's empty, then Tenryu-ji's garden right at 08:30 opening through its north gate (which opens onto the bamboo path), before the crowds. Up to the Kameyama gorge viewpoint, a seated matcha break at Okochi Sanso, and ONE Sagano maple temple (Jojakko-ji), with similar temples dropped to keep it easy. Then lunch on the main street, the Kimono Forest with a hot-spring foot bath to rest your feet, and Togetsukyo. Then back to the hotel for a 75-min rest. Evening in Gion as the lanterns come on, then Kiyomizu-dera's final night of illumination. No Sagano train (sold out), so take the regular JR line. ☀ WEATHER: sunny and dry (~7–16°C), the best day of the week for the most outdoor-heavy day. Arashiyama's peak was forecast around 24 Nov, so expect full colour with some leaves falling (fallen leaves make Jojakko-ji's moss and steps look their best now). It's a Monday, so crowds are lighter than the weekend. ⚠ 30 Nov is the LAST night of Kiyomizu's 2026 night viewing (21–30 Nov), so expect queues.",
      items: [
        { kind: "transit", icon: "🚆", dur: "~11 min walk + ~25 min ride + 12 min walk", cost: "~¥420", mode: "Walk to Nijojo-mae → Tozai Line 1 stop → Nijo → JR Sagano Line → Saga-Arashiyama → walk to Nonomiya", note: "Leave the hotel by 06:50. At Nijo, transfer from the subway to JR (same station building). JR Sagano Line trains run every ~15 min, and it's ~11 min to Saga-Arashiyama, then a flat ~12 min walk to Nonomiya. (🚕 2 taxis ~¥4,500 each, or 1 large taxi ~¥7,000. It saves ~30 min and drops you at the bamboo path.)" },
        { kind: "spot", name: "Nonomiya Shrine", photoUrl:PHOTOS.nonomiya, note: "A tiny moss-and-bamboo shrine at the start of the bamboo path, with a rare black (unpainted) torii gate. It's a 5-min stop on the way in.", arrive: "07:40", depart: "07:50", glyph: G.shrine,
          chips: [{ t: "Free", k: "free" }] },
        { kind: "spot", name: "Arashiyama Bamboo Forest", photoUrl:PHOTOS.bamboo, note: "Before 08:00 it's calm and quiet. By 10:00 it's shoulder-to-shoulder. Walk slowly up the path. Tenryu-ji's NORTH GATE is on your left about halfway along, so stop there at 08:30.", arrive: "07:50", depart: "08:25", glyph: G.bamboo,
          chips: [{ t: "Free · 24 hrs", k: "free" }, { t: "Before 8am", k: "tip" }, { t: "Flat path", k: "tip" }] },
        { kind: "spot", name: "Tenryu-ji — Sogenchi Garden (via north gate, at opening)", photoUrl:PHOTOS.tenryu, note: "UNESCO Zen temple. Moved to the morning: enter through the north gate (北門) straight from the bamboo path at 08:30 opening, when the garden is calm and the morning light is on the pond. Walk down through the hillside garden to the Sogenchi pond, where the Arashiyama mountains in autumn colour form the 'borrowed scenery'. Benches by the pond are a good place to sit. Then exit back out the same north gate onto the bamboo path. Tickets are sold at the north gate.", arrive: "08:30", depart: "09:25", glyph: G.temple,
          chips: [{ t: "Garden ~¥500", k: "ticket" }, { t: "+¥300 buildings", k: "ticket" }, { t: "Opens 08:30", k: "time" }, { t: "Use the north gate", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~10 min", cost: "Free", mode: "Walk up the rest of the bamboo path → into Kameyama Park → viewpoint (gentle slope, then gravel path with steps)", note: "" },
        { kind: "spot", name: "Arashiyama Park (Kameyama) Viewpoint", photoUrl:PHOTOS.arashiyamaview, note: "From the top of the bamboo path, follow the signs into Kameyama Park (亀山公園). From Tenryu-ji's north gate it's ~10 min, the last part up a gravel path with some steps, to the lookout over the Hozu river gorge, with maple-covered mountains all around. You may spot the Sagano train or the river boats below. Anyone who'd rather not climb can wait at the Okochi Sanso entrance (~8 min walk from the viewpoint), where the group meets up.", arrive: "09:35", depart: "09:55", glyph: G.view,
          chips: [{ t: "Free", k: "free" }, { t: "~10 min uphill, optional", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~8–10 min", cost: "Free", mode: "Walk back down through Kameyama Park to the Okochi Sanso gate", note: "" },
        { kind: "spot", name: "Okochi Sanso Garden (matcha rest)", photoUrl:PHOTOS.okochisanso, note: "Former villa of a silent-film star: a hilltop stroll garden with views to Kyoto and Mt Hiei. Ticket includes a matcha + sweet in the tea house, so it's a sit-down rest right after the viewpoint climb. The garden path has some slopes; anyone tired can stay in the tea house area.", arrive: "10:05", depart: "10:55", glyph: G.leaf,
          chips: [{ t: "~¥1,000 incl. matcha", k: "ticket" }, { t: "Opens 09:00", k: "time" }, { t: "Seated tea break", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~8 min", cost: "Free", mode: "Walk north along the flat Ogurayama lane (past the Torokko station & rice fields)", note: "" },
        { kind: "spot", name: "Jojakko-ji Temple (the one Sagano maple temple)", photoUrl:PHOTOS.jojakko, note: "Picked as the best of the Sagano maple temples (Nison-in and Gio-ji were dropped as similar). The whole hillside is covered in maples, and the thatched Niomon gate framed in red is the classic shot. The lower grounds (gate and main hall approach) are the prettiest part and only gently sloped. The climb up to the pagoda has steep stone steps, so it's optional.", arrive: "11:05", depart: "11:45", glyph: G.leaf,
          chips: [{ t: "~¥500", k: "ticket" }, { t: "Pagoda steps optional", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~20 min", cost: "Free", mode: "Walk back (flat) past Nonomiya to the Arashiyama main street (Saga-Tenryuji)", note: "~1.2 km, flat, back the way you came along the lane. (🚕 2 taxis ~¥800 each, or 1 large taxi ~¥1,500. Ask the Jojakko-ji office to call one, ~8 min.) Taxi fares are not included in the day's cost estimate." },
        { kind: "food", icon: "🍜", name: "Lunch — Arashiyama main street", photoUrl:PHOTOS.mainstreet, note: "Yudofu (simmered tofu, a warming Arashiyama speciality), soba, or street snacks along Saga-Tenryuji road. 🛍 SHOP on the main street (Saga-Tenryuji, 嵯峨天龍寺): bamboo crafts (chopsticks, baskets, combs), Kyoto sweets like yatsuhashi (八ツ橋) and warabi-mochi, Arashiyama-only character shops (Miffy Sakura Bakery, Rilakkuma Saryo), and furoshiki cloths and tenugui towels. Shops open ~09:30–17:00.", time: "12:05" },
        { kind: "spot", name: "Togetsukyo Bridge & riverside", photoUrl:PHOTOS.togetsukyo, note: "~4 min south of the main street. Walk across the bridge and along the river with the maple-covered Arashiyama hillside behind it. % Arabica coffee is on the north bank by the bridge (queue moves fast), and there are benches along the river. Optional: small row boats and covered sightseeing boats can be hired by the bridge for a relaxing ~30 min on the river, sitting the whole time (check prices at the pier). Then walk back ~4 min up the main street to Randen Arashiyama Stn for the Kimono Forest and your train.", arrive: "13:15", depart: "14:00", glyph: G.bridge,
          chips: [{ t: "Free", k: "free" }, { t: "River boat optional", k: "tip" }] },
        { kind: "spot", name: "Kimono Forest & station foot bath (Randen Arashiyama Stn)", photoUrl:PHOTOS.kimonoforest, note: "Right on the main street. Not a temple: ~600 glowing pillars wrapped in colourful Kyoto kimono fabric line the tram platform, which makes a lovely photo walk. Inside the station is a hot-spring foot bath (駅の足湯), where you sit and soak tired feet in Arashiyama onsen water. It's perfect for the group after the morning walk, and your train back leaves from this same station. A towel is included in the ticket.", arrive: "14:05", depart: "14:40", glyph: G.street,
          chips: [{ t: "Kimono Forest free", k: "free" }, { t: "Foot bath ~¥250 incl. towel", k: "ticket" }, { t: "Sit & rest", k: "tip" }] },
        { kind: "transit", icon: "🚋", dur: "~25 min ride + 11 min walk", cost: "~¥510", mode: "Randen tram Arashiyama → Randen-Tenjingawa → Tozai Line (Uzumasa-Tenjingawa) → Nijojo-mae (3 stops) → walk to hotel", note: "The Randen tram leaves from the Kimono Forest station (~every 10 min, ~13 min). At Randen-Tenjingawa, the subway is directly below (Uzumasa-Tenjingawa), and it's 3 stops to Nijojo-mae, then ~11 min walk. (Hankyu goes to Karasuma, which is ~25–30 min on foot from this hotel, so avoid it.) (🚕 2 taxis ~¥4,000 each, ~25 min door to door.)" },
        { kind: "hotel", name: "Rest at the hotel — Kyoto Four Sisters Residence", photoUrl:PHOTOS.kyotohotel, note: "~65 minutes to rest your legs, drop shopping and change into warm layers for tonight (it's ~8°C after dark at Kiyomizu). It's also a good time to hand suitcases to the front desk if you're forwarding them to Osaka by Yamato takkyubin (ask before ~18:00, see Day 4).", arrive: "15:20", depart: "16:25" },
        { kind: "transit", icon: "🚇", dur: "~11 min walk + 8 min ride + 10 min walk", cost: "~¥260", mode: "Walk to Nijojo-mae → Tozai Line → Sanjo-Keihan (3 stops) → walk along the Shirakawa canal to Tatsumi bridge", note: "From Sanjo-Keihan it's a pleasant ~10 min walk south along the Shirakawa canal into Gion. (🚕 Easier: 2 taxis ~¥1,800 each, or 1 large taxi ~¥3,000, straight to Shirakawa / Hanamikoji, ~15 min.)" },
        { kind: "spot", name: "Gion — Hanamikoji & Shirakawa", note: "Sunset is ~16:45, so you'll arrive just after, as the lanterns come on. That's the best time. Walk the stone-paved Shirakawa canal (Tatsumi bridge) and down Hanamikoji. You may see geiko heading to appointments. Do NOT follow or photograph them up close, and don't enter private alleys (fines apply). 🛍 SHOP on Shijo-dori in Gion (most shops close ~19:00–20:00): Yojiya (よーじや), famous for its oil-blotting papers and face skincare; Gion Tsujiri (祇園辻利), a matcha shop with tea, matcha sweets and gift tins; Kazurasei (かづら清), camellia-oil hair care and boxwood combs.", arrive: "17:00", depart: "17:35", glyph: G.street,
          chips: [{ t: "Free", k: "free" }, { t: "Lanterns at dusk", k: "tip" }] },
        { kind: "spot", name: "Yasaka Shrine (evening)", photoUrl:PHOTOS.yasaka, note: "Lanterns lit at night, at the east end of Shijo-dori on the way up to Kiyomizu. A quick 5-min look.", arrive: "17:35", depart: "17:45", glyph: G.shrine,
          chips: [{ t: "Free · 24 hrs", k: "free" }] },
        { kind: "transit", icon: "🚶", dur: "~20–25 min uphill", cost: "Free", mode: "Walk up from Yasaka Shrine via Nene-no-michi, Ninenzaka & Sannenzaka to Kiyomizu-dera (lanterns lit)", note: "Stone steps and slopes all the way up. (🚕 Recommended for the group after a full day: taxi from Higashioji-dori by Yasaka Shrine to Gojozaka / Kiyomizu-michi, 2 taxis ~¥800 each or 1 large taxi ~¥1,500, then ~10 min up Kiyomizu-zaka.) Taxi fares are not included in the day's cost estimate." },
        { kind: "spot", name: "Kiyomizu-dera — Autumn Night Viewing", photoUrl:PHOTOS.kiyomizu, note: "Stage lit up above a sea of maples, plus the blue searchlight. 2026 night viewing runs 21–30 Nov until 21:30 (last entry 21:00), and tonight is the FINAL night. No reservation is needed, but queues on the closing night can be 30–60 min. Bring warm layers for the wait. Clear skies tonight mean a cold, crisp view (~8°C). 🛍 On the walk up, many Kiyomizu-zaka shops stay open later during the night-viewing season. This is your chance for Kiyomizu-yaki ceramics (cups, small plates), Kyoto sweets (Otabe / Shogoin yatsuhashi, 聖護院八ッ橋) and omamori charms.", arrive: "18:00", depart: "19:30", glyph: G.temple,
          chips: [{ t: "~¥500", k: "ticket" }, { t: "to 21:30 · L.E. 21:00", k: "time" }, { t: "Final night!", k: "tip" }] },
        { kind: "transit", icon: "🚌", dur: "~30 min", cost: "~¥230", mode: "Walk down to Kiyomizu-michi → City Bus 207 → Shijo-Kawaramachi (dinner & shopping)", note: "Bus 207 runs Kiyomizu-michi → Gion → Shijo-Kawaramachi (~15 min). Buses are packed after the light-up. If the queue is too long, walk ~20 min downhill via Matsubara-dori to Shijo-Kawaramachi. (🚕 Recommended tonight: 2 taxis ~¥3,000 total, or 1 large taxi ~¥2,500–3,000, from Higashioji-dori / Gojozaka.)" },
        { kind: "food", icon: "🍛", name: "Dinner — Shijo-Kawaramachi", note: "Your last Kyoto dinner. Easy options near the bus stop: Gyukatsu Kyoto Katsugyu (beef cutlet), the Takashimaya / Kawaramachi OPA restaurant floors, or Kyoto ramen (Ippudo, Kyoto Gogyo burnt-miso ramen). Most last orders are ~21:00.", time: "19:50" },
        { kind: "spot", name: "Shopping — Shinkyogoku & Teramachi arcades + Don Quijote (Kyoto night shopping)", note: "Two parallel covered shopping streets right off Shijo-Kawaramachi, so it's dry and flat, which is good for tired legs. 🛍 What to buy here: drugstores (Matsumoto Kiyoshi, Daikoku Drug, Kokumin) for skincare and medicine (Eve, Lulurun masks, Biore sunscreen, salonpas), Kyoto souvenir shops (yatsuhashi, matcha KitKat, Kyoto-only snacks), and 100-yen stores. Don Quijote Shijo-Kawaramachi is open late for snacks, cosmetics and souvenirs in bulk. Most arcade shops close ~21:00. Finish at the north (Sanjo) end of the arcades, which is closest to the subway home. Skip this if everyone's tired, since there's more shopping in Osaka.", arrive: "20:45", depart: "21:30", glyph: G.shop,
          chips: [{ t: "Free", k: "free" }, { t: "Arcade shops till ~21:00", k: "time" }, { t: "Optional", k: "tip" }] },
        { kind: "transit", icon: "🚇", dur: "~5 min walk + 5 min ride + 11 min walk", cost: "~¥220", mode: "Walk from the arcades' north end to Kyoto-Shiyakusho-mae → Tozai Line 2 stops → Nijojo-mae → walk to hotel", note: "The hotel is ~30 min on foot from Kawaramachi, too far at this hour with shopping bags. (🚕 Recommended: 2 taxis ~¥1,500 each, or 1 large taxi ~¥2,500, from Kawaramachi-dori.)" },
      ],
    },

    // =========================================================
    // DAY 4 · Tue 1 Dec · FUSHIMI INARI · TOFUKU-JI → OSAKA
    // =========================================================
    { n: 4, date: "Tue, Dec 1", short: "Dec 1", isMove: true,
      title: "Fushimi Inari & Tofuku-ji → Osaka Castle, Midosuji Lights & Dotonbori",
      cities: ["Kyoto", "Osaka"], tentative: false,
      blurb: "Check out early and leave the luggage with the Kyoto hotel. Fushimi Inari at 7am and Tofuku-ji at opening, then back to collect the bags and move to Osaka. Drop bags, Osaka Castle in the afternoon (1 stop from the hotel), then walk the Midosuji illumination south into Dotonbori for dinner. ☀ WEATHER: forecast sunny (~6–16°C). Tofuku-ji's autumn opening runs to 6 Dec, with Tsutenkyo opening early at 08:30. Ginkgo around Osaka Castle should be at peak gold (forecast ~30 Nov).",
      items: [
        { kind: "hotel", name: "Check out — leave luggage at Kyoto Four Sisters Residence", photoUrl:PHOTOS.kyotohotel, note: "Confirm the bag-keeping arrangement with the hotel the night before. 💡 Public-transport tip: ask the hotel to send your big suitcases by Yamato 'takkyubin' to Shinkou House UE on 30 Nov (~¥2,000–2,500/bag, arrives the next day). Then you can skip the luggage loop back to the hotel and ride the trains hands-free.", arrive: "06:05", depart: "06:20" },
        { kind: "transit", icon: "🚆", dur: "~40 min", cost: "~¥410", mode: "Walk ~10 min to Marutamachi or Karasuma-Oike → Karasuma Line → Kyoto Stn → JR Nara Line → Inari (2 stops)", note: "Leave the hotel at 06:20. JR Inari Stn is right in front of the shrine's main torii. (🚕 Recommended at this hour: 2 taxis ~¥3,000 each, or 1 large taxi ~¥4,500–5,000, ~20 min door to door.)" },
        { kind: "spot", name: "Fushimi Inari Taisha", photoUrl:PHOTOS.fushimi, note: "Arrive by 07:00 to beat crowds at the Senbon Torii. Walk up to Yotsutsuji intersection (~40 min up) for the city view, then come back down. The full summit loop takes 2–3 hrs.", arrive: "07:00", depart: "09:00", glyph: G.shrine,
          chips: [{ t: "Free · 24 hrs", k: "free" }, { t: "Go before 8am", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "20 min", cost: "Free", mode: "Walk to Tofuku-ji (or JR 1 stop to Tofukuji)" },
        { kind: "spot", name: "Tofuku-ji Temple", photoUrl:PHOTOS.tofuku,note: "One of Kyoto's best maple valleys, seen from Tsutenkyo bridge. Arrive at opening. Photography ON Tsutenkyo bridge is banned in autumn; shoot from Garyoukyo / Engetsukyo bridges instead.", arrive: "09:15", depart: "11:00", glyph: G.leaf,
          chips: [{ t: "Tsutenkyo ~¥1,000", k: "ticket" }, { t: "Hojo garden ~¥500", k: "ticket" }, { t: "Opens ~08:30 in autumn", k: "time" }] },
        { kind: "spot", name: "Komyo-in (NEW)", photoUrl:PHOTOS.komyo, note: "A Tofuku-ji sub-temple 5 min south of the main gate, and a local favourite: the 'Hashin-tei' moss-and-rock garden ringed with maples, viewed from the open tatami hall. It's a fraction of Tofuku-ji's crowds, and admission is a donation box.", arrive: "11:00", depart: "11:25", glyph: G.leaf,
          chips: [{ t: "~¥500 donation", k: "ticket" }, { t: "Hidden gem", k: "tip" }] },
        { kind: "transit", icon: "🚆", dur: "~35 min", cost: "~¥410", mode: "JR Tofukuji → Kyoto Stn (1 stop) → Karasuma Line → Karasuma-Oike or Marutamachi → walk ~10 min to hotel", note: "If you forwarded your luggage, skip the hotel and go straight from Keihan Tofukuji Stn to Kyobashi. (🚕 2 taxis ~¥2,800 each, or 1 large taxi ~¥4,000–4,500, ~20 min.)" },
        { kind: "hotel", name: "Collect luggage — Kyoto Four Sisters Residence", photoUrl:PHOTOS.kyotohotel, arrive: "12:00", depart: "12:10" },
        { kind: "transit", icon: "🚆", dur: "~85 min", cost: "~¥860", mode: "Walk to Nijojo-mae (11 min) → Tozai Line → Sanjo-Keihan (3 stops) → Keihan Limited Express → Kyobashi → JR Loop → Tsuruhashi (4 stops)", note: "Keihan Limited Express (特急) Sanjo → Kyobashi is ~45 min, no reservation needed. Use the lifts at each station with luggage. With suitcases, the 11-min walk to the station is the hard part: get a taxi from the hotel to Sanjo-Keihan (2 taxis ~¥1,500 each), then the train. (🚕 Or book a large van taxi (Jumbo / 9-seater, e.g. MK Taxi or Yasaka Taxi via the hotel) Kyoto hotel → Osaka hotel, ~¥18,000–25,000 total, booked 1–2 days ahead. Unnecessary if you've forwarded the luggage.)" },
        { kind: "hotel", name: "Drop bags — Shinkou House UE", photoUrl:PHOTOS.osakahotel, note: "Nearest station: Tsuruhashi (JR Loop, Kintetsu & Sennichimae Line), ~6–8 min walk. JR Tamatsukuri is ~12–15 min. Every 'Tamatsukuri' JR Loop leg in this plan works the same from Tsuruhashi (the next stop).", arrive: "13:35", depart: "13:50" },
        { kind: "transit", icon: "🚆", dur: "~10 min ride + ~20 min walk", cost: "~¥170", mode: "JR Loop Tsuruhashi → Morinomiya (2 stops) → walk through the park to the Main Tower", note: "From Morinomiya it's ~20 min (1.4 km) on park paths to the Main Tower, with a gentle slope up to the keep. (🚕 2 taxis ~¥1,500 each to the Otemon / Main Tower area.)" },
        { kind: "spot", name: "Osaka Castle Park", photoUrl:PHOTOS.osakacastle, note: "Enter from Osakajokoen Stn via Aoyamon gate, or from Morinomiya via the Tamatsukuri gate. Walk past the huge stone walls and moats. Maples and ginkgo around the moats are usually still colourful in early Dec. The park is free.", arrive: "14:15", depart: "14:30", glyph: G.castle,
          chips: [{ t: "Park free", k: "free" }] },
        { kind: "spot", name: "Osaka Castle Main Tower (大阪城天守閣)", photoUrl:PHOTOS.osakacastle, note: "The iconic 8-storey tower with gold-leaf tigers on the roof. Inside is a museum of Toyotomi Hideyoshi and the castle's history (floors 1–7, with a full-scale replica of the golden tea room and a samurai-armour photo spot). The 8F open-air observation deck gives a 360° view over the park's autumn colour and the Osaka skyline. Take the lift up (the queue can be ~20 min), then walk down floor by floor. Buy tickets at the machines to skip the counter queue.", arrive: "14:30", depart: "15:45", glyph: G.castle,
          chips: [{ t: "~¥1,200", k: "ticket" }, { t: "09:00–17:00 · L.E. 16:30", k: "time" }, { t: "8F observation deck", k: "tip" }] },
        { kind: "spot", name: "Nishinomaru Garden (NEW)", photoUrl:PHOTOS.nishinomaru, note: "~12 min walk from the Main Tower. Lawn garden inside the castle's west bailey, with the best ground-level view of the main tower framed by autumn trees. Exit through the Otemon gate past the ginkgo-lined outer moat to Tanimachi 4-chome Stn.", arrive: "15:55", depart: "16:30", glyph: G.leaf,
          chips: [{ t: "~¥200", k: "ticket" }, { t: "Closes ~17:00", k: "time" }] },
        { kind: "transit", icon: "🚆", dur: "~20 min", cost: "~¥190", mode: "Walk 10 min out via Otemon gate → Tanimachi 4-chome Stn → Chuo Line → Hommachi (2 stops)", note: "Nishinomaru Garden is on the WEST side of the castle, so exit via the Otemon gate to Tanimachi 4-chome (not Morinomiya, which is 20+ min away on the east side). At Hommachi, take the Midosuji exits and walk south along the lights." },
        { kind: "spot", name: "Midosuji Illumination (Osaka Festival of Light)", photoUrl:PHOTOS.midosuji, note: "~4km of lit-up ginkgo trees along Osaka's main boulevard (Umeda → Namba). Walk south from Hommachi via Shinsaibashi — about 2km — and it drops you straight into Dotonbori. Walk only Hommachi → Shinsaibashi (~1km, 15 min) and stop at Daimaru.", arrive: "17:00", depart: "17:30", glyph: G.view,
          chips: [{ t: "Free", k: "free" }, { t: "~17:00–25:00", k: "time" }, { t: "Until Dec 31", k: "tip" }] },
        { kind: "spot", name: "Shopping — Daimaru Shinsaibashi (大丸心斎橋店)", photoUrl:PHOTOS.daimaru, note: "A beautiful 100-year-old department store right on Midosuji at Shinsaibashi Stn, with a tax-free counter. 🛍 B1–B2 depachika food hall: Osaka sweets and gift boxes, plus Osaka-only snacks. Upper floors: Japanese cosmetics (Shiseido, SK-II, Cle de Peau), bags and Japanese brands. 9F has the Pokémon Center OSAKA DX & Pokémon Café, the biggest Pokémon shop in western Japan (great for grandchildren's gifts). Open 10:00–20:00.", arrive: "17:30", depart: "18:30", glyph: G.shop,
          chips: [{ t: "Tax-free counter", k: "tip" }, { t: "10:00–20:00", k: "time" }, { t: "Pokémon Center DX 9F", k: "tip" }] },
        { kind: "spot", name: "Shopping — Shinsaibashi-suji arcade (心斎橋筋商店街)", photoUrl:PHOTOS.shinsaibashi, note: "A 600m covered shopping street running south from Daimaru straight to Dotonbori, so it's flat and dry. 🛍 Big drugstores (Matsumoto Kiyoshi, Kokumin, Sugi, Daikoku: compare prices, they're often cheapest here), Uniqlo & GU flagships, ABC-Mart (Japanese sneakers), Loft-type stationery, and souvenir and snack shops. Most shops are open till ~21:00. You'll come out at Ebisu bridge (Glico sign).", arrive: "18:30", depart: "19:15", glyph: G.shop,
          chips: [{ t: "Free", k: "free" }, { t: "Covered · flat", k: "tip" }, { t: "Drugstores = best prices", k: "tip" }] },
        { kind: "spot", name: "Dotonbori", photoUrl:PHOTOS.dotonbori, note: "Glico sign, Ebisu bridge, takoyaki, kushikatsu. Shinsaibashi shopping street right next to it. Dinner here.", arrive: "19:15", depart: "20:30", glyph: G.street,
          chips: [{ t: "Free", k: "free" }] },
        { kind: "spot", name: "Hozenji Yokocho (NEW)", photoUrl:PHOTOS.hozenji, note: "1 min south of Dotonbori: a lantern-lit, stone-paved alley of tiny restaurants around the moss-covered Mizukake Fudo statue. Splash water on it and make a wish. It's the old-Osaka contrast to the neon, and a good spot for okonomiyaki (e.g. Hozenji Sanpei) or dessert.", arrive: "20:30", depart: "20:50", glyph: G.street,
          chips: [{ t: "Free · 24 hrs", k: "free" }] },
        { kind: "spot", name: "Shopping — Don Quijote Dotonbori (ドン・キホーテ 道頓堀店, optional)", photoUrl:PHOTOS.donquijote, note: "The giant discount store under the yellow Ebisu Tower Ferris wheel, open until late night. 🛍 Best for buying in bulk: Japanese snacks and KitKat flavours, cosmetics and skincare, instant ramen, Japanese whisky, kitchen gadgets, and character goods. A tax-free counter is on site, so bring your passport. It gets very crowded, so set a meeting point.", arrive: "20:50", depart: "21:30", glyph: G.shop,
          chips: [{ t: "Open late", k: "time" }, { t: "Tax-free counter", k: "tip" }, { t: "Snacks in bulk", k: "tip" }] },
        { kind: "transit", icon: "🚆", dur: "~25 min", cost: "~¥240", mode: "Walk 5 min to Nippombashi Stn → Sennichimae Line or Kintetsu → Tsuruhashi (2 stops) → walk ~10 min to hotel", note: "(🚕 Taxi option for 5 pax: a normal taxi fits only 4, so take 2 taxis ~¥4,000 total, or 1 large taxi ~¥3,500 — ~¥2,000 per car.) Taxis queue on Midosuji by Namba / Dotonbori." },
      ],
    },

    // =========================================================
    // DAY 5 · Wed 2 Dec · UJI → NARA → SHINSEKAI → TENSHIBA CHRISTMAS MARKET
    // =========================================================
    { n: 5, date: "Wed, Dec 2", short: "Dec 2",
      title: "Uji (宇治) & Nara → Shinsekai & Tenshiba Christmas Market",
      cities: ["Uji", "Nara", "Osaka"], tentative: false,
      blurb: "Two classic towns in one day, with no backtracking, since the JR Nara Line runs Uji → Nara directly. Morning in Uji, Japan's matcha capital: Byodo-in's Phoenix Hall (the temple on the ¥10 coin) at opening, the matcha street and the river islands. Afternoon in Nara for the deer, Kasuga Taisha and the Great Buddha, ending at Nigatsu-do's balcony for sunset. Then back to Osaka for a kushikatsu dinner in Shinsekai under Tsutenkaku Tower, and a walk through Tennoji Park to the Tenshiba Christmas market. Nara is shortened to its highlights, so Yoshikien, Naramachi and Ukimido are dropped. 🌦 WEATHER: some forecasts show morning rain (~9–17°C), but it's still a week out. Byodo-in is viewed across its pond and the Phoenix Hall tour is indoors, so the Uji morning works in light rain. If heavy rain is forecast the night before, SWAP this day with Day 7 (Minoh).",
      items: [
        { kind: "transit", icon: "🚆", dur: "~75 min", cost: "~¥700", mode: "JR Loop Tamatsukuri → Kyobashi (3 stops) → Keihan Limited Express (特急) → Chushojima → Keihan Uji Line (platform 3/4) → Uji", note: "Leave the hotel by ~07:10. The Limited Express takes ~30 min Kyobashi → Chushojima, then the Uji Line local ~15 min to the last stop, Uji. Keihan-Uji Stn is right by the river, 10 min walk to Byodo-in." },
        // ── UJI (宇治) ──────────────────────────────────────
        { kind: "transit", icon: "🚶", dur: "~10 min", cost: "Free", mode: "Keihan-Uji Stn → cross Uji Bridge (宇治橋) → Byodo-in Omotesando → Byodo-in entrance", note: "~700 m, flat. At the west end of Uji Bridge is the statue of Murasaki Shikibu, who wrote The Tale of Genji (its last chapters are set in Uji). Most Omotesando shops are still shut this early, so you'll come back through them after the temple." },
        { kind: "spot", name: "Byodo-in — Pond Garden & Phoenix Hall view (平等院)", photoUrl:PHOTOS.byodo, note: "UNESCO site and the temple on the ¥10 coin: a 1053 AD Amida hall with two bronze phoenixes on the roof, reflected in the Aji-ike pond. Arrive at opening, when the pond is still and almost empty. That's the best light for the classic reflection photo, taken from across the pond facing the hall (the same angle as the coin). Walk the flat gravel path round the pond; a few late maples may still have colour. In light rain the paths are fine, but the small bridges get slippery.", arrive: "08:30", depart: "09:05", glyph: G.temple,
          chips: [{ t: "Garden+museum ~¥700", k: "ticket" }, { t: "Opens 08:30", k: "time" }, { t: "Flat paths", k: "tip" }] },
        { kind: "spot", name: "Phoenix Hall interior — timed tour (鳳凰堂内部拝観)", photoUrl:PHOTOS.byodo, note: "A separate ticket sold at the small reception beside the Phoenix Hall from ~09:10, first come first served (it can sell out on busy days, so go straight there at 09:10). Groups of ~50 go in every 20 min from ~09:30. Inside: the gilded Amida Buddha carved by Jocho (1053) and the wall panels of 52 bodhisattvas riding clouds and playing music. The talk is in Japanese, but the hall speaks for itself. No photos inside. If your slot is later (e.g. 10:10), do the museum first while you wait.", arrive: "09:10", depart: "09:50", glyph: G.temple,
          chips: [{ t: "+¥300", k: "ticket" }, { t: "Tickets from ~09:10", k: "time" }, { t: "Every 20 min", k: "tip" }, { t: "No photos inside", k: "tip" }] },
        { kind: "spot", name: "Hoshokan Museum (鳳翔館)",  photoUrl:PHOTOS.byodo, note: "Included in the garden ticket. A modern museum built mostly underground, so it's flat, warm and dry, with benches: a good rest stop. It holds the ORIGINAL bronze phoenixes from the roof (National Treasures; the ones on the roof now are copies), 26 of the 52 cloud-riding bodhisattvas up close, and the temple's Heian-era bell. ~20 min is enough.", arrive: "09:50", depart: "10:10", glyph: G.temple,
          chips: [{ t: "Included", k: "free" }, { t: "Benches · rest stop", k: "tip" }, { t: "☔ Indoors", k: "tip" }] },
        { kind: "spot", name: "Byodo-in Omotesando — matcha street", photoUrl:PHOTOS.ujiomote,  note: "The tea-shop street leading to the temple gate, now open. Try matcha soft-serve, matcha dango and Uji tea tastings. Nakamura Tokichi's Byodo-in branch and Ito Kyuemon are the famous names. 🛍 BUY: Uji matcha and gyokuro tea (Ito Kyuemon 伊藤久右衛門, Nakamura Tokichi 中村藤吉, Masuda Tea). Ask for the travel-size or vacuum-packed tins, which travel well. Also matcha chocolates and matcha warabi-mochi gift boxes. Uji tea is cheaper and fresher here than in Osaka.", arrive: "10:10", depart: "10:35", glyph: G.shop,
          chips: [{ t: "Free", k: "free" }, { t: "Matcha soft-serve ~¥500", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~8 min", cost: "Free", mode: "Walk the riverside path south of Byodo-in → small bridge onto Tachibana Island", note: "~500 m along the river, flat. The bridges to the islands have a gentle hump." },
        { kind: "spot", name: "Tachibana Island & Ukishima 13-storey Pagoda (橘島 · 浮島十三重石塔)", photoUrl:PHOTOS.tachibana, note: "Small islands in the middle of the Uji River, joined by bridges, with open river views and benches. The 15 m stone pagoda here is the tallest stone pagoda in Japan (first built 1286). Then cross the red Asagiri bridge (朝霧橋) to the east bank. At its far end is a statue of two Tale of Genji characters in a small boat, a popular photo spot.", arrive: "10:45", depart: "10:55", glyph: G.bridge,
          chips: [{ t: "Free", k: "free" }, { t: "Photo spot", k: "tip" }] },
        { kind: "spot", name: "Kotozaka slope to Koshoji (琴坂 · 興聖寺) — OPTIONAL", photoUrl:PHOTOS.kotozoka, note: "Only if the group still has energy and lunch isn't urgent. ~5 min south along the east bank from the Asagiri bridge. Kotozaka is a 200 m lane rising gently to Koshoji temple's gate, lined with maples with a stream beside it, and it may still have late colour on 2 Dec. Just walk the bottom part for photos and turn back; no need to climb to the temple. Rainy alternative: the Tale of Genji Museum (~¥600, indoors) is ~5 min away.", arrive: "10:55", depart: "11:10", glyph: G.leaf,
          chips: [{ t: "Optional", k: "tip" }, { t: "Free", k: "free" }, { t: "Gentle slope", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~17–20 min", cost: "Free", mode: "Walk north along the east bank → back across Uji Bridge (宇治橋) → Nakamura Tokichi Honten, beside JR Uji Stn", note: "~1.3 km, flat. The Honten is 2 min from JR Uji Stn, so lunch here sets you up for the train. (🚕 Taxis wait at Keihan-Uji Stn on the east bank, ~¥800 to JR Uji, if legs are tired.)" },
        { kind: "food", icon: "🍵", name: "Lunch — matcha soba & tea sweets", note: "Matcha soba is the local dish, and parfaits are the dessert. Nakamura Tokichi Honten (by JR Uji Stn) is the most famous. It opens 10:00 and the queue builds fast, so if the wait is over ~30 min, eat at one of the smaller tea shops near JR Uji or on the Omotesando instead. Alternative: a proper matcha + sweet tea ceremony at the city-run Taiho-an tea house (~¥1,000).", time: "11:30" },

        // ── NARA (奈良) ─────────────────────────────────────
        { kind: "transit", icon: "🚆", dur: "~30 min", cost: "~¥510", mode: "JR Uji → JR Nara (Nara Line, Miyakoji Rapid みやこ路快速)", note: "Aim for the ~12:30 train, arriving ~13:00. The Miyakoji Rapid is the fast one; the local takes ~45 min, so check the departure board. Use the toilets at JR Nara Stn before heading out." },
        { kind: "transit", icon: "🚌", dur: "~5 min ride", cost: "~¥250", mode: "JR Nara east exit → Nara City Loop bus → 'Kencho-mae' (県庁前) → 3 min walk to Kofuku-ji", note: "Saves the group a ~1.4 km (~25 min) walk along Sanjo-dori. (🚕 2 taxis ~¥800 each, or 1 large taxi ~¥1,500, from the east exit taxi rank.)" },
        { kind: "spot", name: "Kofuku-ji Temple (興福寺)", photoUrl:PHOTOS.kofukuji, note: "Founded 710, when Nara was Japan's capital. The 50 m Five-storey Pagoda is under a major restoration (planned to ~2031), so it may be wrapped in scaffolding. Still worth seeing: the bright red Central Golden Hall (rebuilt 2018) and the Eastern Golden Hall. Grounds are free and flat. Optional: the National Treasure Museum (国宝館, ~¥700, ~30 min) has the famous three-faced Ashura statue. Only do it if you're happy to cut Kasuga Taisha short.", arrive: "13:20", depart: "13:40", glyph: G.temple,
          chips: [{ t: "Grounds free", k: "free" }, { t: "Museum ~¥700 (opt.)", k: "ticket" }, { t: "Flat", k: "tip" }] },
        { kind: "spot", name: "Nara Park — feeding the deer (奈良公園)", photoUrl:PHOTOS.narapark, note: "~1,300 wild deer roam the park, sacred messengers of Kasuga Taisha. Buy shika senbei (deer crackers, ~¥200) from the stalls. Bow and many deer bow back! Once they see crackers they crowd round and can nudge or nip, so hold the bundle behind your back, give one at a time, and show empty palms when you're done. Never feed them other food. Keep paper maps, tickets and bags closed, because deer will eat them. 👵 For the elderly: stand with steady footing and let one person hand out the crackers. Avoid the big males, which can push hard. The open lawn of Tobihino (飛火野) on the way to Kasuga is the calmest spot.", arrive: "13:40", depart: "14:05", glyph: G.deer,
          chips: [{ t: "Park free", k: "free" }, { t: "Deer crackers ~¥200", k: "ticket" }, { t: "Watch footing", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~25 min, gently uphill", cost: "Free", mode: "Walk east past Tobihino lawn → up the lantern-lined Kasuga Omotesando (参道) to Kasuga Taisha", note: "~1.7 km on a wide gravel path through the forest, getting gently steeper near the shrine. There are benches along the way, so take it slow. Low-walking option: bus from 'Kencho-mae' to 'Kasuga Taisha Honden' (春日大社本殿, ~10 min, ~¥250), which drops you near the shrine." },
        { kind: "spot", name: "Kasuga Taisha (春日大社)", photoUrl:PHOTOS.kasuga, note: "Nara's great shrine, founded 768. The forest approach is lined with moss-covered stone lanterns, and bronze lanterns hang all along the vermilion corridors: ~3,000 in total. The grounds up to the main gate are free. The paid inner area (特別参拝, ~¥700) takes you into the corridors by the main sanctuary and is worth it. Don't miss the Fujinami-no-ya (藤浪之屋), a dark hall that shows the lanterns all lit, as they are only at the two lantern festivals each year. The deer-shaped omikuji (鹿みくじ) make a cute souvenir. There are a few gentle steps around the shrine.", arrive: "14:30", depart: "15:00", glyph: G.shrine,
          chips: [{ t: "Grounds free", k: "free" }, { t: "Inner area ~¥700", k: "ticket" }, { t: "A few steps", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~20 min", cost: "Free", mode: "Walk back down and north through the park to Todai-ji's Nandaimon gate", note: "Mostly flat or downhill. (🚕 Kasuga Taisha → Todai-ji: 2 taxis ~¥1,600, or ask the shrine office to call a large taxi. Few taxis cruise here, so the Nara City Loop bus from 'Kasuga Taisha Honden' to 'Todaiji Daibutsuden' is the other low-walking option.)" },
        { kind: "spot", name: "Todai-ji Nandaimon Gate (東大寺 南大門)", photoUrl:PHOTOS.todaijimain, note: "The Great South Gate, 25 m tall and rebuilt in 1199: Japan's largest temple gate. Inside stand two 8 m wooden guardian kings (Nio), carved in just 69 days by the master sculptors Unkei and Kaikei. Free, and full of deer. From here it's a flat 5 min walk to the Daibutsuden.", arrive: "15:20", depart: "15:25", glyph: G.temple,
          chips: [{ t: "Free", k: "free" }] },
        { kind: "spot", name: "Todai-ji Daibutsuden — Great Buddha Hall (大仏殿)", photoUrl:PHOTOS.todaiji, note: "One of the world's largest wooden buildings, and the 1709 rebuild is still only ~2/3 the size of the original. Inside sits the 15 m bronze Great Buddha (752 AD), flanked by two gilded bodhisattvas. Walk clockwise round him to see the giant guardian statues and a model of the original temple. Behind the Buddha is a pillar with a hole the size of his nostril, and squeezing through is said to bring enlightenment. It's very tight, so it's for kids and slim adults only; the elderly shouldn't attempt it. The floor is flat stone, but there are no seats inside.", arrive: "15:25", depart: "16:05", glyph: G.temple,
          chips: [{ t: "Daibutsuden ~¥800", k: "ticket" }, { t: "08:00–17:00", k: "time" }, { t: "Flat inside", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~12–15 min, uphill", cost: "Free", mode: "Exit the Daibutsuden → north-east up the earthen-walled back lane (二月堂裏参道) → stone steps to Nigatsu-do", note: "⚠ The hardest walk of the day: a steady climb ending in uneven stone steps. Go slowly and rest as needed. If the group is tired, skip Nigatsu-do. The Daibutsuden courtyard is lovely at dusk too, and the bus stop is closer from there." },
        { kind: "spot", name: "Nigatsu-do Hall — sunset (二月堂)", photoUrl:PHOTOS.todaijimain, note: "A hillside hall with a big free wooden balcony looking over Todai-ji's roof and all of Nara city, and the best sunset spot in Nara (~16:45). Every March, giant torches are run along this balcony for the 1,270-year-old Omizutori fire ceremony. The balcony is open 24 hrs. The rest house at the bottom of the steps usually serves free hot tea, which is welcome on a cold evening. On the way down you pass Sangatsu-do (三月堂), Todai-ji's oldest building, which is closed by now; just admire it from outside in the dusk.", arrive: "16:20", depart: "16:55", glyph: G.view,
          chips: [{ t: "Free", k: "free" }, { t: "Sunset ~16:45", k: "tip" }, { t: "⚠ Steps", k: "tip" }] },
        { kind: "transit", icon: "🚌", dur: "~10 min walk + 5 min bus", cost: "~¥250", mode: "Walk ~10 min down to the 'Daibutsuden Kasuga Taisha-mae' bus stop → bus to Kintetsu-Nara Stn → 3 min walk to Nakatanidou", note: "The full walk down to Nakatanidou is ~2.2 km (~30–40 min), too far after sunset for the group, so ride the bus for the flat part. Most buses on this road go to Kintetsu-Nara (check the sign). (🚕 2 taxis ~¥1,000 each, or 1 large taxi ~¥1,500, from the Daibutsuden-mae taxi stand.)" },
        { kind: "food", icon: "🍡", name: "Nakatanidou mochi (on the way to the station)", photoUrl:PHOTOS.mochi, note: "The famous high-speed mochi pounding shop, 5 min from Kintetsu-Nara on Sanjo-dori. Grab a fresh yomogi mochi (~¥200) before the train. 🛍 It's right where Sanjo-dori meets the Higashimuki covered shopping arcade (東向商店街), 5 min to Kintetsu-Nara. Quick souvenir stop: deer-themed goods and deer cookies (shika senbei-shaped biscuits), Nara-zuke pickles, kakinoha-zushi gift boxes, and Nara sumi ink and brushes (Kobaien 古梅園).", time: "17:25" },
        { kind: "transit", icon: "🚆", dur: "~50 min", cost: "~¥870", mode: "Kintetsu-Nara → Tsuruhashi (Rapid Express, ~35 min) → JR Loop (outer, via Tennoji) → Shin-Imamiya (4 stops)", note: "Get off at Shin-Imamiya, the stop after Tennoji, for Shinsekai. Too tired? Stop at Tsuruhashi for Korea Town / yakiniku instead." },
        { kind: "spot", name: "Shinsekai & Tsutenkaku Tower — dinner (新世界 · 通天閣)", photoUrl:PHOTOS.shinseikai, note: "3 min walk from Shin-Imamiya Stn east exit. Retro 1950s neon streets with giant pufferfish and kushikatsu signs, which look best after dark. Have dinner here: kushikatsu (deep-fried skewers) is the local dish, e.g. Daruma (だるま) or Yaekatsu (八重勝, often a queue). Rule: no double-dipping in the shared sauce! Most places have table seating, so it's easy for the group. Tsutenkaku observation deck (~¥1,200, optional) is open until 20:00, last entry ~19:30, so go up before dinner if you want it; the street itself is the fun part.", arrive: "18:25", depart: "19:40", glyph: G.street,
          chips: [{ t: "Streets free", k: "free" }, { t: "Tower ~¥1,200 (opt.)", k: "ticket" }, { t: "Kushikatsu dinner", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~10 min", cost: "Free", mode: "Shinsekai → walk east through Tennoji Park → Tenshiba", note: "~700 m, flat and well lit. (🚕 Or 1 stop on the Midosuji Line, Dobutsuen-mae → Tennoji, ¥190.)" },
        { kind: "spot", name: "Christmas Market in Osaka, Tenshiba", photoUrl:PHOTOS.xmasmarket, note: "Tennoji Park 'Tenshiba' & 'Tenshiba i:na', right by Tennoji Station. After dinner: the lights, Christmas stalls, mulled wine and a sweet. Food last order is 20:30, so get drinks/dessert first.", arrive: "19:50", depart: "20:40", glyph: G.street,
          chips: [{ t: "Free entry", k: "free" }, { t: "11:00–21:00", k: "time" }, { t: "L.O. 20:30", k: "tip" }] },
        { kind: "transit", icon: "🚆", dur: "~10 min", cost: "~¥170", mode: "JR Loop Tennoji → Tamatsukuri → hotel" },
      ],
    },

    // =========================================================
    // DAY 6 · Thu 3 Dec · HIMEJI CASTLE → KOBE SANDA PREMIUM OUTLETS → KOBE NIGHT
    // =========================================================
    { n: 6, date: "Thu, Dec 3", short: "Dec 3",
      title: "Himeji Castle (姫路城) → Kobe Sanda Outlet → Chinatown & Harbour Night",
      cities: ["Himeji", "Kobe"], tentative: false,
      blurb: "A cheaper, closer alternative to Amanohashidate & Ine, all on the same JR line and covered by ICOCA, with no reservations needed. Transport is ~¥4,100 total (JR pass + outlet bus). Morning at Himeji Castle, Japan's finest original castle (UNESCO, the 'White Heron'), plus the Kokoen samurai gardens in autumn colour. On the way back, a direct bus from Sannomiya up to Kobe Sanda Premium Outlets, one of Japan's biggest outlet malls, for afternoon shopping, then Kobe's Chinatown and harbour lights at night. (The Nunobiki ropeway Christmas market was dropped to make room. It closes at 17:15 on Thursdays, and you already have the Tenshiba and Umeda Sky Christmas markets.) 🌦 WEATHER: possible morning rain (~9–17°C). Himeji's keep is mostly indoors (6 wooden floors) and the trains are frequent, so this day handles rain well. The outlet is open-air and hilly, so bring umbrellas if it's wet.",
      items: [
        { kind: "transit", icon: "🚆", dur: "~85 min + loop bus / 20 min walk", cost: "~¥2,700 (JR Kansai Area Pass 1-day)", mode: "JR Loop Tamatsukuri → Osaka → JR Special Rapid (新快速) → Himeji", note: "🎫 Use a JR Kansai Area Pass 1-day (~¥2,700, WEST QR version, bought online from JR-West with your passport) instead of ICOCA today. It covers all the JR legs (hotel → Himeji → Kobe → hotel, ~¥3,300 on ICOCA). The pass covers every train you take today, but NOT the Shinki Bus to the outlet (~¥700 each way). Leave the hotel by ~07:20 (Loop ~15 min to Osaka, then Special Rapid ~62 min to Himeji). Sit in the front cars. Special Rapid trains run every 15 min, with no reservation needed (ICOCA is fine). From Himeji Stn, the castle is a straight 15-min walk up Otemae-dori, framed perfectly at the end of the road." },
        { kind: "spot", name: "Himeji Castle (姫路城)", photoUrl:PHOTOS.himeji, note: "UNESCO site and Japan's largest original castle (1609), never destroyed by war or fire. Brilliant white plaster walls and a maze-like approach of gates and defensive walls. Climb the 6 floors of the main keep on steep wooden stairs, with shoes off and bags provided. From Himeji Stn it's ~20–25 min on foot up Otemae-dori. Easier: the Castle Loop Bus (城周辺観光ループバス, ~¥100) from the station's north exit to 'Otemon-mae' (~5 min). Arrive at 09:00 opening, because the keep queue gets long by 10:30. There's late autumn colour around the Nishi-no-maru grounds. Admission rose in March 2026 for non-Himeji residents.", arrive: "09:00", depart: "11:15", glyph: G.castle,
          chips: [{ t: "¥2,500 (non-residents)", k: "ticket" }, { t: "09:00–17:00", k: "time" }, { t: "Arrive at opening", k: "tip" }, { t: "Wear easy-off shoes", k: "tip" }] },
        { kind: "spot", name: "Kokoen Garden (好古園)", photoUrl:PHOTOS.kokoen, note: "~10–15 min walk from the castle keep exit. Right next to the castle's west side: 9 walled Edo-style gardens built on old samurai residences, with ponds, waterfalls, a tea house and a bamboo garden, plus maple colour peaking late Nov – early Dec. Buy the castle + Kokoen combo ticket to save a little.", arrive: "11:20", depart: "12:10", glyph: G.leaf,
          chips: [{ t: "Combo ticket w/ castle", k: "ticket" }, { t: "Autumn colour", k: "tip" }] },
        { kind: "food", icon: "🍢", name: "Lunch — Himeji specialities", note: "Back toward the station (~20 min walk, or the loop bus from 'Otemon-mae'). Try anago-meshi (conger eel rice) or Himeji oden (eaten with a ginger-soy sauce) in the shopping arcades between the castle and the station. Or quick 'ekisoba' (Himeji-style soba noodles) at the station. 🛍 The covered Miyuki-dori arcade (みゆき通り) runs from the station to the castle. Himeji is famous for white leather goods (姫路白なめし革: wallets, coin purses) and castle-themed souvenirs, including Himeji's classic 'Tamatsubaki' (玉椿) sweets.", time: "12:20" },
        { kind: "transit", icon: "🚆", dur: "~40 min", cost: "JR Pass", mode: "JR Special Rapid (新快速) Himeji → Sannomiya (三ノ宮)", note: "Aim for a ~13:00 train from Himeji. No change needed. At Sannomiya, walk ~3 min to the Shinki Bus stop at Sannomiya Bus Terminal (三宮バスターミナル) for the outlet bus." },
        { kind: "transit", icon: "🚌", dur: "~50 min", cost: "~¥700", mode: "Shinki Bus (神姫バス) Sannomiya → Kobe Sanda Premium Outlets (神戸三田プレミアム・アウトレット)", note: "Direct bus, seated the whole way, so it's easy on the legs. NOT covered by the JR pass: pay by ICOCA or cash. A return ticket from Sannomiya is ~¥1,370, a little cheaper than two singles. Buses run about every 30–60 min on weekdays, so check the Shinki Bus timetable the night before and note the last good bus back. (Alternative: JR Takarazuka Line to JR Sanda Stn, then a ~20 min Shinki Bus.)" },
        { kind: "shop", icon: "🛍", name: "Kobe Sanda Premium Outlets (神戸三田プレミアム・アウトレット)", photoUrl:PHOTOS.sandaoutlet, note: "One of Japan's biggest outlet malls, ~200+ shops in a hillside open-air 'American town' layout. Stronger on brands than a typical outlet: luxury and designer (Coach, Michael Kors, Kate Spade, Tory Burch-type bags), sportswear (Nike, adidas, ASICS / Onitsuka Tiger, New Balance, The North Face), Japanese fashion and select shops, kitchenware and homeware. Most shops do tax-free with your passport, and the information centre gives a foreign-visitor coupon book. There's a food court if you want a snack. 👵 It's big and spread over gentle slopes with some steps between zones, so pick the zones you care about and rest at the benches; the information centre may lend wheelchairs and pushchairs. 🧥 It's inland and on a hill, so a few degrees colder than Kobe; bring a warm layer. 🛍 SHOPPING PLAN (~2.5 hrs): 1) Information centre first for the map and coupon book (show your passport). 2) Do the main brands while you're fresh. 3) Split up by interest and meet at the bus stop 10 min before your bus. Lockers are available for shopping bags. 🧾 Ask each shop to process your purchase as tax-free (passport needed).", time: "14:30",
          chips: [{ t: "Free entry", k: "free" }, { t: "Shops 10:00–20:00", k: "time" }, { t: "Tax-free w/ passport", k: "tip" }, { t: "Hilly · some steps", k: "tip" }] },
        { kind: "transit", icon: "🚌", dur: "~50 min + 10 min walk", cost: "~¥700", mode: "Shinki Bus Kobe Sanda Premium Outlets → Sannomiya → walk ~10 min to Nankinmachi", note: "Take a bus at ~17:00 (evening traffic can add 10–15 min). From Sannomiya it's a flat ~10 min walk south-west to Chinatown, or JR 1 stop to Motomachi (covered by the pass)." },
        { kind: "spot", name: "Nankinmachi (Kobe Chinatown)", note: "Street-food dinner: pork buns (Roushouki is famous, ~¥100 each), xiaolongbao and Peking duck wraps. For the splurge, have a Kobe beef DINNER instead, since many teppanyaki places near Sannomiya do sets from ~¥8,000 (reserve ahead), or a cheaper Kobe beef bun/croquette from a street stall. 🛍 Kobe sweets to take home are 5 min away on the Motomachi shopping arcade (元町商店街): Kobe Fugetsudo (神戸風月堂) gaufres in tins, Juchheim baumkuchen (ユーハイム), and Kobe pudding.", arrive: "18:15", depart: "19:15", glyph: G.street,
          chips: [{ t: "Free", k: "free" }, { t: "Pork buns ~¥100", k: "tip" }] },
        { kind: "spot", name: "Meriken Park & Kobe Port Tower", note: "~13–15 min walk south from Nankinmachi. BE KOBE sign and the red Port Tower. It reopened in 2024 after renovation, with a rooftop deck for the night view over the bay (optional, paid).", arrive: "19:30", depart: "20:00", glyph: G.view,
          chips: [{ t: "Park free", k: "free" }, { t: "Tower ~¥1,000", k: "ticket" }] },
        { kind: "spot", name: "Harborland — umie MOSAIC", note: "~15 min walk round the harbour. Waterfront mall with a lit-up Ferris wheel and Christmas decorations, and the best photo spot looking back at Port Tower and the Maritime Museum lit up across the water. JR Kobe Stn is ~10 min walk away (follow the underground passage from umie). 🛍 umie is a big mall (Uniqlo, Muji, Zara, ABC-Mart, a Kobe sweets shop, Kobe Frantz 'magic pot' pudding) shops close ~20:00 (restaurants later), so by now it's mainly for the lights and photos.", arrive: "20:15", depart: "20:45", glyph: G.shop,
          chips: [{ t: "Free", k: "free" }, { t: "Ferris wheel ~¥800", k: "ticket" }] },
        { kind: "transit", icon: "🚆", dur: "~10 min walk + ~50 min", cost: "JR Pass", mode: "Walk ~10 min to JR Kobe Stn → Osaka (Special Rapid ~25 min) → JR Loop → Tsuruhashi", note: "Covered by today's JR Kansai Area Pass." },
      ],
    },

    // =========================================================
    // DAY 7 · Fri 4 Dec · MINOH — KATSUO-JI & FALLS
    // =========================================================
    { n: 7, date: "Fri, Dec 4", short: "Dec 4",
      title: "Katsuo-ji & Minoh Falls",
      cities: ["Minoh", "Osaka"], tentative: false,
      blurb: "Do it top-down: bus up to Katsuo-ji (the 'daruma temple'), a short taxi over to the top of the falls (the only stretch with no public transport), then walk the 2.7km downhill maple trail to Hankyu Minoh station with momiji tempura on the way. 🌥 WEATHER: mostly cloudy, with a little rain possible in the AFTERNOON (~8–15°C). The outdoor part is in the morning, and the afternoon is indoors in Umeda, so the plan already fits. Pack a compact umbrella. Colour in Minoh usually peaks in the second half of Nov, so expect late-season colour with fallen leaves along the trail. ⚠ A Nov 2025 fire at the shops by the falls closed the last ~200m of trail below the basin, with a rough detour. Check osaka-info.jp / the Minoh city site for 2026 access before going.",
      items: [
        { kind: "transit", icon: "🚆", dur: "~50 min", cost: "~¥560", mode: "JR Loop → Osaka → walk to Umeda → Midosuji Line (through-running on Kita-Osaka Kyuko) → Minoh-Kayano (terminus)", note: "Leave the hotel ~07:30. Minoh-Kayano opened in 2024 as the new end of the Midosuji / Kita-Osaka Kyuko line. Stay on the train to the last stop." },
        { kind: "transit", icon: "🚌", dur: "~20 min", cost: "~¥500", mode: "Hankyu Bus #30 (直行) Minoh-Kayano Stn → Katsuoji", note: "The direct Hokusetsu Reien Line #30 runs from the Minoh-Kayano Stn bus terminal to Katsuo-ji. It isn't frequent, so CHECK the timetable on the Hankyu Bus site / Google Maps the night before and aim for a bus arriving ~09:00 (older guides mention #29 from Senri-Chuo, which is no longer the direct route). (🚕 If the timing doesn't work: 2 taxis from the Minoh-Kayano taxi rank ~¥6,000 total, or 1 large taxi ~¥5,000, ~15 min.)" },
        { kind: "spot", name: "Katsuo-ji Temple", photoUrl:PHOTOS.katsuoji, note: "Thousands of red daruma dolls tucked everywhere among the maples. Buy your own small daruma to write a wish.", arrive: "09:00", depart: "10:30", glyph: G.temple,
          chips: [{ t: "~¥500", k: "ticket" }, { t: "Opens 08:00", k: "time" }] },
        { kind: "transit", icon: "🚕", dur: "~15 min", cost: "Taxi — not in estimate", mode: "Taxi Katsuo-ji → Minoh Falls (top) — no public transport on this road", note: "This is the one leg with no bus or train, so a taxi is needed. With 5 people: 2 taxis ~¥3,000 each, or 1 large taxi ~¥5,000. Ask the temple office to call ahead and say 'go-nin' (5 people). Few taxis cruise up here, so book before you finish at the temple. Taxi fares are not included in the day's cost estimate." },
        { kind: "spot", name: "Minoh Falls", photoUrl:PHOTOS.minoh,note: "33m waterfall framed by maples. Peak colour is usually late Nov — early Dec is often still good.", arrive: "10:45", depart: "11:30", glyph: G.falls,
          chips: [{ t: "Free", k: "free" }] },
        { kind: "spot", name: "Minoh Park trail (walk down)", photoUrl:PHOTOS.minoh, note: "~2.7km / 45 min mostly downhill along the river, past Ryuan-ji. Momiji tempura stalls near the bottom. Watch for the wild monkeys — don't show food.", arrive: "11:30", depart: "13:00", glyph: G.leaf,
          chips: [{ t: "Free", k: "free" }, { t: "Try momiji tempura", k: "tip" }] },
        { kind: "food", icon: "🍺", name: "Lunch by Minoh Stn (NEW)", note: "Try the local craft beer Minoh Beer (award-winning; there's a taproom near the station) or a soba/udon shop on the station approach, plus a last bag of momiji tempura to take away. 🛍 Bottles of Minoh Beer and boxes of momiji tempura make good Osaka-area souvenirs.", time: "13:00" },
        { kind: "transit", icon: "🚆", dur: "~30 min", cost: "~¥280", mode: "Hankyu Minoh → Ishibashi-Handai-mae → Osaka-Umeda" },
        { kind: "spot", name: "Tenjinbashisuji Shopping Street & Osaka Tenmangu (NEW · rain-proof)", note: "If the afternoon showers arrive, this is the best spot for them: Japan's longest covered shopping arcade (2.6km, ~600 shops, cheap street food like croquettes and taiyaki), with Osaka Tenmangu shrine at the south end. Subway Tanimachi Line Higashi-Umeda → Minami-Morimachi, 2 stops. 🛍 Locals' prices: drugstores, 100-yen shops, Japanese snacks and dried goods, kitchen knives, and cheap socks and household items. It's much cheaper than Shinsaibashi for everyday things.", arrive: "14:15", depart: "15:30", glyph: G.shop,
          chips: [{ t: "Free", k: "free" }, { t: "Fully covered", k: "tip" }] },
        { kind: "transit", icon: "🚇", dur: "~15 min", cost: "~¥190", mode: "Minami-Morimachi → Tanimachi Line → Higashi-Umeda (2 stops) → walk 5 min to HEP FIVE", note: "Or walk back ~20 min from the arcade's north end (Tenjinbashi 6-chome is farther, so use the subway)." },
        { kind: "spot", name: "Umeda — HEP FIVE Ferris wheel & Grand Front (NEW)", note: "Back in Umeda: ride the red Ferris wheel on top of the HEP FIVE mall (~15 min loop, great city view), then browse Grand Front / LUCUA / the Hankyu dept store's Christmas floors on the way to the Sky Building.", arrive: "15:40", depart: "16:00", glyph: G.view,
          chips: [{ t: "Ferris wheel ~¥800", k: "ticket" }, { t: "Indoor shopping", k: "tip" }] },
        { kind: "transit", icon: "🚶", dur: "~15 min", cost: "Free", mode: "Walk via JR Osaka Stn north side & the Grand Front underpass to Umeda Sky Building", note: "Follow the signs to 'Umeda Sky Building / Shin-Umeda City'. The underpass tunnel under the railway is flat. (🚕 2 taxis ~¥1,600, or 1 large taxi ~¥1,500.)" },
        { kind: "spot", name: "Umeda Sky Building Christmas 2026", note: "Go up to the 40F Floating Garden Observatory for sunset, then down to the free 1F Wonder Square German-style Christmas market. December main light show runs 17:00–21:30. This year's theme: 'THE STARLIGHT TOWN'. ~7–10 min walk from JR Osaka Stn. Leave by ~18:00 for the shops, since the character shops close at 20:00.", arrive: "16:10", depart: "18:00", glyph: G.view,
          chips: [{ t: "1F market free", k: "free" }, { t: "Observatory ~¥2,000", k: "ticket" }, { t: "Market 12:00–22:00", k: "time" }] },
        { kind: "transit", icon: "🚶", dur: "~10–15 min", cost: "Free", mode: "Walk back to JR Osaka / LUCUA / Hankyu Umeda", note: "Same underpass route, all flat." },
        { kind: "spot", name: "Shopping — Umeda (梅田): Pokémon & Nintendo, Yodobashi, Hankyu", note: "Your big final Osaka shopping night. Everything is connected by underground walkways around JR Osaka / Umeda Stn, so it's flat and indoors. 🛍 1) Pokémon Center OSAKA + Nintendo OSAKA (13F, ex-Daimaru Umeda / now LUCUA SOUTH, in the station building), open till 20:00, so go first. 2) Hankyu Umeda Main Store (阪急うめだ本店): Osaka's top department store, with a famous B1 sweets hall for gift boxes and cosmetics, till 20:00, tax-free counter. 3) Yodobashi Camera Umeda (ヨドバシカメラ), open till 22:00: electronics, cameras, Japanese rice cookers (check the 220–240V international models), Zojirushi / Tiger flasks, massage gadgets and toys. Tax-free and many staff speak English or Chinese. 4) Grand Front Osaka / LUCUA for fashion and homeware (till 21:00).", arrive: "18:15", depart: "21:00", glyph: G.shop,
          chips: [{ t: "Flat & indoors", k: "tip" }, { t: "Yodobashi till 22:00", k: "time" }, { t: "Character shops till 20:00", k: "time" }, { t: "Tax-free w/ passport", k: "tip" }] },
        { kind: "transit", icon: "🚆", dur: "~15 min", cost: "~¥190", mode: "JR Loop Osaka → Tamatsukuri → hotel", note: "(🚕 With heavy shopping bags: 2 taxis ~¥4,000, or 1 large taxi ~¥3,500, from the Yodobashi taxi rank.) Pack tonight: put tax-free goods you will show at customs in your CARRY-ON or keep them easy to reach (see Day 8)." },
      ],
    },
    // =========================================================
    // DAY 8 · Sat 5 Dec · RINKU OUTLET → FLY HOME
    // =========================================================
    { n: 8, date: "Sat, Dec 5", short: "Dec 5", isMove: true,
      title: "Rinku Premium Outlets → Home ✈",
      cities: ["Rinku Town", "Kansai Airport"], tentative: false,
      blurb: "Check out with luggage and head toward the airport. Rinku Premium Outlets is one stop from KIX — shop, then hop over for the evening flight.",
      items: [
        { kind: "hotel", name: "Check out — Shinkou House UE", arrive: "08:15", depart: "08:30" },
        { kind: "transit", icon: "🚆", dur: "~10 min", cost: "~¥170", mode: "JR Loop Tamatsukuri → Tennoji", note: "Put the suitcases in the large coin lockers at JR Tennoji Stn (~¥700–900). The Kansai Airport Rapid leaves from this same station, so there's no backtracking. (🚕 With 5 people + suitcases: 2 taxis ~¥4,000, or 1 large van taxi ~¥4,000–5,000, door to door to the Tennoji Stn lockers. The hotel can call one.)" },
        { kind: "spot", name: "Shitennō-ji Temple (四天王寺)", note: "Japan's oldest officially founded Buddhist temple (593 AD, by Prince Shōtoku), 12 min walk north of Tennoji Stn. Enter through the great stone torii at the west gate (Nishi-ōmon), one of the few temples with a torii. The central precinct has a five-storey pagoda you can climb inside, the Kondō golden hall and vermilion cloisters. The Gokuraku-Jōdo garden behind is a quiet pond garden with late autumn colour. The outer grounds are free and open 24 hrs. 💡 If you're lucky with the weather on 2 Dec, you can also see it from outside on the way to the Christmas market.", arrive: "08:45", depart: "09:45", glyph: G.temple,
          chips: [{ t: "Central precinct ¥500", k: "ticket" }, { t: "Garden ¥300", k: "ticket" }, { t: "08:30–16:00 (Oct–Mar)", k: "time" }] },
        { kind: "transit", icon: "🚆", dur: "~50 min", cost: "~¥1,000", mode: "Collect bags → JR Kansai Airport Rapid Tennoji → Rinku Town (direct)", note: "Or Nankai from Namba to Rinku Town (~40 min). Walk back from Shitenno-ji ~15 min, collect bags, and take the ~10:10 Kansai Airport Rapid (~45 min). This train splits at Hineno, so ride in cars 1–4 (the Kansai Airport section, marked on the platform) or you'll end up heading to Wakayama. You'll reach the outlet ~11:00." },
        { kind: "shop", icon: "🛍", name: "Rinku Premium Outlets", photoUrl:PHOTOS.rinku, note: "~10 min walk from Rinku Town Stn over the pedestrian deck. Opens 10:00. Use the coin lockers at Rinku Town station / outlet for luggage (large ones fill up — arrive at opening). Ask about the tourist coupon book at the information centre with your passport; most shops do tax-free. 🛍 ~250 shops, one of the biggest outlets in western Japan: international bag and fashion brands (Coach, Michael Kors and similar), luggage (a good place to buy an extra suitcase for your shopping!), sportswear (Nike, adidas, ASICS / Onitsuka Tiger), and many Japanese brands. Check the floor map at the information centre. Last shopping stop, so buy your extra luggage here first if you need it.", time: "11:00",
          chips: [{ t: "Free entry", k: "free" }, { t: "10:00–20:00", k: "time" }] },
        { kind: "spot", name: "Rinku Park seaside & Seacle Ferris wheel (NEW)", note: "Right next to the outlet: a seaside promenade facing Osaka Bay, with planes landing at KIX overhead. The 'Seacle' complex has a Ferris wheel and a food court for a last ramen or takoyaki. A nice break between shopping rounds.", arrive: "14:30", depart: "15:30", glyph: G.view,
          chips: [{ t: "Free", k: "free" }, { t: "Ferris wheel ~¥700", k: "ticket" }, { t: "Planes overhead", k: "tip" }] },
        { kind: "transit", icon: "🚆", dur: "~6 min", cost: "~¥370", mode: "JR / Nankai Rinku Town → Kansai Airport", note: "Leave the outlet by 15:45, earlier than before, because the new tax-refund customs check needs extra time at KIX." },
        { kind: "flight", name: "Depart KIX 19:00 — back to Malaysia", note: "Be at check-in by ~16:30–17:00 (2–2.5 hrs before). Use up ICOCA balance at konbini; refund isn't worth it for small amounts. 🧾 TAX REFUND STEPS at KIX (new 2026 refund system): 1) Arrive by ~16:15. 2) BEFORE checking in your bags, go to the customs tax-refund kiosk in the departures area and scan your passport (you can pre-register purchases on Visit Japan Web). Customs may ask to see the goods, so keep them in your carry-on or at the top of your suitcase. 3) Your refund is then paid by each shop's method (card refund, app, or the refund counter / cash at the airport, which varies by shop). Allow 30–60 min. Missing the flight because of tax procedures isn't compensated. 🛍 Airside after security: duty-free, Royce chocolate, KitKat specials, and Osaka sweets for last-minute gifts.", time: "19:00" },
      ],
    },
  ];

  // ── Simplified Chinese translations (optional) ────────────────
  const ZH_TRANSLATIONS = {};

  // ── Bridge object read by engine.js — see trips/europe-2026.js
  // for a full explanation of each field.
  window.TRIP_DATA = {
    id: "japan-2026",
    trip: Object.assign({}, TRIP, {
      startDate: "2026-11-28",
      endDate: "2026-12-05",
      currency: "¥",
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
    zhTranslations: ZH_TRANSLATIONS,
  };
})();
