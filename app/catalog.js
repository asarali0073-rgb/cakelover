"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, Cake } from "lucide-react";
import { useStore, Button, matches } from "./store";
import { money, dateAfter } from "./data";
import { priceOf, uid, rounded, dateError } from "./config";
import { useRouter } from "next/navigation";
import Occasions from "./occasions";
export function Options({ list }) {
  return list.map((item) => <option key={item}>{item}</option>);
}
function CakeCard({ cake }) {
  const { saved, setSaved, open, toast } = useStore();
  const liked = saved.includes(cake.id);
  function favourite() {
    setSaved(
      liked ? saved.filter((id) => id !== cake.id) : [...saved, cake.id],
    );
    toast(liked ? "Removed from wishlist" : "Added to wishlist");
  }
  const variant = cake.variants[0];
  return (
    <article className="card">
      <button
        className="heart"
        aria-label={"Favourite " + cake.name}
        aria-pressed={liked}
        onClick={favourite}
      >
        <Heart fill={liked ? "currentColor" : "none"} />
      </button>
      <Link href={"/cakes/" + cake.id}>
        <img src={cake.photo} alt={cake.name} />
        <h3>{cake.name}</h3>
      </Link>
      {cake.rating != null && <span>★ {cake.rating}</span>}
      <p>
        {cake.flavour} · {variant.type} · {variant.weight} lb
      </p>
      <p>{cake.short}</p>
      <strong>{money(priceOf(variant))}</strong>
      {variant.promo !== null && <del> {money(variant.price)}</del>}
      <div className="actions">
        <button
          className="outline"
          onClick={() => open("Quick View", <Details cake={cake} />)}
        >
          Quick View
        </button>
        <Button
          onClick={() => open("Personalize your cake", <Details cake={cake} />)}
        >
          Add to Cart
        </Button>
      </div>
    </article>
  );
}
export function Cards({ items, empty }) {
  return items.length ? (
    <div className="grid">
      {items.map((c) => (
        <CakeCard key={c.id} cake={c} />
      ))}
    </div>
  ) : (
    <div className="empty">
      <Cake />
      <p>{empty}</p>
      <Link href="/custom-cake">Request a custom cake →</Link>
    </div>
  );
}
export function Catalog() {
  const { products, groups, tastes, ready } = useStore();
  const [category, select] = useState("");
  const [taste, filter] = useState("");
  const [query, search] = useState("");
  useEffect(() => {
    function update() {
      select(new URLSearchParams(location.search).get("category") || "");
    }
    update();
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  return (
    <>
      <section
        className="page wrap"
        style={ready && !products.length ? { minHeight: "auto" } : undefined}
      >
        <h1>Our Cakes</h1>
        {products.length > 0 && (
          <div className="filters">
            <input
              placeholder="Search cakes"
              aria-label="Search cakes"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => {
                select(e.target.value);
                history.replaceState(
                  null,
                  "",
                  e.target.value
                    ? "?category=" + encodeURIComponent(e.target.value)
                    : "/cakes",
                );
              }}
            >
              <option value="">All categories</option>
              <Options
                list={[...new Set([...groups, category].filter(Boolean))]}
              />
            </select>
            <select
              aria-label="Flavour"
              value={taste}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All flavours</option>
              <Options list={tastes} />
            </select>
          </div>
        )}
        {ready && !products.length ? (
          <p>
            Ready-made cakes are currently unavailable. Choose an idea below or{" "}
            <Link href="/custom-cake">
              <strong>request your own design</strong>
            </Link>
            .
          </p>
        ) : (
          <Cards
            items={products.filter(
              (c) =>
                (!category || category === c.category) &&
                (!taste || taste === c.flavour) &&
                matches(c, query),
            )}
            empty={
              products.length
                ? "No cakes match your filters."
                : "No cakes are listed yet."
            }
          />
        )}
      </section>
      {ready && !products.length && <Occasions />}
    </>
  );
}
export function Details({ cake }) {
  const { cart, setCart, business, toast, close, ready } = useStore();
  const router = useRouter();
  const [qty, quantity] = useState("1");
  const [choice, setChoice] = useState(0);
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");
  if (!ready) return <div className="loader" />;
  if (!cake)
    return (
      <div className="empty">
        <h1>This cake is unavailable.</h1>
        <Button href="/cakes">Browse Cakes</Button>
      </div>
    );
  const { name, photo, flavour, variants } = cake;
  const current = variants[choice] || variants[0];
  const error = dateError(date, cake.days, business.blocked);
  const weights = variants.filter((v) => v.type === current.type);
  function add(e) {
    e.preventDefault();
    if (dateError(date, cake.days, business.blocked))
      return toast("Please select an available date.");
    if (
      setCart([
        ...cart,
        {
          id: uid(),
          cakeId: cake.id,
          name,
          type: current.type,
          weight: current.weight,
          quantity: Number(qty),
          message,
          date,
        },
      ])
    ) {
      close();
      toast("Added to cart");
      router.push("/cart");
    }
  }
  return (
    <div className="details">
      <img src={photo} alt={name} />
      <form onSubmit={add}>
        <h2>{name}</h2>
        <p>{cake.description}</p>
        {cake.seasonal && <b>Seasonal cake</b>}
        <span>
          {cake.category} · {flavour}
        </span>
        <label>
          Type
          <select
            value={current.type}
            onChange={(e) => {
              const options = variants.filter((v) => v.type === e.target.value);
              const match =
                options.find((v) => v.weight === current.weight) || options[0];
              setChoice(variants.indexOf(match));
            }}
          >
            <Options list={[...new Set(variants.map((v) => v.type))]} />
          </select>
        </label>
        <label>
          Weight (lb)
          <select
            value={current.weight}
            onChange={(e) =>
              setChoice(
                variants.findIndex(
                  (v) =>
                    v.type === current.type &&
                    v.weight === Number(e.target.value),
                ),
              )
            }
          >
            <Options list={weights.map((v) => v.weight)} />
          </select>
        </label>
        <label>
          Cake message
          <input
            maxLength={100}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <label>
          Delivery date
          <input
            type="date"
            min={dateAfter(cake.days)}
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <small>Earliest date {dateAfter(cake.days)}</small>
        {date && error && <span role="alert">{error}</span>}
        <label>
          Quantity
          <input
            type="number"
            required
            min="1"
            max="999"
            value={qty}
            onChange={(e) => quantity(e.target.value)}
          />
        </label>
        <strong aria-live="polite">
          {money(priceOf(current))} × {qty || 0} ={" "}
          {money(rounded(priceOf(current) * Number(qty)))}
        </strong>
        <Button>Add to Cart</Button>
      </form>
    </div>
  );
}
export function Product({ id }) {
  const { products } = useStore();
  return (
    <section className="page wrap">
      <Details cake={products.find((c) => c.id === id)} />
    </section>
  );
}
