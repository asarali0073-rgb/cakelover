"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  UserRound,
  ShoppingCart,
  Menu,
  X,
  Heart,
  CakeSlice,
  Facebook,
  Instagram,
  Music2,
  MessageCircle,
} from "lucide-react";
import { links, whatsapp } from "./data";
import { storefront } from "./config";
import { useStudio } from "./local";
const Context = createContext();
export const useStore = () => useContext(Context);
export function Button({ href, children, ...props }) {
  return href ? (
    <Link className="btn" href={href} {...props}>
      {children}
    </Link>
  ) : (
    <button className="btn" {...props}>
      {children}
    </button>
  );
}
function Social() {
  const { business } = useStore();
  return (
    <div className="social">
      {Object.entries({
        facebook: Facebook,
        instagram: Instagram,
        tiktok: Music2,
      }).map(([name, Icon]) =>
        business[name] ? (
          <a key={name} aria-label={name} href={business[name]}>
            <Icon />
          </a>
        ) : (
          <Icon key={name} aria-label={name + " link pending"} />
        ),
      )}
    </div>
  );
}
export function Brand() {
  const { business } = useStore();
  if (
    business.brand !== "Sweet Affairs" ||
    business.tagline !== "Made with Love"
  )
    return (
      <Link href="/" className="brand wordmark">
        {business.brand}
        <small>{business.tagline}</small>
      </Link>
    );
  return (
    <Link href="/" className="brand">
      <img
        src="/wordmark.webp"
        width="1100"
        height="270"
        alt="Sweet Affairs – Made with Love"
      />
    </Link>
  );
}
function Navigation() {
  const path = usePathname();
  const { section } = useStore();
  const current =
    path.startsWith("/occasions/") || (path === "/" && section)
      ? "/occasions"
      : path;
  return links.map(([title, href]) => {
    return (
      <Link
        key={href}
        aria-current={current === href ? "page" : undefined}
        href={href}
      >
        {title}
      </Link>
    );
  });
}
function Navbar() {
  const { open, cart, products } = useStore();
  const count = cart.reduce((n, c) => n + c.quantity, 0);
  const [raised, setRaised] = useState(false);
  useEffect(() => {
    const scroll = () => setRaised(window.scrollY > 40);
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <>
      <div className="bar">
        <span>
          <Heart />
          Handmade to order by cakelover
        </span>
        <span>
          <CakeSlice />
          Freshly Baked Every Day
        </span>
        <Social />
      </div>
      <header className={raised ? "raised" : ""}>
        <button
          className="mobile"
          aria-label="Menu"
          onClick={() => open("Menu")}
        >
          <Menu />
        </button>
        <Brand />
        <nav>
          <Navigation />
        </nav>
        <button aria-label="Search" onClick={() => open("Search")}>
          <Search />
        </button>
        <button aria-label="Account" onClick={() => open("Account")}>
          <UserRound />
        </button>
        <Link className="cart" aria-label={"Cart, " + count} href="/cart">
          <ShoppingCart />
          {count > 0 && <b key={count}>{count}</b>}
        </Link>
        <Button href={products.length ? "/cakes" : "/custom-cake"}>
          Order Now
        </Button>
      </header>
    </>
  );
}
export function Contact() {
  const { business } = useStore();
  return (
    <>
      {business.email && (
        <a href={"mailto:" + business.email}>{business.email}</a>
      )}
      {business.whatsapp && (
        <a href={whatsapp("Hello " + business.brand + "!", business)}>
          Chat on WhatsApp
        </a>
      )}
      {!business.email && !business.whatsapp && (
        <Link href="/custom-cake">Custom cake enquiries</Link>
      )}
    </>
  );
}
function Footer() {
  const { business } = useStore();
  return (
    <footer>
      <div className="wrap">
        <div>
          <Brand />
          <p>Handmade cakes by cakelover, baked to order in Pakistan.</p>
          <Social />
        </div>
        <div>
          <strong>Quick Links</strong>
          <Navigation />
        </div>
        <div>
          <strong>Customer Service</strong>
          <Link href="/contact">Order enquiries</Link>
          <Link href="/custom-cake">Request a cake</Link>
          <Link href="/admin">Admin login</Link>
        </div>
        <div>
          <strong>Contact Us</strong>
          <Contact />
        </div>
        <div>
          <strong>Payment Options</strong>
          {[business.cash && "Cash", business.digital && "Digital"]
            .filter(Boolean)
            .join(" · ") || "Currently unavailable"}
        </div>
      </div>
      <small>© {business.brand}. All rights reserved.</small>
    </footer>
  );
}
function Modal({ panel, close }) {
  const ref = useRef();
  const { products, saved } = useStore();
  const [query, setQuery] = useState("");
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  function dismiss() {
    ref.current.classList.add("closing");
    setTimeout(close, 180);
  }
  return (
    <dialog
      ref={ref}
      aria-label={panel.title}
      className={panel.title === "Menu" ? "drawer" : ""}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current || e.target.closest("a")) dismiss();
      }}
    >
      <article>
        <button className="close" aria-label="Close" onClick={dismiss}>
          <X />
        </button>
        <h2>{panel.title}</h2>
        {panel.title === "Menu" && <Navigation />}
        {panel.title === "Account" && (
          <>
            <h3>Guest wishlist</h3>
            <Results
              items={products.filter((c) => saved.includes(c.id))}
              empty="No favourite cakes yet."
            />
            <Link href="/admin">Admin login</Link>
          </>
        )}

        {panel.title === "Search" && (
          <>
            <input
              aria-label="Search cakes"
              placeholder="Search cakes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Results
              items={products.filter((c) => matches(c, query))}
              empty="No cakes found."
            />
            <Button href="/cakes">Browse cakes</Button>
          </>
        )}
        {panel.content}
      </article>
    </dialog>
  );
}
export function matches(c, q) {
  return [c.name, c.category, c.flavour]
    .join(" ")
    .toLowerCase()
    .includes(q.trim().toLowerCase());
}
function Results({ items, empty }) {
  return items.length ? (
    items.map((c) => (
      <Link className="line" key={c.id} href={"/cakes/" + c.id}>
        {c.name} · {c.flavour}
      </Link>
    ))
  ) : (
    <p>{empty}</p>
  );
}
export default function Store({ children }) {
  const [section, setSection] = useState("");
  const [saved, setSaved] = useState([]);
  const [panel, setPanel] = useState(null);
  const [notice, setNotice] = useState("");
  const timer = useRef();
  const path = usePathname();
  const studio = useStudio(toast);
  const { business } = studio.config;
  const admin = path.startsWith("/admin");
  useEffect(() => {
    document.title = business.brand + " | " + business.tagline;
  }, [business]);
  useEffect(() => setPanel(null), [path, studio.config]);
  function toast(value) {
    clearTimeout(timer.current);
    setNotice(value);
    timer.current = setTimeout(() => setNotice(""), 4300);
  }
  function open(title, content) {
    setPanel({ title, content });
  }
  return (
    <Context.Provider
      value={{
        ...studio,
        ...storefront(studio.config),
        section,
        setSection,
        business,
        close: () => setPanel(null),
        saved,
        setSaved,
        open,
        toast,
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      {!admin && <Navbar />}
      <main key={path} id="main">
        {children}
      </main>
      {!admin && <Footer />}
      {!admin && business.whatsapp && (
        <a
          className="chat"
          href={whatsapp("Hello " + business.brand + "!", business)}
        >
          <MessageCircle />
          Chat on WhatsApp
        </a>
      )}
      {panel && (
        <Modal key={panel.title} panel={panel} close={() => setPanel(null)} />
      )}
      <div role="status">
        {notice && <span className="toast">{notice}</span>}
      </div>
    </Context.Provider>
  );
}
