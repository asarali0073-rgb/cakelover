"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Pencil, Trash2, Plus, Cake } from "lucide-react";
import { useStore, Button, matches } from "../store";
import { Options } from "../catalog";
import Photo from "../photo";
import { money } from "../data";
import { priceOf, uid, amount } from "../config";
import { Check, Status, NumberField, useConfirm, updateRecord } from "./ui";

function CakeInfo({ cake }) {
  return (
    <>
      <img className="preview" src={cake.photo} alt={cake.name} />
      <p>{cake.short}</p>
      <p>{cake.description}</p>
      <p>
        {cake.category} · {cake.flavour} · {cake.days} days’ notice{" "}
        {cake.seasonal && " · Seasonal"}
      </p>
      {cake.variants.map((v, i) => (
        <p key={i}>
          {v.type} · {v.weight} lb · {money(priceOf(v))}
        </p>
      ))}
    </>
  );
}
export function CakeTable({ items, compact = false }) {
  const { config, update, products, open } = useStore();
  const confirm = useConfirm();
  if (!items.length)
    return (
      <div className="empty">
        <Cake />
        <p>
          {config.cakes.length
            ? "No cakes match these filters."
            : "No cakes yet."}
        </p>
        <Link href="/admin/cakes/new">Add a cake →</Link>
      </div>
    );
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            {!compact && <th>Flavour</th>}
            <th>Price (PKR)</th>
            <th>Availability</th>
            {!compact && <th>Featured</th>}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <td>
                <img className="thumb" src={c.photo} alt={c.name} />
              </td>
              <td>
                <button
                  className="name"
                  onClick={() => open(c.name, <CakeInfo cake={c} />)}
                >
                  {c.name}
                </button>
                {c.seasonal && <small>Seasonal</small>}
              </td>
              <td>{c.category}</td>
              {!compact && <td>{c.flavour}</td>}
              <td>
                {c.variants.length > 1 ? "From " : ""}
                {money(Math.min(...c.variants.map(priceOf)))}
              </td>
              <td>
                <Status active={products.includes(c)} />
              </td>
              {!compact && <td>{c.bestSeller ? "Yes" : "No"}</td>}
              <td>
                <div className="tools">
                  <Link
                    aria-label={"Edit " + c.name}
                    href={"/admin/cakes/" + c.id + "/edit"}
                  >
                    <Pencil />
                  </Link>
                  {!compact && (
                    <button
                      aria-label={"Delete " + c.name}
                      onClick={() =>
                        confirm(
                          "Delete cake?",
                          c.name + " will be removed from this browser.",
                          () =>
                            update(
                              {
                                cakes: config.cakes.filter(
                                  (item) => item.id !== c.id,
                                ),
                                occasions: config.occasions.map((o) => ({
                                  ...o,
                                  cakeIds: o.cakeIds.filter(
                                    (id) => id !== c.id,
                                  ),
                                })),
                              },
                              "Cake removed",
                            ),
                        )
                      }
                    >
                      <Trash2 />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function ManageCakes() {
  const { config, products } = useStore();
  const [q, search] = useState(""),
    [category, select] = useState(""),
    [flavour, filter] = useState(""),
    [status, setStatus] = useState("");
  const items = config.cakes.filter(
    (c) =>
      matches(c, q) &&
      (!category || category === c.category) &&
      (!flavour || flavour === c.flavour) &&
      (!status || products.includes(c) === (status === "Available")),
  );
  return (
    <section className="panel">
      <div className="heading">
        <h2>Catalogue ({items.length})</h2>
        <Button href="/admin/cakes/new">
          <Plus />
          Add new cake
        </Button>
      </div>
      <div className="filters">
        <input
          type="search"
          aria-label="Search cakes"
          placeholder="Search cakes"
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Category" onChange={(e) => select(e.target.value)}>
          <option value="">All categories</option>
          <Options list={config.groups.map((g) => g.name)} />
        </select>
        <select aria-label="Flavour" onChange={(e) => filter(e.target.value)}>
          <option value="">All flavours</option>
          <Options list={config.tastes.map((g) => g.name)} />
        </select>
        <select
          aria-label="Availability"
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option>Available</option>
          <option>Unavailable</option>
        </select>
      </div>
      <CakeTable items={items} />
    </section>
  );
}
export function Prices({ cake }) {
  const [rows, setRows] = useState(
    () => cake?.variants.map((v, i) => ({ ...v, key: i })) || [{ key: 0 }],
  );
  return (
    <div className="prices">
      <h3>Types, weights and prices</h3>
      <p>
        Set the full base price for each combination. A lower promotional price
        overrides it.
      </p>
      {rows.map((v, i) => (
        <fieldset key={v.key}>
          <legend>Option {i + 1}</legend>
          <label>
            Cake type
            <input name="type" required defaultValue={v.type} maxLength={60} />
          </label>
          <NumberField
            name="weight"
            label="Weight (lb)"
            min={0.01}
            required
            value={v.weight}
          />
          <NumberField
            name="price"
            label="Base (PKR)"
            min={0.01}
            required
            value={v.price}
          />
          <NumberField name="promo" label="Promo (PKR)" value={v.promo} />
          {rows.length > 1 && (
            <button
              type="button"
              aria-label={"Remove option " + (i + 1)}
              onClick={() => setRows(rows.filter((r) => r.key !== v.key))}
            >
              <Trash2 />
            </button>
          )}
        </fieldset>
      ))}
      <button
        type="button"
        className="outline"
        onClick={() => setRows([...rows, { key: uid() }])}
      >
        + Add price option
      </button>
    </div>
  );
}
export function readPrices(data, toast) {
  const weights = data.getAll("weight"),
    prices = data.getAll("price"),
    promos = data.getAll("promo");
  const variants = data.getAll("type").map((type, i) => ({
    type: type.trim(),
    weight: Number(weights[i]),
    price: Number(prices[i]),
    promo: amount(promos[i]),
  }));
  const seen = new Set();
  for (const v of variants) {
    const key = v.type.toLowerCase() + "|" + v.weight;
    if (!v.type || seen.has(key)) {
      toast("Provide a unique type and weight for every option.");
      return null;
    }
    if (v.promo !== null && v.promo >= v.price) {
      toast("The promotional price must be below the base price.");
      return null;
    }
    seen.add(key);
  }
  return variants;
}
export function Editor({ id }) {
  const router = useRouter();
  const { config, update, toast } = useStore();
  const cake = config.cakes.find((c) => c.id === id);
  const original = useRef(cake);
  const [photo, change] = useState(cake?.photo || "");
  if (id && !cake) return <Button href="/admin/cakes">Return to cakes</Button>;
  const missing = !config.groups.length || !config.tastes.length;
  function submit(e) {
    e.preventDefault();
    if (missing) return toast("Create a category and a flavour first.");
    if (JSON.stringify(original.current) !== JSON.stringify(cake))
      return toast("This cake changed in a different tab. Reopen the editor.");
    const data = new FormData(e.currentTarget);
    const variants = readPrices(data, toast);
    if (!variants) return;
    const get = (key) => data.get(key)?.trim();
    const item = {
      ...(cake || {}),
      id: id || uid(),
      name: get("name"),
      short: get("short"),
      description: get("description"),
      category: get("category"),
      flavour: get("flavour"),
      days: Number(get("days")),
      photo,
      available: data.has("available"),
      seasonal: data.has("seasonal"),
      bestSeller: data.has("feature"),
      variants,
    };
    if (update({ cakes: updateRecord(config.cakes, item) }, "Cake saved"))
      router.push("/admin/cakes");
  }
  return (
    <form onSubmit={submit} className="panel productForm">
      {missing && (
        <p className="hint">
          Before adding a cake, configure{" "}
          <Link href="/admin/categories">categories</Link> and{" "}
          <Link href="/admin/flavours">flavours</Link>.
        </p>
      )}
      <div className="adminPair">
        <div className="stack">
          <h2>Cake details</h2>
          <label>
            Cake name
            <input
              required
              name="name"
              defaultValue={cake?.name}
              maxLength={100}
            />
          </label>
          <label>
            Short description
            <input
              required
              name="short"
              defaultValue={cake?.short}
              maxLength={160}
            />
          </label>
          <label>
            Detailed description
            <textarea
              required
              name="description"
              defaultValue={cake?.description}
              rows={4}
              maxLength={1600}
            />
          </label>
          <div className="pair">
            {[
              ["groups", "Category", "category"],
              ["tastes", "Flavour", "flavour"],
            ].map(([key, label, field]) => (
              <label key={key}>
                {label}
                <select name={field} required defaultValue={cake?.[field]}>
                  {config[key].map((i) => (
                    <option key={i.id} value={i.name}>
                      {i.name}
                      {!i.active && " (inactive)"}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
        <div className="stack">
          <h2>Storefront</h2>
          <Photo required label="Cake photo" value={photo} onChange={change} />
          <NumberField
            days
            required
            name="days"
            label="Preparation notice (days)"
            value={cake?.days ?? config.business.defaultDays}
          />
          <Check
            label="Available"
            name="available"
            value={cake?.available ?? true}
          />
          <Check
            label="Featured in Best Sellers"
            name="feature"
            value={cake?.bestSeller}
          />
          <Check label="Seasonal" name="seasonal" value={cake?.seasonal} />
          <small>Inactive categories and flavours hide their cakes.</small>
        </div>
      </div>
      <Prices cake={cake} />
      <div className="actions">
        <Button disabled={missing}>Save Cake</Button>
        <Link href="/admin/cakes">Cancel</Link>
      </div>
    </form>
  );
}
