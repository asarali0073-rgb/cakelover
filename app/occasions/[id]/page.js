"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CakeSlice,
  Palette,
} from "lucide-react";
import { Button, useStore } from "../../store";
import { Cards } from "../../catalog";
import { money } from "../../data";
import { designLink, occasionTerms } from "../../celebrations";

export default function OccasionDetail() {
  const { id } = useParams();
  const { occasions, ready, business, products, tastes } = useStore();
  const [selected, select] = useState("");
  if (!ready)
    return <div className="loader" role="status" aria-label="Loading" />;
  const item = occasions.find((o) => o.id === id);
  if (!item)
    return (
      <div className="wrap page empty">
        <h1>This occasion is unavailable</h1>
        <Button href="/occasions">Browse all occasions</Button>
      </div>
    );
  const { designs, name, tips, description, cakeIds } = item;
  const current = designs.find((d) => d.id === selected) || designs[0];
  const related = products.filter((cake) => cakeIds.includes(cake.id));
  const { rate, days } = occasionTerms(item, business);
  return (
    <div className="occasionBook">
      <div className="wrap occasionDetail">
        <Link href="/occasions" className="occasionAll">
          <ArrowLeft size={18} /> All occasions
        </Link>
        <div className="occasionSpread">
          <figure>
            <img
              className="occasionMain"
              key={current.id}
              src={current.photo}
              alt={current.idea}
            />
            {designs.length > 1 && (
              <div
                className="designThumbs"
                role="group"
                aria-label="Cake designs"
              >
                {designs.map((d, i) => (
                  <button
                    key={d.id}
                    aria-pressed={current.id === d.id}
                    aria-label={"View design " + (i + 1)}
                    onClick={() => select(d.id)}
                  >
                    <img src={d.photo} alt={d.idea} />
                  </button>
                ))}
              </div>
            )}
            <figcaption aria-live="polite">{current.idea}</figcaption>
          </figure>
          <div className="occasionInfo">
            <h1>{name}</h1>
            <p>{description}</p>
            <div className="occasionTerms">
              <strong>
                <CakeSlice />
                {rate == null ? "Price on request" : money(rate) + " / lb"}
              </strong>
              <strong>
                <CalendarDays />
                At least {days} days’ notice
              </strong>
            </div>
            {!!business.customFee && (
              <p>Customization fee of {money(business.customFee)} per cake.</p>
            )}
            {tips && (
              <>
                <h2>
                  <Palette /> Make it yours
                </h2>
                <p>{tips}</p>
              </>
            )}
            {tastes.length > 0 && (
              <p>
                <b>Available flavours</b>
                <br />
                {tastes.join(" · ")}
              </p>
            )}
            <Button href={designLink(item, current)}>
              Customize this cake <ArrowRight size={18} />
            </Button>
            <small>
              Choose your flavour, weight and date, then review your request
              before sending it on WhatsApp.
            </small>
          </div>
        </div>
        {related.length > 0 && (
          <section className="occasionRelated">
            <h2>Available cakes for this occasion</h2>
            <Cards items={related} />
          </section>
        )}
      </div>
    </div>
  );
}
