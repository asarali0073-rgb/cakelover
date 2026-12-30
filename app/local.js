"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { initial, validConfig, validCart } from "./config";

export function useLocal(key, defaults, valid, notify) {
  const [state, set] = useState(defaults);
  const [ready, mark] = useState(false);
  const previous = useRef(null);
  function read() {
    try {
      const raw = localStorage.getItem(key);
      previous.current = raw;
      const parsed = raw === null ? defaults : JSON.parse(raw);
      if (!valid(parsed)) throw Error();
      set(parsed);
    } catch {
      set(defaults);
      notify("Browser data could not be read. Showing defaults.");
    }
    mark(true);
  }
  useEffect(() => {
    read();
    function sync(e) {
      if (e.key === key || !e.key) read();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  function save(next) {
    try {
      if (!valid(next)) {
        notify(
          "Check the required fields, prices and options. Changes were not saved.",
        );
        return false;
      }
      if (localStorage.getItem(key) !== previous.current) {
        read();
        notify(
          "Another tab changed this data. Review the latest version and retry.",
        );
        return false;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem(key, raw);
      previous.current = raw;
      set(next);
      return true;
    } catch {
      notify(
        "Could not save in this browser. Check storage permissions or reduce image sizes.",
      );
      return false;
    }
  }
  return [state, save, ready];
}
export function useStudio(toast) {
  const [stored, save, loaded] = useLocal(
    "sweet-affairs.studio.v1",
    initial,
    validConfig,
    toast,
  );
  const [cart, setCart, restored] = useLocal(
    "sweet-affairs.cart.v1",
    [],
    validCart,
    toast,
  );
  // Existing v1 studios predate editable occasions. Keep an intentionally empty list.
  const config = useMemo(
    () =>
      stored.occasions ? stored : { ...stored, occasions: initial.occasions },
    [stored],
  );
  function update(patch, message = "Changes saved in this browser") {
    if (!save({ ...config, ...patch })) return false;
    toast(message);
    return true;
  }
  return { config, update, cart, setCart, ready: loaded && restored };
}
