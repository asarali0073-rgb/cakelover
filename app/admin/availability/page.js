"use client";
import { useStore, Button } from "../../store";
import { dateAfter } from "../../data";
import { NumberField, Check, Status, updateRecord } from "../ui";
export default function Availability() {
  const { config, business, products, update, toast } = useStore();
  function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    update({
      business: {
        ...business,
        notice: Number(data.get("notice")),
        defaultDays: Number(data.get("defaultDays")),
      },
    });
  }
  function block(e) {
    e.preventDefault();
    const date = new FormData(e.currentTarget).get("date");
    if (business.blocked.includes(date))
      return toast("This date is already unavailable.");
    if (
      update({
        business: { ...business, blocked: [...business.blocked, date].sort() },
      })
    )
      e.currentTarget.reset();
  }
  function saveCake(e, c) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    update({
      cakes: updateRecord(config.cakes, {
        ...c,
        days: Number(data.get("days")),
        seasonal: data.has("seasonal"),
        available: data.has("available"),
      }),
    });
  }
  return (
    <>
      <div className="adminPair">
        <form className="panel" onSubmit={save}>
          <h2>Order notice</h2>
          <NumberField
            name="notice"
            label="Custom cakes (minimum 2 days)"
            min={2}
            days
            required
            value={business.notice}
          />
          <NumberField
            name="defaultDays"
            label="Home delivery minimum and new cake default (days)"
            days
            required
            value={business.defaultDays}
          />
          <Button>Save notice</Button>
        </form>
        <section className="panel">
          <h2>Unavailable dates</h2>
          <form onSubmit={block}>
            <label>
              Close orders for
              <input name="date" type="date" min={dateAfter()} required />
            </label>
            <Button>Block date</Button>
          </form>
          {!business.blocked.length && <p>No dates blocked.</p>}
          {business.blocked.map((d) => (
            <div className="record" key={d}>
              {d}
              <button
                onClick={() =>
                  update({
                    business: {
                      ...business,
                      blocked: business.blocked.filter((date) => date !== d),
                    },
                  })
                }
              >
                Reopen
              </button>
            </div>
          ))}
        </section>
      </div>
      <section className="panel">
        <h2>Cake availability</h2>
        <p>
          Seasonal labels identify limited items. Switch off availability when
          their season ends. Inactive categories and flavours also hide
          products.
        </p>
        {!config.cakes.length && (
          <Button href="/admin/cakes/new">Add your first cake</Button>
        )}
        {config.cakes.map((c) => (
          <form
            className="availability"
            key={c.id}
            onSubmit={(e) => saveCake(e, c)}
          >
            <div>
              <strong>{c.name}</strong>
              <Status active={products.includes(c)} />
            </div>
            <Check name="available" label="Available" value={c.available} />
            <Check name="seasonal" label="Seasonal" value={c.seasonal} />
            <NumberField
              label="Notice (days)"
              days
              required
              name="days"
              value={c.days}
            />
            <Button>Save</Button>
          </form>
        ))}
      </section>
    </>
  );
}
