"use client";
import { useState } from "react";
export default function Photo({
  value,
  onChange,
  required = false,
  label = "Reference image",
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function select(e) {
    const input = e.target,
      file = input.files[0];
    if (!file) return;
    setError("");
    setBusy(true);
    input.setCustomValidity("Please wait for the image preview.");
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 5242880
      )
        throw Error();
      const url = URL.createObjectURL(file);
      const img = new Image();
      try {
        img.src = url;
        await img.decode();
      } finally {
        URL.revokeObjectURL(url);
      }
      if (input.files[0] !== file) return;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      // Keep fine details on smaller uploads and downsample large camera photos
      // only when needed to fit the existing browser storage budget.
      for (const limit of [1440, 1080, 800]) {
        const scale = Math.min(1, limit / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        for (const quality of [0.91, 0.8]) {
          const result = canvas.toDataURL("image/webp", quality);
          if (result.length <= 600000) {
            onChange(result);
            return;
          }
        }
      }
      throw Error();
    } catch {
      if (input.files[0] !== file) return;
      input.value = "";
      input.setCustomValidity(
        required ? "Choose a readable picture before saving." : "",
      );
      setError(
        "Choose a readable JPEG, PNG or WebP up to 5 MB. Try a smaller photo.",
      );
    } finally {
      if (input.files[0] === file) input.setCustomValidity("");
      if (!input.files[0] || input.files[0] === file) setBusy(false);
    }
  }
  return (
    <label>
      {label} · up to 5 MB
      <input
        type="file"
        required={required && !value}
        accept="image/jpeg,image/png,image/webp"
        onChange={select}
      />
      {busy && <span role="status">Preparing preview…</span>}
      {error && <span role="alert">{error}</span>}
      {value && <img className="preview" src={value} alt="Selected design" />}
    </label>
  );
}
