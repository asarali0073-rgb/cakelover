export const defaultOccasions = [
  {
    id: "birthday",
    name: "Birthday",
    description:
      "Surprise someone with a cake inspired by their favourite colours, a hobby or a little inside joke.",
    tips: "Tell me their name, the age to put on the cake and a short birthday message. Add a reference photo if you have a theme in mind.",
    photo: "/0.webp",
    idea: "Lavender and ivory piping, cherries, sprinkles and birthday candles.",
  },
  {
    id: "wedding",
    name: "Wedding",
    description:
      "Bring the colours and flowers from your wedding table into a hand-decorated cake for your first slice together.",
    tips: "Share the guest count, number of tiers, wedding colours and a photo of your flowers. Include the couple’s initials if you’d like a monogram.",
    photo: "/1.webp",
    idea: "Two ivory tiers with blush roses and trailing green leaves.",
  },
  {
    id: "anniversary",
    name: "Anniversary",
    description:
      "Mark another year together with delicate piping, a meaningful date or a line from a favourite memory.",
    tips: "Choose a heart or round shape, tell me the anniversary year and send the exact words you’d like piped on top.",
    photo: "/anniversary.webp",
    idea: "A heart-shaped pink cake with vintage red piping and cherries.",
  },
  {
    id: "graduation",
    name: "Graduation",
    description:
      "Celebrate the graduate with a cake in their school colours, finished with a cap, a scroll or a personal message.",
    tips: "Send the graduate’s name, class year, degree and school colours. Mention any topper you’d like me to include.",
    photo: "/graduation.webp",
    idea: "Navy frosting, gold trim and a graduation cap topper.",
  },
  {
    id: "eid",
    name: "Eid",
    description:
      "Share a centrepiece after Eid lunch or send a smaller cake with a personal greeting to family and friends.",
    tips: "Choose the colours, moon and star details, and your Eid greeting. Let me know how many guests you’re expecting.",
    photo: "/eid.webp",
    idea: "Ivory and pistachio-green swirls with gold stars and a crescent moon.",
  },
  {
    id: "baby-shower",
    name: "Baby Shower",
    description:
      "Welcome a little one with a soft colour palette and playful details inspired by the nursery or the shower invitations.",
    tips: "Share the shower theme, favourite colours and a welcome message. Tell me if you’d like a teddy, clouds or another decoration.",
    photo: "/baby-shower.webp",
    idea: "Sky-blue frosting, white clouds and a little teddy bear topper.",
  },
].map(({ photo, idea, ...item }) => ({
  ...item,
  active: true,
  rate: null,
  days: null,
  cakeIds: [],
  designs: [{ id: "main", photo, idea }],
}));

export function designLink(item, design = item.designs[0]) {
  return "/custom-cake?occasion=" + item.id + "&design=" + design.id;
}
export function occasionTerms(item, business) {
  return {
    rate: item.rate ?? business.customRate,
    days: Math.max(item.days ?? 0, business.notice),
  };
}
