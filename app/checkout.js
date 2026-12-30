"use client";
import { useState, useEffect } from "react";
import {
  Truck,
  Store,
  CreditCard,
  Banknote,
  Trash2,
  Minus,
  Plus,
} from "lucide-react";
import { useStore, Button } from "./store";
import { dateAfter, money, whatsapp } from "./data";
import { dateError, priceOf, rounded } from "./config";
import Photo from "./photo";
import { occasionTerms } from "./celebrations";

export function CustomOrder({ occasion, design, category }) {
  const { ready, occasions, business } = useStore();
  if (!ready)
    return <div className="loader" role="status" aria-label="Loading" />;
  const item = occasions.find((o) => o.id === occasion);
  const picture = design
    ? item?.designs.find((d) => d.id === design)
    : item?.designs[0];
  if (occasion && !picture)
    return (
      <section className="page wrap empty">
        <h1>This design is unavailable</h1>
        <p>You can choose another design or request your own cake.</p>
        <Button href="/occasions">Browse occasions</Button>
      </section>
    );
  const inspiration = item && {
    ...picture,
    name: item.name,
    ...occasionTerms(item, business),
  };
  return (
    <Checkout
      custom
      key={JSON.stringify([occasion, design, category])}
      inspiration={inspiration}
      category={category}
    />
  );
}

