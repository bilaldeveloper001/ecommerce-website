export type CategorySlug = "women" | "men" | "shoes" | "accessories";

export const CATEGORIES: { name: string; slug: CategorySlug; sort_order: number }[] = [
  { name: "Women", slug: "women", sort_order: 1 },
  { name: "Men", slug: "men", sort_order: 2 },
  { name: "Shoes", slug: "shoes", sort_order: 3 },
  { name: "Accessories", slug: "accessories", sort_order: 4 },
];

const TOPS = ["XS", "S", "M", "L", "XL"];
const WOMENS_WAIST = ["24", "25", "26", "27", "28", "29", "30", "31", "32"];
const MENS_WAIST = ["28", "29", "30", "31", "32", "33", "34", "36", "38"];
const SHOES = [
  ...[5, 6, 7, 8, 9, 10, 11].map((n) => `W ${n}`),
  ...[7, 8, 9, 10, 11, 12, 13].map((n) => `M ${n}`),
];
const BELT = ["S", "M", "L"];
const ONE_SIZE = ["One size"];

export interface CatalogProduct {
  name: string;
  slug: string;
  category: CategorySlug;
  price: number;
  colors: string[];
  sizes: string[];
  description: string;
  fabric: string;
  fit: string;
  care: string;
}

export const PRODUCTS: CatalogProduct[] = [
  {
    name: "Women’s Heavyweight Tee", slug: "womens-heavyweight-tee", category: "women", price: 48,
    colors: ["White", "Black", "Oat"], sizes: TOPS,
    description: "Heavyweight cotton. Boxy fit. Holds its shape wash after wash.",
    fabric: "100% organic cotton jersey, 260 gsm.", fit: "Boxy, slightly cropped. Take your usual size.",
    care: "Machine wash cold. Tumble dry low.",
  },
  {
    name: "Ribbed Tank", slug: "ribbed-tank", category: "women", price: 42,
    colors: ["White", "Black", "Clay"], sizes: TOPS,
    description: "Fine rib with a close fit. Made for layering.",
    fabric: "95% cotton, 5% elastane rib.", fit: "Close to the body. Size up for a looser fit.",
    care: "Machine wash cold. Lay flat to dry.",
  },
  {
    name: "Women’s Poplin Shirt", slug: "womens-poplin-shirt", category: "women", price: 98,
    colors: ["White", "Pale Blue"], sizes: TOPS,
    description: "Crisp cotton poplin. Relaxed through the body with a dropped shoulder.",
    fabric: "100% cotton poplin.", fit: "Relaxed. Take your usual size.",
    care: "Machine wash cold. Hang dry and press warm.",
  },
  {
    name: "Women’s Merino Crew", slug: "womens-merino-crew", category: "women", price: 128,
    colors: ["Oat", "Charcoal"], sizes: TOPS,
    description: "Fine-gauge merino. Warm without bulk.",
    fabric: "100% extra-fine merino wool, 17.5 micron.", fit: "Regular. Take your usual size.",
    care: "Hand wash cold or dry clean. Dry flat.",
  },
  {
    name: "Wide-Leg Trouser", slug: "wide-leg-trouser", category: "women", price: 138,
    colors: ["Black", "Sand"], sizes: WOMENS_WAIST,
    description: "High rise, full leg, pressed crease. 31-inch inseam.",
    fabric: "64% polyester, 33% viscose, 3% elastane suiting.", fit: "High rise. Wide through the leg. True to size.",
    care: "Dry clean recommended.",
  },
  {
    name: "Women’s Straight Jean", slug: "womens-straight-jean", category: "women", price: 128,
    colors: ["Mid Blue", "Black"], sizes: WOMENS_WAIST,
    description: "Rigid denim, straight leg, mid rise. 30-inch inseam.",
    fabric: "100% cotton denim, 12 oz.", fit: "Mid rise, straight leg. Softens with wear; take your usual size.",
    care: "Machine wash cold, inside out. Hang dry.",
  },
  {
    name: "Slip Midi Skirt", slug: "slip-midi-skirt", category: "women", price: 118,
    colors: ["Champagne", "Black"], sizes: TOPS,
    description: "Bias-cut satin. Falls just below the knee.",
    fabric: "100% recycled polyester satin.", fit: "Elastic back waist. True to size.",
    care: "Hand wash cold. Hang dry.",
  },
  {
    name: "Linen Wrap Dress", slug: "linen-wrap-dress", category: "women", price: 168,
    colors: ["Natural", "Olive"], sizes: TOPS,
    description: "Washed linen. Adjustable wrap tie and midi length.",
    fabric: "100% European flax linen.", fit: "Relaxed. Wrap adjusts at the waist.",
    care: "Machine wash cold, gentle. Line dry.",
  },
  {
    name: "Wool-Blend Coat", slug: "wool-blend-coat", category: "women", price: 200,
    colors: ["Camel", "Charcoal"], sizes: TOPS,
    description: "Single-breasted, knee length. Room for a sweater underneath.",
    fabric: "70% wool, 30% polyamide. Fully lined.", fit: "Relaxed. Take your usual size.",
    care: "Dry clean only.",
  },
  {
    name: "Men’s Heavyweight Tee", slug: "mens-heavyweight-tee", category: "men", price: 48,
    colors: ["White", "Black", "Oat"], sizes: TOPS,
    description: "Heavyweight cotton. Boxy fit. A tight collar that stays flat.",
    fabric: "100% organic cotton jersey, 260 gsm.", fit: "Boxy. Take your usual size.",
    care: "Machine wash cold. Tumble dry low.",
  },
  {
    name: "Long-Sleeve Henley", slug: "long-sleeve-henley", category: "men", price: 68,
    colors: ["Oat", "Navy"], sizes: TOPS,
    description: "Three-button placket. Soft waffle knit.",
    fabric: "100% cotton waffle.", fit: "Regular. Take your usual size.",
    care: "Machine wash cold. Tumble dry low.",
  },
  {
    name: "Men’s Oxford Shirt", slug: "mens-oxford-shirt", category: "men", price: 98,
    colors: ["White", "Pale Blue"], sizes: TOPS,
    description: "Button-down collar. Oxford cloth that softens with every wash.",
    fabric: "100% cotton oxford.", fit: "Regular. Take your usual size.",
    care: "Machine wash cold. Hang dry.",
  },
  {
    name: "Men’s Merino Crew", slug: "mens-merino-crew", category: "men", price: 138,
    colors: ["Charcoal", "Navy"], sizes: TOPS,
    description: "Fine-gauge merino. Light enough for a shirt underneath.",
    fabric: "100% extra-fine merino wool, 17.5 micron.", fit: "Regular. Take your usual size.",
    care: "Hand wash cold or dry clean. Dry flat.",
  },
  {
    name: "French Terry Hoodie", slug: "french-terry-hoodie", category: "men", price: 118,
    colors: ["Heather Gray", "Black"], sizes: TOPS,
    description: "Loopback French terry. Double-layer hood, no drawcords.",
    fabric: "100% cotton French terry, 400 gsm.", fit: "Relaxed. Size down for a closer fit.",
    care: "Machine wash cold. Tumble dry low.",
  },
  {
    name: "Relaxed Chino", slug: "relaxed-chino", category: "men", price: 108,
    colors: ["Sand", "Olive"], sizes: MENS_WAIST,
    description: "Garment-dyed twill. Relaxed through the thigh, tapered below the knee. 32-inch inseam.",
    fabric: "98% cotton, 2% elastane twill.", fit: "Relaxed taper. True to size.",
    care: "Machine wash cold. Hang dry.",
  },
  {
    name: "Men’s Straight Jean", slug: "mens-straight-jean", category: "men", price: 128,
    colors: ["Indigo", "Black"], sizes: MENS_WAIST,
    description: "Rigid denim, straight leg. 32-inch inseam.",
    fabric: "100% cotton denim, 13.5 oz.", fit: "Straight leg, mid rise. Take your usual size.",
    care: "Machine wash cold, inside out. Hang dry.",
  },
  {
    name: "Cotton Twill Jacket", slug: "cotton-twill-jacket", category: "men", price: 188,
    colors: ["Olive", "Navy"], sizes: TOPS,
    description: "Four-pocket chore jacket. Unlined; layers over knitwear.",
    fabric: "100% cotton twill, 10 oz.", fit: "Boxy. Take your usual size.",
    care: "Machine wash cold. Hang dry.",
  },
  {
    name: "Leather Low Sneaker", slug: "leather-low-sneaker", category: "shoes", price: 148,
    colors: ["White", "Black"], sizes: SHOES,
    description: "Full-grain leather upper on a stitched rubber cupsole.",
    fabric: "Full-grain leather upper, leather lining, rubber sole.", fit: "True to size. Half sizes: size up.",
    care: "Wipe clean with a damp cloth.",
  },
  {
    name: "Canvas Sneaker", slug: "canvas-sneaker", category: "shoes", price: 88,
    colors: ["Natural", "Black"], sizes: SHOES,
    description: "Heavy cotton canvas on a vulcanized sole.",
    fabric: "Cotton canvas upper, natural rubber sole.", fit: "Runs slightly large. Half sizes: size down.",
    care: "Spot clean. Air dry.",
  },
  {
    name: "Leather Loafer", slug: "leather-loafer", category: "shoes", price: 178,
    colors: ["Black", "Brown"], sizes: SHOES,
    description: "Penny loafer in polished leather. Leather sole with rubber heel.",
    fabric: "Polished calf leather, leather sole.", fit: "True to size. Snug at first; leather gives with wear.",
    care: "Condition and polish as needed.",
  },
  {
    name: "Chelsea Boot", slug: "chelsea-boot", category: "shoes", price: 198,
    colors: ["Black", "Tan"], sizes: SHOES,
    description: "Suede Chelsea boot with elastic sides and a lug sole.",
    fabric: "Water-resistant suede upper, rubber lug sole.", fit: "True to size.",
    care: "Brush with a suede brush. Treat with protector spray.",
  },
  {
    name: "Leather Slide", slug: "leather-slide", category: "shoes", price: 78,
    colors: ["Tan", "Black"], sizes: SHOES,
    description: "Single strap, molded footbed.",
    fabric: "Vegetable-tanned leather strap, cork and rubber footbed.", fit: "True to size. Half sizes: size down.",
    care: "Wipe clean. Keep out of standing water.",
  },
  {
    name: "Leather Tote", slug: "leather-tote", category: "accessories", price: 198,
    colors: ["Black", "Tan"], sizes: ONE_SIZE,
    description: "Unstructured tote that fits a 15-inch laptop. Inside zip pocket.",
    fabric: "Full-grain leather, cotton lining.", fit: "15 in W × 13 in H × 6 in D. 10-inch handle drop.",
    care: "Wipe clean. Condition twice a year.",
  },
  {
    name: "Crossbody Bag", slug: "crossbody-bag", category: "accessories", price: 148,
    colors: ["Black", "Sand"], sizes: ONE_SIZE,
    description: "Phone, keys, wallet. Adjustable strap.",
    fabric: "Pebbled leather, cotton lining.", fit: "9 in W × 6 in H × 2.5 in D. Strap adjusts 20–26 in.",
    care: "Wipe clean.",
  },
  {
    name: "Canvas Weekender", slug: "canvas-weekender", category: "accessories", price: 138,
    colors: ["Natural", "Olive"], sizes: ONE_SIZE,
    description: "Two nights of clothes. Leather handles and a detachable strap.",
    fabric: "Waxed cotton canvas, leather trim.", fit: "20 in W × 12 in H × 9 in D.",
    care: "Spot clean. Re-wax yearly.",
  },
  {
    name: "Small Hoop Earrings", slug: "small-hoop-earrings", category: "accessories", price: 58,
    colors: ["Gold", "Silver"], sizes: ONE_SIZE,
    description: "Everyday hoops, 0.6-inch diameter. Hinged closure.",
    fabric: "Gold: 14k gold vermeil. Silver: sterling silver.", fit: "0.6 in diameter, 0.08 in thick.",
    care: "Remove before swimming. Polish with a soft cloth.",
  },
  {
    name: "Fine Chain Necklace", slug: "fine-chain-necklace", category: "accessories", price: 78,
    colors: ["Gold", "Silver"], sizes: ONE_SIZE,
    description: "Fine cable chain. Wear alone or layered.",
    fabric: "Gold: 14k gold vermeil. Silver: sterling silver.", fit: "Adjustable 16–18 in.",
    care: "Remove before swimming. Polish with a soft cloth.",
  },
  {
    name: "Leather Belt", slug: "leather-belt", category: "accessories", price: 68,
    colors: ["Black", "Brown"], sizes: BELT,
    description: "1.25-inch belt with a solid brass buckle.",
    fabric: "Vegetable-tanned leather, brass buckle.", fit: "S fits 28–30 in waist, M 32–34 in, L 36–38 in.",
    care: "Condition as needed.",
  },
  {
    name: "Wool Scarf", slug: "wool-scarf", category: "accessories", price: 78,
    colors: ["Oat", "Charcoal"], sizes: ONE_SIZE,
    description: "Soft brushed wool with fringed ends.",
    fabric: "100% lambswool.", fit: "72 in × 12 in.",
    care: "Hand wash cold. Dry flat.",
  },
  {
    name: "Merino Beanie", slug: "merino-beanie", category: "accessories", price: 40,
    colors: ["Black", "Camel"], sizes: ONE_SIZE,
    description: "Rib-knit merino with a deep cuff.",
    fabric: "100% merino wool.", fit: "One size fits most.",
    care: "Hand wash cold. Dry flat.",
  },
];

export const DISCOUNT_CODES = [
  { code: "WELCOME10", type: "percent" as const, value: 10, min_spend_cents: 0, expires_at: null },
  { code: "TAKE20", type: "fixed" as const, value: 2000, min_spend_cents: 15000, expires_at: null },
  { code: "SUMMER25", type: "percent" as const, value: 25, min_spend_cents: 0, expires_at: "2025-09-01T00:00:00Z" },
];

export const STOCK_OVERRIDES: Record<string, number> = {
  "womens-heavyweight-tee|Black|S": 0,
  "womens-heavyweight-tee|Oat|XS": 0,
  "leather-low-sneaker|White|M 9": 0,
  "mens-merino-crew|Navy|M": 2,
  "womens-heavyweight-tee|White|M": 3,
  "chelsea-boot|Tan|W 8": 1,
  "merino-beanie|Camel|One size": 3,
};
