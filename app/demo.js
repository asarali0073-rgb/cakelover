export const demoTastes = [
  { id: "demo-chocolate", name: "Chocolate", active: true },
  { id: "demo-blueberry", name: "Blueberry", active: true },
];
export const demoCakes = [
  {
    id: "demo-chocolate-fudge",
    name: "Chocolate Fudge",
    short: "Demo cake · rich chocolate layers with a silky fudge finish.",
    description: "A sample chocolate celebration cake with chocolate sponge, fudge filling and piped chocolate frosting. Demo design and price for testing orders.",
    category: "Chocolate Cakes", flavour: "Chocolate", photo: "/2.webp",
    days: 2, available: true, seasonal: false, bestSeller: true,
    variants: [{ type: "Round", weight: 2, price: 2500, promo: null }],
  },
  {
    id: "demo-blueberry-bliss",
    name: "Blueberry Bliss",
    short: "Demo cake · blueberry layers with lavender buttercream.",
    description: "A sample blueberry celebration cake finished with lavender buttercream, drip decoration and berries. Demo design and price for testing orders.",
    category: "Birthday Cakes", flavour: "Blueberry", photo: "/hero.webp",
    days: 2, available: true, seasonal: false, bestSeller: true,
    variants: [{ type: "Round", weight: 2, price: 3000, promo: null }],
  },
];
