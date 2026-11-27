export type ProductId = "cafe-noir" | "vanilla-gourmand" | "duo" | "perfume-wax" | "perfume-wax-velvet" | "heritage-10ml" | "perfume-candle";

export type Product = {
  id: ProductId;
  slug: string;
  name: string;
  audience: string;
  tagline: string;
  blurb: string;
  description: string;
  price: number;
  compareAt?: number;
  image: string;
  swatch: string;
  bag?: string;
  bagLabel?: string;
  bottle?: string;
  notes?: { top: string; heart: string; base: string };
  details?: string;
};

export const products: Record<ProductId, Product> = {
  "cafe-noir": {
    id: "cafe-noir",
    slug: "cafe-noir",
    name: "Café Noir",
    audience: "For Him",
    tagline: "Bold / Classic / Timeless",
    blurb: "Roasted coffee, leather and dark amber.",
    description:
      "A deep, dark fragrance built around freshly roasted coffee, warmed by leather and softened with tonka bean. Made for evenings that run long.",
    price: 2999,
    image: "/images/cafe-noir.jpg",
    swatch: "#141010",
    bag: "/images/bag-black.png",
    bagLabel: "Black MIJAB bag",
    bottle: "Black glass with blue accents",
    notes: { top: "Bergamot, Cardamom", heart: "Roasted Coffee, Leather", base: "Tonka Bean, Dark Amber" },
  },
  "vanilla-gourmand": {
    id: "vanilla-gourmand",
    slug: "vanilla-gourmand",
    name: "Vanilla Gourmand",
    audience: "For Her",
    tagline: "Soft / Elegant / Unforgettable",
    blurb: "Vanilla orchid, praline and sandalwood.",
    description:
      "A warm, indulgent fragrance of vanilla orchid and praline, lifted by pear and a touch of pink pepper. Soft, lingering and unforgettable.",
    price: 2999,
    image: "/images/vanilla-gourmand.jpg",
    swatch: "#DCCBE6",
    bag: "/images/bag-pink.png",
    bagLabel: "Pink MIJAB bag",
    bottle: "Black glass with purple accents",
    notes: { top: "Pear, Pink Pepper", heart: "Vanilla Orchid, Praline", base: "Tonka Bean, Sandalwood" },
  },
  duo: {
    id: "duo",
    slug: "duo",
    name: "The Duo",
    audience: "Both fragrances",
    tagline: "Two fragrances. One story.",
    blurb: "Café Noir and Vanilla Gourmand, together.",
    description: "Gift him, gift her, or keep both. The pair arrives together in a signature MIJAB bag.",
    price: 5500,
    compareAt: 6000,
    image: "/images/duo.jpg",
    swatch: "#141010",
  },
  "perfume-wax": {
    id: "perfume-wax",
    slug: "perfume-wax",
    name: "Noir Bloom",
    audience: "Perfume Wax",
    tagline: "Pure / Gentle / Alcohol-Free",
    blurb: "Solid perfume wax in a black tin, gift-boxed with a blessing.",
    description:
      "Noir Bloom is MIJAB solid perfume wax: a smooth, alcohol-free balm in a slim black tin. Warm a little on your fingertip and press it onto your wrists, neck and behind the ears. It arrives in a black windowed gift bag with a card that carries the words “Apply perfume, for it pleases Allah.” (Sunan Abu Dawood).",
    price: 999,
    image: "/images/wax/noir.jpg",
    swatch: "#1d1a17",
    bagLabel: "Black windowed MIJAB gift bag",
  },
  "perfume-wax-velvet": {
    id: "perfume-wax-velvet",
    slug: "perfume-wax-velvet",
    name: "Velvet Bloom",
    audience: "Perfume Wax",
    tagline: "Soft / Gentle / Alcohol-Free",
    blurb: "Solid perfume wax in a cream tin, gift-boxed with a blessing.",
    description:
      "Velvet Bloom is MIJAB solid perfume wax: a smooth, alcohol-free balm in a slim cream tin. Warm a little on your fingertip and press it onto your wrists, neck and behind the ears. It arrives in a black windowed gift bag with a card that carries the words “Apply perfume, for it pleases Allah.” (Sunan Abu Dawood).",
    price: 999,
    image: "/images/wax/velvet.jpg",
    swatch: "#efe2d8",
    bagLabel: "Black windowed MIJAB gift bag",
  },
  "heritage-10ml": {
    id: "heritage-10ml",
    slug: "heritage-10ml",
    name: "Heritage 10 ml",
    audience: "For Him",
    tagline: "A fragrance. A tradition. A prayer.",
    blurb: "10 ml spray in a keepsake booklet with Dua al-Shifa.",
    description:
      "A 10 ml MIJAB spray for him, set inside a keepsake booklet. One page tells of fragrance in Islamic tradition; the other carries Dua al-Shifa, the prophetic supplication for healing (Sahih al-Bukhari 5743), in Arabic with its English meaning.",
    price: 699,
    image: "/images/mini/booklet.jpg",
    swatch: "#f1dfc6",
    bagLabel: "Keepsake booklet",
  },
  "perfume-candle": {
    id: "perfume-candle",
    slug: "perfume-candle",
    name: "Star Perfume Candle",
    audience: "Perfume Candle",
    tagline: "Scented / Decorative / Giftable",
    blurb: "Perfume candle in a star-shaped black jar with a cork lid.",
    description:
      "The MIJAB Perfume Candle comes in a star-shaped matte black jar with a cork lid, a leaf-print label and a twine-tied tag. A little piece of MIJAB for your room, and an easy gift.",
    price: 899,
    image: "/images/candle/candle.jpg",
    swatch: "#1d1a17",
    bagLabel: "Star-shaped jar with cork lid",
  },
};

