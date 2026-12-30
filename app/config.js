import { categories, dateAfter } from "./data";
import { defaultOccasions } from "./celebrations";
import { demoCakes, demoTastes } from "./demo";
export const initial = {
  version: 1,
  demoVersion: 1,
  business: {
    brand: "Sweet Affairs",
    tagline: "Made with Love",
    email: "",
    whatsapp: "",
    instagram: "",
    facebook: "",
    tiktok: "",
    pickupNote: "",
    delivery: true,
    pickup: true,
    cash: true,
    digital: true,
    notice: 2,
    defaultDays: 0,
    deliveryFee: null,
    customRate: null,
    customFee: null,
    blocked: [],
  },
  groups: categories.map((name, i) => ({
    id: "category-" + i,
    name,
    active: true,
    photo: "/" + i + ".webp",
  })),
  tastes: demoTastes,
  cakes: demoCakes,
  gallery: [],
  occasions: defaultOccasions,
};
export const uid = () => crypto.randomUUID();
export const priceOf = (v) => v.promo ?? v.price;
export const rounded = (n) => Math.round(n * 100) / 100;
export const amount = (value) => (value === "" ? null : Number(value));
export function dateError(date, days, blocked) {
  if (!date) return "Choose a date.";
  if (date < dateAfter(days)) return "Choose " + dateAfter(days) + " or later.";
  if (blocked.includes(date))
    return "The studio is unavailable on this date. Please choose another day.";
  return "";
}
export function storefront(config) {
  const active = (items) => items.filter((i) => i.active).map((i) => i.name);
  const groups = active(config.groups),
    tastes = active(config.tastes);
  return {
    groups,
    tastes,
    occasions: (config.occasions ?? defaultOccasions).filter((o) => o.active),
    products: config.cakes.filter(
      (c) =>
        c.available &&
        groups.includes(c.category) &&
        tastes.includes(c.flavour),
    ),
  };
}

const string = (s) => typeof s === "string";
const name = (s) => string(s) && !!s.trim();
const id = (s) => name(s) && /^[a-zA-Z0-9_-]+$/.test(s);
const flag = (b) => typeof b === "boolean";
const days = (n) => Number.isInteger(n) && n >= 0 && n <= 3650;
const cash = (n) =>
  Number.isFinite(n) && n >= 0 && n <= 1e9 && rounded(n) === n;
const optional = (n) => n === null || cash(n);
const photo = (s) =>
  string(s) && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(s);
const list = (items, test) =>
  Array.isArray(items) &&
  items.every((i) => i && id(i.id) && test(i)) &&
  new Set(items.map((i) => i.id)).size === items.length;
const unique = (items) =>
  new Set(items.map((i) => i.name.toLowerCase())).size === items.length;
const option = (i) => name(i.name) && flag(i.active);
const builtInPhotos = new Set(defaultOccasions.map((o) => o.designs[0].photo));
function validOccasion(o) {
  return (
    option(o) &&
    o.name.length <= 50 &&
    name(o.description) &&
    o.description.length <= 600 &&
    string(o.tips) &&
    o.tips.length <= 600 &&
    (o.rate === null || (cash(o.rate) && o.rate > 0)) &&
    (o.days === null || (days(o.days) && o.days >= 2)) &&
    Array.isArray(o.cakeIds) &&
    o.cakeIds.every(id) &&
    list(
      o.designs,
      (d) =>
        name(d.idea) &&
        d.idea.length <= 360 &&
        (photo(d.photo) || builtInPhotos.has(d.photo)),
    ) &&
    o.designs.length > 0
  );
}
const variant = (v) =>
  v &&
  name(v.type) &&
  cash(v.weight) &&
  v.weight > 0 &&
  cash(v.price) &&
  v.price > 0 &&
  optional(v.promo) &&
  (v.promo === null || v.promo < v.price);
export function validConfig(data) {
  const b = data?.business;
  if (
    data?.version !== 1 ||
    !b ||
    !name(b.brand) ||
    !name(b.tagline) ||
    !string(b.pickupNote) ||
    ![b.cash, b.digital, b.delivery, b.pickup].every(flag) ||
    !days(b.notice) ||
    b.notice < 2 ||
    !days(b.defaultDays) ||
    ![b.deliveryFee, b.customRate, b.customFee].every(optional) ||
    !Array.isArray(b.blocked) ||
    !b.blocked.every(
      (d) =>
        string(d) &&
        /^\d{4}-\d{2}-\d{2}$/.test(d) &&
        Number.isFinite(Date.parse(d)),
    ) ||
    !string(b.whatsapp) ||
    (b.whatsapp && !/^\+?[1-9]\d{6,14}$/.test(b.whatsapp)) ||
    !string(b.email) ||
    (b.email && !/^[^\s@]+@[^\s@]+$/.test(b.email)) ||
    ![b.facebook, b.tiktok, b.instagram].every(
      (url) => string(url) && (!url || /^https?:\/\/[^\s]+$/i.test(url)),
    )
  )
    return false;
  return (
    (data.occasions === undefined ||
      (list(data.occasions, validOccasion) && unique(data.occasions))) &&
    list(
      data.groups,
      (g) =>
        option(g) &&
        (g.photo === "" || photo(g.photo) || /^\/[0-3]\.webp$/.test(g.photo)),
    ) &&
    unique(data.groups) &&
    list(data.tastes, option) &&
    unique(data.tastes) &&
    list(
      data.gallery,
      (g) => photo(g.photo) && name(g.description) && flag(g.featured),
    ) &&
    list(
      data.cakes,
      (c) =>
        name(c.name) &&
        name(c.short) &&
        name(c.description) &&
        (c.rating == null ||
          (Number.isFinite(c.rating) && c.rating >= 0 && c.rating <= 5)) &&
        (photo(c.photo) || demoCakes.some(d => d.photo === c.photo)) &&
        data.groups.some((g) => g.name === c.category) &&
        data.tastes.some((t) => t.name === c.flavour) &&
        [c.available, c.bestSeller, c.seasonal].every(flag) &&
        days(c.days) &&
        Array.isArray(c.variants) &&
        c.variants.length > 0 &&
        c.variants.every(variant) &&
        new Set(c.variants.map((v) => v.type.toLowerCase() + "|" + v.weight))
          .size === c.variants.length,
    )
  );
}
export function validCart(cart) {
  return list(
    cart,
    (c) =>
      id(c.cakeId) &&
      name(c.name) &&
      name(c.type) &&
      cash(c.weight) &&
      string(c.message) &&
      string(c.date) &&
      (!c.date || /^\d{4}-\d{2}-\d{2}$/.test(c.date)) &&
      Number.isInteger(c.quantity) &&
      c.quantity > 0 &&
      c.quantity <= 999,
  );
}
