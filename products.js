// Initial catalog for a new store database. Use Admin for ongoing product edits.
const PRODUCTS = [
  { id: "hand-wash", name: "Hand Wash", img: "handwash.jpeg", sizes: { "250 ml": 45 } },
  { id: "toilet-cleaner", name: "Toilet Cleaner", img: "toilet cleaner.jpeg", sizes: { "250 ml": 35, "500 ml": 65, "1 L": 120 } },
  { id: "floor-cleaner", name: "White Floor Cleaner", img: "white floor cleaner.jpeg", sizes: { "500 ml": 55, "1 L": 99 } },
  { id: "black-phenyl", name: "Black Phenyle", img: "black phenyl.jpeg", sizes: { "500 ml": 30, "1 L": 55, "5 L": 230 } },
  { id: "white-phenyl", name: "White Phenyle", img: "white phenyl.jpeg", sizes: { "500 ml": 25, "1 L": 45, "5 L": 120 } },
  { id: "tiles-cleaner", name: "Tiles Cleaner", img: "tiles cleaner.jpeg", sizes: { "500 ml": 65 } },
  { id: "tap-sink-cleaner", name: "Tap & Sink Cleaner", img: "tap and sink cleaner.jpeg", sizes: { "100 ml": 60 } },
  { id: "dish-wash", name: "Dish Wash", img: "dish wash.jpeg", sizes: { "250 ml": 35, "500 ml": 70 } },
  { id: "glass-cleaner", name: "Glass Cleaner", img: "glass cleaner.jpeg", sizes: { "500 ml": 65 } },
  { id: "liquid-detergent", name: "Liquid Detergent", img: "liquid detergent.jpeg", sizes: { "500 ml": 60, "1 L": 120 } }
];

if (typeof module !== "undefined") module.exports = PRODUCTS;
