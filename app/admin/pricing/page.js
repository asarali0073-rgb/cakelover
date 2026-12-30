"use client";
import { useState } from "react";
import { Button, useStore } from "../../store";
import { amount } from "../../config";
import { NumberField, updateRecord } from "../ui";
import { Prices, readPrices } from "../products";
export default function Pricing() {
  const { config, business, update, toast } = useStore();
  const [selected, select] = useState("");
  const cake = config.cakes.find((c) => c.id === selected) || config.cakes[0];
  function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    update({
      business: {
        ...business,
        customRate: amount(data.get("rate")),
        customFee: amount(data.get("fee")),
        deliveryFee: amount(data.get("delivery")),
      },
    });
  }
  function savePrices(e) {
    e.preventDefault();
    const variants = readPrices(new FormData(e.currentTarget), toast);
    if (variants)
      update({ cakes: updateRecord(config.cakes, { ...cake, variants }) });
  }
  return (
    <>
      <form className="panel" onSubmit={save}>
        <h2>Order charges</h2>
        <p>
          Leave the custom rate or delivery fee blank to confirm it by WhatsApp.
          The optional customization fee applies to each custom cake.
        </p>
        <div className="trio">
          <NumberField
            label="Custom base per lb (PKR)"
            name="rate"
            value={business.customRate}
          />
          <NumberField
            label="Customization (PKR)"
            name="fee"
            value={business.customFee}
          />
          <NumberField
            label="Delivery per order (PKR)"
            name="delivery"
            value={business.deliveryFee}
          />
        </div>
        <div>
          <Button>Save charges</Button>
        </div>
      </form>
      <section className="panel">
        <h2>Ready-made cakes</h2>
        {cake ? (
          <>
            <label>
              Choose cake
              <select value={cake.id} onChange={(e) => select(e.target.value)}>
                {config.cakes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.flavour}
                  </option>
                ))}
              </select>
            </label>
            <form key={cake.id} onSubmit={savePrices}>
              <Prices cake={cake} />
              <div>
                <Button>Save prices</Button>
              </div>
            </form>
          </>
        ) : (
          <Button href="/admin/cakes/new">Add a cake to set prices</Button>
        )}
      </section>
    </>
  );
}
