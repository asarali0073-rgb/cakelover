export const categories = [
  "Birthday Cakes",
  "Wedding Cakes",
  "Chocolate Cakes",
  "Cupcakes",
];
export const testimonials = []; // {name, review}
export const links = [
  ["Home", "/"],
  ["Our Cakes", "/cakes"],
  ["Custom Cakes", "/custom-cake"],
  ["Occasions", "/occasions"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
];
export function dateAfter(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function money(amount) {
  return "PKR " + amount.toLocaleString("en-PK");
}
export function whatsapp(message, business) {
  const number = business.whatsapp.replace(/\D/g, "");
  return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
}
