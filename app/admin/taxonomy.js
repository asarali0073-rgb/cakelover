"use client";
import { useState } from "react";
import { useStore, Button } from "../store";
import Photo from "../photo";
import { uid } from "../config";
import { Check, updateRecord, useConfirm } from "./ui";
export default function Taxonomy({ category = false }) {
  const { config, update, toast } = useStore();
  const [selected, edit] = useState(null);
  const [photo, change] = useState("");
  const [key, reset] = useState(0);
  const type = category ? "category" : "flavour";
  const list = category ? "groups" : "tastes";
  const items = config[list];
  const confirm = useConfirm();
  function select(item) {
    edit(item);
    change(item?.photo || "");
    reset(key + 1);
  }
  function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = data.get("name").trim();
    if (
      !name ||
      items.some(
        (i) =>
          i.id !== selected?.id && i.name.toLowerCase() === name.toLowerCase(),
      )
    )
      return toast("Enter a unique " + type + " name.");
    const entry = {
      id: selected?.id || uid(),
      name,
      active: data.has("active"),
    };
    if (category) entry.photo = photo;
    const cakes = config.cakes.map((c) =>
      c[type] === selected?.name ? { ...c, [type]: name } : c,
    );
    if (update({ [list]: updateRecord(items, entry), cakes })) select(null);
  }
  function remove(item) {
    if (config.cakes.some((c) => c[type] === item.name))
      return toast(
        "Reassign the cakes using this " + type + " before deleting it.",
      );
    confirm("Delete " + type + "?", item.name + " will be removed.", () => {
      if (update({ [list]: items.filter((i) => i !== item) })) select(null);
    });
  }
  return (
    <div className="adminPair">
      <form className="panel" key={key} onSubmit={submit}>
        <h2>
          {selected ? "Edit" : "Add"} {type}
        </h2>
        <label>
          Name
          <input
            required
            name="name"
            defaultValue={selected?.name}
            maxLength={60}
          />
        </label>
        {category && (
          <Photo label="Category image" value={photo} onChange={change} />
        )}
        <Check
          label={category ? "Active" : "Available"}
          name="active"
          value={selected?.active ?? true}
        />
        <Button>{selected ? "Save changes" : "Add " + type}</Button>
        {selected && (
          <button type="button" onClick={() => select(null)}>
            Cancel
          </button>
        )}
      </form>
      <section className="panel">
        <h2>
          {items.length} {category ? "categories" : "flavours"}
        </h2>
        {!items.length && <p>Add your first {type} to get started.</p>}
        {items.map((item) => (
          <div className="record" key={item.id}>
            {item.photo && <img className="thumb" src={item.photo} alt="" />}
            <div>
              <b>{item.name}</b>
              <small>{item.active ? "Active" : "Inactive"}</small>
            </div>
            <button onClick={() => select(item)}>Edit</button>
            <button onClick={() => remove(item)}>Delete</button>
          </div>
        ))}
      </section>
    </div>
  );
}
