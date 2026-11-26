// =============================================================
// TRIP REGISTRY — list every trip here so it shows up on the
// home page (index.html) and can be opened via trip.html?trip=<id>
//
// HOW TO ADD A NEW TRIP:
//   1. Copy trips/_template.js → trips/<your-id>.js and fill it in
//      (see that file's own header comment for the full guide)
//   2. Add photos under img/<your-id>/
//   3. Add one entry below — id must match TRIP_DATA.id in your new file
//
// Fields:
//   id        — short unique slug, also used to namespace localStorage
//               (lock state / edits / food list) so trips never collide
//   title     — short name shown on the trip card ("Europe", "Japan"…)
//   subtitle  — one-line description
//   dates     — human-readable date range, e.g. "May 28 – June 9, 2026"
//   startDate/endDate — ISO "YYYY-MM-DD", used to sort trips and decide
//               Upcoming/Ongoing vs Past on the home page
//   dataFile  — path to the trip's data file
//   cover     — path to a cover photo for the trip card (optional)
// =============================================================
window.TRIPS_REGISTRY = [
  {
    id: "europe-2026",
    title: "Europe",
    subtitle: "Netherlands · Germany · Switzerland",
    dates: "May 28 – June 9, 2026",
    startDate: "2026-05-28",
    endDate: "2026-06-09",
    dataFile: "trips/europe-2026.js",
    cover: "img/europe-2026/zaanseschans.jpg"
  },
  {
    id: "yunnan-2026",
    title: "Yun Nan",
    subtitle: "KunMing · DaLi · LiJiang · ChuXiong",
    dates: "Nov 13 – Nov 21, 2026",
    startDate: "2026-11-12",
    endDate: "2026-11-21",
    dataFile: "trips/yunnan-2026.js",
    cover: "img/yunnan-2026/yunnan.jpeg"
  },
  {
    id: "japan-2026",
    title: "Japan",
    subtitle: "Kansai Area- Autumn Foliage",
    dates: "Nov 28 – Dec 5, 2026",
    startDate: "2026-11-28",
    endDate: "2026-12-05",
    dataFile: "trips/japan-2026.js",
    cover: "img/japan-2026/kansai autumn.jpg"
  }
];
