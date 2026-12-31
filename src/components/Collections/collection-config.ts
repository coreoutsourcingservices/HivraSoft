/* =========================================================
   JELLY BRA + PUSH-UP BRA PAGE DESIGN

   Yahin se design badlo: text, image, video.
   Files public/collections/<page>/ folder me rakho aur
   path aise likho: "/collections/jelly-bra/hero-1.webp"

   Khali ("") chhoda to local par khali box dikhega aur
   live site par wo section chhup jayega.
========================================================= */

export type HeroSlide = {
  image: string;
  mobileImage?: string;
  eyebrow: string;
  title: string;
  accent: string;
  points: string;
  button: string;
};

export type CollectionDesign = {
  /* 2 slides. Dono image khali hon to admin ka category banner dikhta hai. */
  slides: HeroSlide[];
  strip: string[];
  tiles: {
    title: string;
    subtitle: string;
    /* position: chhote box me photo ka kaunsa hissa dikhe (CSS object-position). */
    items: { image: string; title: string; position?: string }[];
  };
  video: { src: string; poster: string };
  allProductsTitle: string;
};

function design(name: string): CollectionDesign {
  return {
    slides: [
      {
        image: "",
        eyebrow: "HivraSoft",
        title: name,
        accent: "All day comfort.",
        points: "Soft · Light · Easy",
        button: `Shop ${name}`,
      },
      {
        image: "",
        eyebrow: "New season",
        title: "Feels like",
        accent: "second skin.",
        points: "Made for everyday",
        button: "Shop now",
      },
    ],
    strip: ["Cash on Delivery", "100% Privacy", "Free Shipping*"],
    tiles: {
      title: "Closer to You.",
      subtitle: "Designed to feel like second skin.",
      items: [
        { image: "", title: "Everyday" },
        { image: "", title: "Move in Comfort" },
        { image: "", title: "Soft Support" },
        { image: "", title: "Second Skin" },
      ],
    },
    video: { src: "/collections/banner.mp4", poster: "/collections/banner-poster.jpg" },
    allProductsTitle: `All ${name}`,
  };
}

/* Jelly Bra ki photos. Inpar text pehle se likha hai, isliye title khali. */
const jellyBra = design("Jelly Bra");
jellyBra.tiles.items = [
  { image: "/collections/jelly-bra/tile-1.jpg", title: "" },
  { image: "/collections/jelly-bra/tile-2.jpg", title: "" },
  { image: "/collections/jelly-bra/tile-3.jpg", title: "", position: "90% center" },
  { image: "/collections/jelly-bra/tile-4.jpg", title: "" },
];

/* Push-up Bra ki photos. */
const pushUpBra = design("Push-up Bra");
pushUpBra.tiles.items = [
  { image: "/collections/push-up-bra/tile-1.jpg", title: "Everyday" },
  { image: "/collections/push-up-bra/tile-2.jpg", title: "Move in Comfort", position: "42% center" },
  { image: "/collections/push-up-bra/tile-3.jpg", title: "Soft Support", position: "55% center" },
  { image: "/collections/push-up-bra/tile-4.jpg", title: "Second Skin" },
];

/* Dono page alag-alag badal sakte ho. */
const DESIGNS: Record<string, CollectionDesign> = {
  "/women/bra/jelly-bra": jellyBra,
  "/women/bra/push-up-bra": pushUpBra,
};

export function getCollectionDesign(
  basePath: string,
  categoryPath: string[],
): CollectionDesign | null {
  return DESIGNS[[basePath, ...categoryPath].join("/")] || null;
}
