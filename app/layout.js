import "./style.css";
import "./orders.css";
import "./occasions.css";
import Store from "./store";
export const viewport = {
  colorScheme: "light",
  themeColor: "#fcf8f8",
};
export const metadata = {
  title: "Sweet Affairs | Made with Love",
  icons: { icon: "/favicon.ico" },
  description:
    "Explore cakes and design a custom cake for your special moments in Pakistan.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Store>{children}</Store>
      </body>
    </html>
  );
}
