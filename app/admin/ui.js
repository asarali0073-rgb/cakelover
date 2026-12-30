"use client";
import { Button, useStore } from "../store";
export function useConfirm() {
  const { open, close } = useStore();
  return (title, message, action) =>
    open(
      title,
      <>
        <p>{message}</p>
        <div className="actions">
          <button className="outline" onClick={close}>
            Cancel
          </button>
          <Button
            onClick={() => {
              close();
              action();
            }}
          >
            Confirm
          </Button>
        </div>
      </>,
    );
}
export function Check({ label, name, value, ...props }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={value} {...props} />
      {label}
    </label>
  );
}
export function NumberField({
  label,
  name,
  value,
  days = false,
  min = 0,
  required = false,
  ...props
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        type="number"
        step={days ? 1 : 0.01}
        min={min}
        max={days ? 3650 : 1e9}
        required={required}
        defaultValue={value ?? ""}
        {...props}
      />
    </label>
  );
}
export function Status({ active }) {
  return (
    <span className={"badge " + (active ? "on" : "")}>
      {active ? "Available" : "Unavailable"}
    </span>
  );
}
export function updateRecord(items, entry) {
  return items.some((i) => i.id === entry.id)
    ? items.map((i) => (i.id === entry.id ? entry : i))
    : [entry, ...items];
}
