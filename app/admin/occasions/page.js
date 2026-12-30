"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  ImagePlus,
} from "lucide-react";
import { useStore, Button } from "../../store";
import { amount, uid } from "../../config";
import { money } from "../../data";
import { occasionTerms } from "../../celebrations";
import Photo from "../../photo";
import { Check, NumberField, useConfirm, updateRecord } from "../ui";

function blankDesign() {
  return { id: uid(), photo: "", idea: "" };
}

function OccasionEditor({ original, close }) {
  const { config, business, update, toast } = useStore();
  const { occasions, cakes } = config;
  const [designs, setDesigns] = useState(
    () => original?.designs || [blankDesign()],
  );
  const [error, setError] = useState("");
  function change(id, patch) {
    setError("");
    setDesigns((items) =>
      items.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    );
  }
  function save(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = form.get("name").trim();
    const description = form.get("description").trim();
    function fail(message) {
      setError(message);
      toast(message);
    }
    if (original && JSON.stringify(occasions.find((o) => o.id === original.id)) !== JSON.stringify(original))
      return fail(
        "This occasion changed in another tab. Cancel and reopen the latest version.",
      );
    if (
      !name ||
      !description ||
      designs.some((d) => !d.photo || !d.idea.trim())
    )
      return fail(
        "Add a name, a description and a picture with a caption for each design.",
      );
    if (
      occasions.some(
        (o) => o !== original && o.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return fail("An occasion with this name already exists.");
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id =
      original?.id ||
      (slug && !occasions.some((o) => o.id === slug) ? slug : uid());
    const item = {
      id,
      name,
      description,
      tips: form.get("tips").trim(),
      rate: amount(form.get("rate")),
      days: amount(form.get("days")),
      active: form.has("active"),
      cakeIds: form.getAll("cake"),
      designs: designs.map((d) => ({ ...d, idea: d.idea.trim() })),
    };
    if (update({ occasions: updateRecord(occasions, item) }, name + " saved"))
      close();
  }
  return (
    <form className="panel occasionEditor" onSubmit={save}>
      <div className="heading">
        <h2>{original ? "Edit " + original.name : "New occasion"}</h2>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </div>
      <label>
        Occasion name
        <input
          name="name"
          placeholder="e.g. Engagement"
          required
          maxLength={50}
          defaultValue={original?.name}
        />
      </label>
      <label>
        Description
        <textarea
          name="description"
          required
          rows={3}
          maxLength={600}
          defaultValue={original?.description}
          placeholder="Introduce the celebration and the cakes you make for it."
        />
      </label>
      <label>
        Personalization tips (optional)
        <textarea
          name="tips"
          rows={3}
          maxLength={600}
          defaultValue={original?.tips}
          placeholder="What should customers tell you about colours, toppers, names or servings?"
        />
      </label>
      <div>
        <div className="pair">
          <NumberField
            name="rate"
            label="Custom rate (PKR per lb)"
            min={0.01}
            value={original?.rate}
            placeholder={
              business.customRate == null
                ? "Price on request"
                : money(business.customRate)
            }
          />
          <NumberField
            name="days"
            label="Preparation time (days)"
            days
            min={2}
            value={original?.days}
            placeholder={String(business.notice)}
          />
        </div>
        <small>
          Leave these blank to use studio settings. Your minimum notice of{" "}
          {business.notice} days always applies. Customization and delivery fees
          are separate.
        </small>
      </div>
      <section>
        <h3>Cake photos</h3>
        <p>
          The first photo is the cover. Customers can choose any photo to start
          their order with its caption.
        </p>
        {designs.map((design, i) => (
          <div className="designEditor" key={design.id}>
            <div className="heading">
              <b>{i === 0 ? "Cover photo" : "Design " + (i + 1)}</b>
              <div className="tools">
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDesigns([
                        design,
                        ...designs.filter((d) => d.id !== design.id),
                      ])
                    }
                  >
                    Make cover
                  </button>
                )}
                {designs.length > 1 && (
                  <button
                    type="button"
                    aria-label={"Remove photo " + (i + 1)}
                    onClick={() =>
                      setDesigns(designs.filter((d) => d.id !== design.id))
                    }
                  >
                    <Trash2 />
                  </button>
                )}
              </div>
            </div>
            <div className="pair">
              <Photo
                required
                value={design.photo}
                label={design.photo ? "Replace photo" : "Upload photo"}
                onChange={(photo) => change(design.id, { photo })}
              />
              <label>
                Design caption
                <textarea
                  required
                  maxLength={360}
                  rows={5}
                  value={design.idea}
                  onChange={(e) => change(design.id, { idea: e.target.value })}
                  placeholder="Describe the colours, shape and decorations on this cake."
                />
              </label>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="outline"
          onClick={() => setDesigns([...designs, blankDesign()])}
        >
          <ImagePlus /> Add another photo
        </button>
      </section>
      <section>
        <h3>Related cakes</h3>
        <p>
          Choose ready-made cakes to show on this page. Only available products
          will appear.
        </p>
        {cakes.length ? (
          <div className="cakeChecks">
            {cakes.map((c) => (
              <label className="check" key={c.id}>
                <input
                  type="checkbox"
                  name="cake"
                  value={c.id}
                  defaultChecked={original?.cakeIds.includes(c.id)}
                />
                <img className="thumb" alt="" src={c.photo} />
                {c.name}
              </label>
            ))}
          </div>
        ) : (
          <small>
            You can link products here once you add them in Manage Cakes.
          </small>
        )}
      </section>
      <Check
        name="active"
        label="Show on website and homepage carousel"
        value={original?.active ?? true}
      />
      {error && <span role="alert">{error}</span>}
      <div className="actions">
        <Button>Save occasion</Button>
        <button className="outline" type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function ManageOccasions() {
  const {
    config: { occasions },
    update,
    business,
  } = useStore();
  const [editor, edit] = useState(null);
  const confirm = useConfirm();
  function openEditor(item) {
    edit(item);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function move(index, delta) {
    const next = [...occasions];
    next.splice(index + delta, 0, ...next.splice(index, 1));
    update({ occasions: next }, "Display order saved");
  }
  if (editor)
    return (
      <OccasionEditor original={editor.item} close={() => openEditor(null)} />
    );
  return (
    <section className="panel occasionAdmin">
      <div className="heading">
        <div>
          <h2>Occasion collections</h2>
          <p>
            {occasions.filter((o) => o.active).length} of {occasions.length}{" "}
            visible ·{" "}
            <Link href="/occasions">
              View website <ExternalLink />
            </Link>
          </p>
        </div>
        <Button onClick={() => openEditor({})}>
          <Plus />
          Add occasion
        </Button>
      </div>
      {!occasions.length && (
        <div className="empty">
          Add your first occasion and upload a cake photo.
        </div>
      )}
      {occasions.map((o, i) => {
        const { rate, days } = occasionTerms(o, business);
        return (
          <article key={o.id} className="occasionRecord">
            <img src={o.designs[0].photo} alt={o.designs[0].idea} />
            <div>
              <div className="actions">
                <strong>{o.name}</strong>
                <span className={o.active ? "badge on" : "badge"}>
                  {o.active ? "Visible" : "Hidden"}
                </span>
              </div>
              <small>
                {o.designs.length} {o.designs.length === 1 ? "photo" : "photos"}{" "}
                · {rate == null ? "Price on request" : money(rate) + " / lb"} ·{" "}
                {days} days’ notice
              </small>
              {o.active && (
                <Link href={"/occasions/" + o.id}>View details →</Link>
              )}
            </div>
            <div className="tools">
              <button
                className="outline"
                aria-label={"Edit " + o.name}
                onClick={() => openEditor({ item: o })}
              >
                <Pencil /> Edit
              </button>
              <button
                aria-label={(o.active ? "Hide " : "Show ") + o.name}
                title={o.active ? "Hide on website" : "Show on website"}
                onClick={() =>
                  update({
                    occasions: updateRecord(occasions, {
                      ...o,
                      active: !o.active,
                    }),
                  })
                }
              >
                {o.active ? <EyeOff /> : <Eye />}
              </button>
              <button
                aria-label={"Move " + o.name + " earlier"}
                disabled={!i}
                title="Move earlier"
                onClick={() => move(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                aria-label={"Move " + o.name + " later"}
                disabled={i === occasions.length - 1}
                title="Move later"
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
              <button
                aria-label={"Delete " + o.name}
                title="Delete occasion"
                onClick={() =>
                  confirm(
                    "Delete occasion?",
                    "Remove " +
                      o.name +
                      " and its design photos? Linked cakes will stay in your catalogue.",
                    () =>
                      update(
                        {
                          occasions: occasions.filter(
                            (item) => item.id !== o.id,
                          ),
                        },
                        "Occasion removed",
                      ),
                  )
                }
              >
                <Trash2 />
              </button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