function Choice({ label, options, value, choose }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      {options.map(([name, Icon]) => (
        <label key={name}>
          <input
            type="radio"
            name={label}
            checked={name === value}
            onChange={() => choose(name)}
          />
          <Icon />
          {name}
        </label>
      ))}
    </fieldset>
  );
}
function CartRow({ line, cake, variant, change, remove, delivery }) {
  const { business } = useStore();
  const days = cake && Math.max(cake.days, delivery ? business.defaultDays : 0);
  const error = cake && dateError(line.date, days, business.blocked);
  return (
    <section className="basket">
      {cake && <img src={cake.photo} alt="" />}
      <div>
        <h3>{cake?.name || line.name}</h3>
        <p>
          {line.type} · {line.weight} lb {cake && " · " + cake.flavour}
        </p>
        {line.message && <p>{line.message}</p>}
        {variant ? (
          <>
            <strong key={line.quantity}>
              {money(priceOf(variant))} × {line.quantity} ={" "}
              {money(rounded(priceOf(variant) * line.quantity))}
            </strong>
            <div className="stepper">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={line.quantity <= 1}
                onClick={() => change({ quantity: line.quantity - 1 })}
              >
                <Minus />
              </button>
              {line.quantity}
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={line.quantity >= 999}
                onClick={() => change({ quantity: line.quantity + 1 })}
              >
                <Plus />
              </button>
            </div>
            <label>
              Order date
              <input
                required
                type="date"
                value={line.date}
                min={dateAfter(days)}
                onChange={(e) => change({ date: e.target.value })}
              />
            </label>
            {error && <span role="alert">{error}</span>}
          </>
        ) : (
          <p role="alert">This option is unavailable. Remove it to continue.</p>
        )}
      </div>
      <button type="button" aria-label="Remove cake" onClick={remove}>
        <Trash2 />
      </button>
    </section>
  );
}
function summarize({
  custom,
  lines,
  b,
  fields,
  method,
  payment,
  image,
  quantity,
}) {
  const delivery = method === "Home Delivery";
  const breakdown = [];
  let total = 0,
    quote = false;
  function charge(label, value) {
    if (value == null) {
      quote = true;
      breakdown.push(label + " · confirm with baker");
      return;
    }
    total += rounded(value);
    breakdown.push(label + " · " + money(rounded(value)));
  }
  if (custom) {
    const weight = Number(fields["Weight (lb)"] || 0);
    const rate = b.customRate;
    charge(
      "Custom cake × " +
        quantity +
        (rate != null ? " at " + money(rate) + "/lb" : ""),
      rate != null && weight ? rate * weight * quantity : null,
    );
    if (b.customFee !== null)
      charge("Customization × " + quantity, b.customFee * quantity);
  } else {
    for (const { line, cake, variant } of lines) {
      if (!variant) {
        quote = true;
        breakdown.push(line.name + " · unavailable");
        continue;
      }
      const price = priceOf(variant);
      charge(
        [
          cake.name,
          cake.flavour,
          line.type,
          line.weight + " lb",
          money(price) + " × " + line.quantity,
        ].join(" · "),
        price * line.quantity,
      );
      breakdown.push(
        "Date: " + line.date,
        "Cake message: " + (line.message || "None"),
      );
    }
  }
  if (delivery) charge("Home delivery", b.deliveryFee);
  const output = [
    b.brand + " — " + (custom ? "Custom cake request" : "Cake order"),
    ...Object.entries(fields)
      .filter(
        ([key, value]) =>
          value.trim() &&
          (delivery ||
            ![
              "Street address",
              "Area / locality",
              "Delivery instructions",
            ].includes(key)),
      )
      .map(([key, value]) => key + ": " + value.trim()),
    "Fulfilment: " + method,
    "Payment: " + payment,
    ...breakdown,
    quote && total > 0 ? "Subtotal: " + money(rounded(total)) : "",
    quote
      ? "Final total to be confirmed by the baker"
      : "Total: " + money(rounded(total)),
    image ? "Reference image to follow." : "",
  ];
  return output.filter(Boolean).join("\n");
}
export default function Checkout({ custom = false, inspiration, category }) {
  const {
    business: b,
    cart,
    setCart,
    products,
    ready,
    tastes,
    groups,
    config,
    toast,
  } = useStore();
  const [fields, setFields] = useState(() => {
    if (!custom) return {};
    const initial = { Quantity: "1" };
    if (inspiration) {
      initial["Cake theme"] = inspiration.name;
      initial["Cake description"] = inspiration.idea;
    } else if (category && groups.includes(category))
      initial["Cake type"] = category;
    return initial;
  });
  const [image, setImage] = useState("");
  const [selected, setMethod] = useState("");
  const [preference, setPayment] = useState("");
  const [review, setReview] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setReview(false);
  }, [config, cart]);
  if (!ready)
    return <div className="loader" role="status" aria-label="Loading" />;
  if (!custom && !cart.length)
    return (
      <section className="wrap page">
        <h1>Your Cart</h1>
        <div className="empty">
          <p>Your cart is empty.</p>
          <Button href="/cakes">Explore Cakes</Button>
        </div>
      </section>
    );
  const methods = [
    b.delivery && ["Home Delivery", Truck],
    b.pickup && ["Customer Pickup", Store],
  ].filter(Boolean);
  const payments = [
    b.cash && ["Cash Payment", Banknote],
    b.digital && ["Digital Payment", CreditCard],
  ].filter(Boolean);
  const method =
    methods.find(([m]) => m === selected)?.[0] || methods[0]?.[0] || "";
  const payment =
    payments.find(([p]) => p === preference)?.[0] || payments[0]?.[0] || "";
  const lines = custom
    ? []
    : cart.map((line) => {
        const cake = products.find((c) => c.id === line.cakeId);
        const variant = cake?.variants.find(
          (v) => v.type === line.type && v.weight === line.weight,
        );
        return { line, cake, variant };
      });
  const notice = Math.max(
    b.notice,
    inspiration?.days ?? 0,
    method === "Home Delivery" ? b.defaultDays : 0,
  );
  function validate() {
    if (!method || !payment) return "Ordering is currently unavailable.";
    if (custom) {
      if (config.tastes.length && !tastes.includes(fields.Flavour))
        return "Select an available flavour.";
      return dateError(fields["Order date"], notice, b.blocked);
    }
    for (const { line, cake, variant } of lines) {
      if (!variant) return "Remove unavailable items to continue.";
      const issue = dateError(
        line.date,
        Math.max(cake.days, method === "Home Delivery" ? b.defaultDays : 0),
        b.blocked,
      );
      if (issue) return issue;
    }
    return "";
  }
  const quantity = Number(fields.Quantity || 1);
  const summary = summarize({
    custom,
    lines,
    b: inspiration ? { ...b, customRate: inspiration.rate } : b,
    fields,
    method,
    payment,
    image,
    quantity,
  });
  function field(name, props = {}) {
    const { multiline, ...attrs } = props;
    const Tag = multiline ? "textarea" : "input";
    return (
      <label>
        {name}
        <Tag
          name={name}
          maxLength={multiline ? 360 : 100}
          {...attrs}
          value={fields[name] ?? ""}
          onChange={(e) => {
            setFields({ ...fields, [name]: e.target.value });
            setError("");
            e.target.setCustomValidity(
              attrs.required && !e.target.value.trim()
                ? "Please enter " + name.toLowerCase() + "."
                : "",
            );
          }}
        />
      </label>
    );
  }
  const date = fields["Order date"];
  const issue = date && dateError(date, notice, b.blocked);
  function submit(e) {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      toast(problem);
      return;
    }
    setReview(true);
    window.scrollTo(0, 0);
  }
  return (
    <section className="page wrap order">
      <h1>
        {review ? "Review your order" : custom ? "Custom Cake" : "Your Cart"}
      </h1>
      <div className="orderGrid">
        <form className="panel" onSubmit={submit} hidden={review}>
          {!custom &&
            lines.map((item) => (
              <CartRow
                key={item.line.id}
                {...item}
                delivery={method === "Home Delivery"}
                change={(patch) =>
                  setCart(
                    cart.map((c) =>
                      c.id === item.line.id ? { ...c, ...patch } : c,
                    ),
                  )
                }
                remove={() =>
                  setCart(cart.filter((c) => c.id !== item.line.id))
                }
              />
            ))}
          <h3>Contact details</h3>
          <div className="pair">
            {field("Customer name", { required: true, autoComplete: "name" })}
            {field("Phone number", {
              type: "tel",
              required: true,
              autoComplete: "tel",
              pattern: "[+]?(?:[0-9] *){7,15}",
              title:
                "Enter 7 to 15 digits, with optional spaces and country code.",
            })}
          </div>
          {custom && (
            <>
              <h3>Design your cake</h3>
              {inspiration && (
                <div className="designNote">
                  <img
                    src={inspiration.photo}
                    alt={inspiration.name + " cake inspiration"}
                  />
                  <span>
                    Use this {inspiration.name.toLowerCase()} design as a
                    starting point. You can edit the theme and description
                    below.
                  </span>
                </div>
              )}
              <div className="pair">
                {config.tastes.length ? (
                  <label>
                    Flavour
                    <select
                      name="Flavour"
                      required
                      value={fields.Flavour || ""}
                      onChange={(e) =>
                        setFields({ ...fields, Flavour: e.target.value })
                      }
                    >
                      <option value="">Choose flavour</option>
                      {tastes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                ) : (
                  field("Flavour", { required: true })
                )}
                {field("Weight (lb)", {
                  type: "number",
                  required: true,
                  min: 0.01,
                  step: 0.01,
                  max: 10000,
                })}
                {field("Cake type")}
                {field("Quantity", {
                  type: "number",
                  min: 1,
                  max: 999,
                  required: true,
                })}
                {field("Frosting type")}
                {field("Cake colour")}
                {field("Cake theme")}
                {field("Cake message")}
              </div>
              {field("Cake description", { multiline: true, required: true })}
              {field("Decoration preferences")}
              <Photo value={image} onChange={setImage} />
              <small>
                Attach the original image manually when the WhatsApp chat opens.
              </small>
              {field("Order date", {
                type: "date",
                min: dateAfter(notice),
                required: true,
              })}
              <small>
                Allow at least {notice} days. Earliest possible date is{" "}
                {dateAfter(notice)}.
              </small>
              {issue && <span role="alert">{issue}</span>}
            </>
          )}
          <Choice
            label="Fulfilment"
            options={methods}
            value={method}
            choose={setMethod}
          />
          {method === "Home Delivery" ? (
            <div className="deliveryFields">
              {field("Street address", {
                required: true,
                autoComplete: "street-address",
              })}
              {field("Area / locality", { required: true })}
              {field("Delivery instructions")}
            </div>
          ) : (
            method && (
              <p>
                Pickup arrangements will be confirmed through WhatsApp.{" "}
                {b.pickupNote}
              </p>
            )
          )}
          <Choice
            label="Payment preference"
            options={payments}
            value={payment}
            choose={setPayment}
          />
          {payment === "Digital Payment" && (
            <p>The baker will confirm payment instructions through WhatsApp.</p>
          )}
          {field("Special instructions", { multiline: true })}
          {(!payment || !method) && (
            <span role="alert">Ordering is currently unavailable.</span>
          )}
          {error && <span role="alert">{error}</span>}
          <Button disabled={!payment || !method}>Review Order</Button>
        </form>
        <article className="panel receipt" aria-live="polite">
          {custom && !image && !review && (
            <img
              className="inspiration"
              src={inspiration?.photo || "/process.webp"}
              alt={
                inspiration
                  ? inspiration.name + " cake design"
                  : "Buttercream piping inspiration"
              }
            />
          )}
          <h3>Order summary</h3>
          <p className="summary">{summary}</p>
          {image && (
            <>
              <img className="preview" src={image} alt="Your reference" />
              <p>Attach this image manually in WhatsApp.</p>
            </>
          )}
          {review && (
            <>
              <button className="outline" onClick={() => setReview(false)}>
                Edit details
              </button>
              {!b.whatsapp && (
                <p>Choose the baker as the recipient in WhatsApp.</p>
              )}
              <a
                className="btn"
                href={whatsapp(summary, b)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  const issue = validate();
                  if (issue) {
                    e.preventDefault();
                    setReview(false);
                    toast(issue);
                  }
                }}
              >
                Continue to WhatsApp
              </a>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
