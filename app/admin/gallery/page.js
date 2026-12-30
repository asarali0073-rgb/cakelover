"use client";
import { useState } from "react";
import { ArrowUp, ArrowDown, Star, Trash2 } from "lucide-react";
import { Button, useStore } from "../../store";
import Photo from "../../photo";
import { uid } from "../../config";
import { Check, useConfirm } from "../ui";
export default function Gallery() {
  const {
    config: { gallery },
    update,
  } = useStore();
  const [photo, change] = useState("");
  const confirm = useConfirm();
  function add(e) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    const image = {
      id: uid(),
      photo,
      description: data.get("description").trim(),
      featured: data.has("featured"),
    };
    if (update({ gallery: [...gallery, image] }, "Image added")) {
      form.reset();
      change("");
    }
  }
  function move(i, offset) {
    const next = [...gallery];
    next.splice(i + offset, 0, ...next.splice(i, 1));
    update({ gallery: next });
  }
  return (
    <>
      <form className="panel" onSubmit={add}>
        <h2>Add a photograph</h2>
        <div className="pair">
          <Photo
            required
            label="Gallery photo"
            value={photo}
            onChange={change}
          />
          <label>
            Image description
            <textarea name="description" required maxLength={240} />
          </label>
        </div>
        <Check name="featured" label="Feature on the homepage" />
        <div>
          <Button>Add image</Button>
        </div>
      </form>
      <section className="panel">
        <h2>Studio gallery</h2>
        <p>
          All photos appear on About Us in this order. Star a photo to feature
          it on the homepage.
        </p>
        {!gallery.length && <div className="empty">No photos uploaded.</div>}
        <div className="gallery">
          {gallery.map((g, i) => (
            <figure key={g.id}>
              <img src={g.photo} alt={g.description} />
              <figcaption>{g.description}</figcaption>
              <div className="tools">
                <button
                  disabled={!i}
                  aria-label="Move earlier"
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp />
                </button>
                <button
                  disabled={i === gallery.length - 1}
                  aria-label="Move later"
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown />
                </button>
                <button
                  aria-label="Feature image"
                  aria-pressed={g.featured}
                  onClick={() =>
                    update({
                      gallery: gallery.map((item) =>
                        item === g ? { ...g, featured: !g.featured } : item,
                      ),
                    })
                  }
                >
                  <Star fill={g.featured ? "currentColor" : "none"} />
                </button>
                <button
                  aria-label="Remove image"
                  onClick={() =>
                    confirm("Remove photograph?", g.description, () =>
                      update({ gallery: gallery.filter((item) => item !== g) }),
                    )
                  }
                >
                  <Trash2 />
                </button>
              </div>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
