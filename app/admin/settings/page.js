"use client";
import { useState } from "react";
import { Button, useStore } from "../../store";
import { amount, initial, validConfig } from "../../config";
import { Check, NumberField, useConfirm } from "../ui";
function Backups() {
  const { config, update, toast, setCart, setSaved } = useStore();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(config, null, 2)], { type: "application/json" }),
    );
    link.download = "sweet-affairs.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  async function restore(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setBusy(true);
    try {
      if (file.size > 6 * 1024 * 1024) throw Error();
      const next = JSON.parse(await file.text());
      if (!validConfig(next)) throw Error();
      next.occasions ??= initial.occasions;
      const photos = [
        ...next.cakes,
        ...next.groups,
        ...next.gallery,
        ...next.occasions.flatMap((o) => o.designs),
      ];
      for (const item of photos) {
        if (!item.photo?.startsWith("data:")) continue;
        const img = new Image();
        img.src = item.photo;
        await img.decode();
      }
      confirm(
        "Replace studio data?",
        "Import " +
          next.cakes.length +
          " cakes, " +
          next.occasions.length +
          " occasions, images and settings from this backup?",
        () => update(next, "Backup restored"),
      );
    } catch {
      toast("Invalid backup. Choose a valid Sweet Affairs export under 6 MB.");
    } finally {
      setBusy(false);
    }
  }
  function reset() {
    confirm(
      "Reset this browser?",
        "This clears local products, images, flavours, preferences and cart, and restores two demo cakes, four categories and six occasions.",
      () => {
        if (update(initial, "Studio reset")) {
          setCart([]);
          setSaved([]);
        }
      },
    );
  }
  return (
    <section className="panel stack">
      <h2>Browser storage & backups</h2>
      <p>
        Only this browser on this site can see these changes. Clearing site data
        removes them. Photos are compressed before saving. Storage limits vary
        by browser. Export a backup and reduce photo sizes if storage fills up.
      </p>
      <small>
        Configuration size:{" "}
        {(new Blob([JSON.stringify(config)]).size / 1048576).toFixed(2)} MiB.
        The JSON backup contains settings, occasions, catalogue and image data.
        Cart items and orders are excluded.
      </small>
      <div className="actions">
        <button className="outline" onClick={download}>
          Export JSON
        </button>
        <button onClick={reset}>Reset studio</button>
      </div>
      <label>
        Import JSON
        <input
          disabled={busy}
          type="file"
          accept=".json,application/json"
          onChange={restore}
        />
      </label>
      {busy && <span>Checking backup…</span>}
    </section>
  );
}
export default function Settings() {
  const { business: b, update, toast } = useStore();
  function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const business = { ...b };
    for (const name of [
      "brand",
      "tagline",
      "email",
      "whatsapp",
      "instagram",
      "facebook",
      "tiktok",
      "pickupNote",
    ])
      business[name] = data.get(name).trim();
    business.whatsapp = business.whatsapp.replace(/[\s()-]/g, "");
    if (business.whatsapp && !/^\+?[1-9]\d{6,14}$/.test(business.whatsapp))
      return toast(
        "Include the international country code in the WhatsApp number.",
      );
    for (const name of ["delivery", "pickup", "cash", "digital"])
      business[name] = data.has(name);
    business.notice = Number(data.get("notice"));
    business.defaultDays = Number(data.get("defaultDays"));
    business.deliveryFee = amount(data.get("deliveryFee"));
    update({ business });
  }
  const text = (name, label, type = "text", required = false) => (
    <label>
      {label}
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={b[name]}
        maxLength={type === "url" ? 500 : 100}
        pattern={type === "url" ? "https?://.+" : undefined}
      />
    </label>
  );
  return (
    <>
      <form className="panel" key={JSON.stringify(b)} onSubmit={save}>
        <h2>Business settings</h2>
        <div className="pair">
          {text("brand", "Brand name", "text", true)}
          {text("tagline", "Tagline", "text", true)}
          {text("whatsapp", "WhatsApp number with country code", "tel")}
          {text("email", "Contact email", "email")}
          {text("instagram", "Instagram URL", "url")}
          {text("facebook", "Facebook URL", "url")}
          {text("tiktok", "TikTok URL", "url")}
        </div>
        <h3>Fulfilment and payment</h3>
        <div className="pair">
          {[
            ["delivery", "Home Delivery"],
            ["pickup", "Customer Pickup"],
            ["cash", "Cash Payment"],
            ["digital", "Digital Payment"],
          ].map(([key, label]) => (
            <Check label={label} name={key} key={key} value={b[key]} />
          ))}
        </div>
        <small>
          Orders pause when all payment or fulfilment options are disabled.
        </small>
        <div className="trio">
          <NumberField
            name="notice"
            label="Custom notice (days)"
            min={2}
            days
            required
            value={b.notice}
          />
          <NumberField
            name="defaultDays"
            label="Default delivery notice (days)"
            days
            required
            value={b.defaultDays}
          />
          <NumberField
            name="deliveryFee"
            label="Delivery charge (PKR)"
            value={b.deliveryFee}
          />
        </div>
        <label>
          Pickup instructions
          <textarea
            name="pickupNote"
            defaultValue={b.pickupNote}
            maxLength={400}
          />
        </label>
        <div>
          <Button>Save settings</Button>
        </div>
      </form>
      <Backups />
    </>
  );
}