/** True for the solid Perfume Wax, which has no bottle, size in ml or scent notes. */
export const isWax = (p: { id: string }) => p.id.startsWith("perfume-wax");

export const isCandle = (p: { id: string }) => p.id === "perfume-candle";
export const isMini = (p: { id: string }) => p.id === "heritage-10ml";
/** Products added in the latest launches, badged "New". */
export const isNew = (p: { id: string }) => isWax(p) || isCandle(p) || isMini(p);

/** Display order everywhere products are listed. */
export const PRODUCT_ORDER = ["cafe-noir", "vanilla-gourmand", "duo", "perfume-wax", "perfume-wax-velvet", "heritage-10ml", "perfume-candle"];

/** Short format line shown under a product name, e.g. "Eau de Parfum · 50 ml". */
export function formatLine(p: { id: string }): string {
  if (p.id === "duo") return "Gift Set · 2 × 50 ml";
  if (isWax(p)) return "Solid Perfume Wax · Gift bag";
  if (isCandle(p)) return "Perfume Candle · Star jar";
  if (isMini(p)) return "Perfume Spray · 10 ml";
  return "Eau de Parfum · 50 ml";
}

/** The product type alone, e.g. "Eau de Parfum" or "Perfume Wax". */
export const formatName = (p: { id: string }) => (isCandle(p) ? "Perfume Candle" : isMini(p) ? "10 ml Perfume" : isWax(p) ? "Perfume Wax" : p.id === "duo" ? "Gift Set · Eau de Parfum" : "Eau de Parfum");

/** Real scent notes, or null when the product has none (the API returns empty strings). */
export function realNotes(p: { notes?: { top: string; heart: string; base: string } }) {
  const n = p.notes;
  return n && (n.top || n.heart || n.base) ? n : null;
}

export const fragrances = [products["cafe-noir"], products["vanilla-gourmand"]];
export const shopItems = [products["cafe-noir"], products["vanilla-gourmand"], products.duo, products["perfume-wax"], products["perfume-wax-velvet"], products["heritage-10ml"], products["perfume-candle"]];

export const DELIVERY_FEE = 350;
export const PROMO_CODES: Record<string, number> = { WELCOME10: 0.1, MIJAB10: 0.1 };

export const formatPrice = (n: number) => `Rs. ${n.toLocaleString("en-US")}`;

/** Campaign photography for each product (from the 2026 redesign), used on the
 * homepage and shop cards. Falls back to the product's own catalog image. */
const LOOKS: Record<string, string> = {
  "cafe-noir": "/images/home/card-noir.jpg",
  "vanilla-gourmand": "/images/home/card-vanilla.jpg",
  duo: "/images/home/card-duo.jpg",
  "perfume-wax": "/images/wax/noir.jpg",
  "perfume-wax-velvet": "/images/wax/velvet.jpg",
  "heritage-10ml": "/images/mini/booklet.jpg",
  "perfume-candle": "/images/candle/candle.jpg",
};
export const lookImage = (p: { id: string; image: string }) => LOOKS[p.id] ?? p.image;
