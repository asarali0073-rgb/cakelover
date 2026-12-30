"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button, useStore } from "./store";
import { designLink } from "./celebrations";
import Link from "next/link";

export default function Occasions() {
  const { occasions, setSection } = useStore();
  const section = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) =>
        setSection(entry.intersectionRatio >= 0.35 ? "#occasions" : ""),
      { threshold: 0.35 },
    );
    observer.observe(section.current);
    return () => {
      observer.disconnect();
      setSection("");
    };
  }, [setSection]);
  const [selected, setSelected] = useState("");
  const active = Math.max(
    0,
    occasions.findIndex((o) => o.id === selected),
  );
  function select(index) {
    setSelected(occasions[index].id);
  }
  const start = useRef(null);
  const reduced = useReducedMotion();
  const current = occasions[active];
  const count = occasions.length;
  if (!count)
    return (
      <section id="occasions" ref={section}>
        <h2>Celebrating something special?</h2>
        <p>Tell me your theme and I’ll help you plan a cake.</p>
        <Button href="/custom-cake">Plan a custom cake</Button>
      </section>
    );
  function step(direction) {
    select((active + direction + count) % count);
  }
  function swipe(e) {
    const origin = start.current;
    start.current = null;
    if (!origin) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - origin.clientX;
    if (
      Math.abs(dx) > 45 &&
      Math.abs(dx) > Math.abs(end.clientY - origin.clientY)
    )
      step(dx < 0 ? 1 : -1);
  }
  return (
    <section
      ref={section}
      id="occasions"
      aria-labelledby="celebrate"
      aria-roledescription="carousel"
    >
      <div className="wrap">
        <h2 id="celebrate">
          A Cake for <em>Every Occasion</em>
        </h2>
        <p>
          Choose a design for inspiration. I’ll bake it in your favourite
          colours and flavour.
        </p>
        <div
          role="group"
          aria-label="Choose an occasion"
          className="occasionChoices"
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
            e.preventDefault();
            const index = Number(e.target.dataset.index);
            const next =
              (index + (e.key === "ArrowLeft" ? -1 : 1) + count) % count;
            select(next);
            e.currentTarget.children[next].focus();
          }}
        >
          {occasions.map((item, i) => (
            <button
              key={item.id}
              data-index={i}
              aria-pressed={active === i}
              onClick={() => select(i)}
            >
              {item.name}
            </button>
          ))}
        </div>
        <div
          className="occasionStage"
          onTouchStart={(e) => {
            start.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchEnd={swipe}
        >
          <button
            className="occasionArrow"
            aria-label="Previous occasion"
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </button>
          <div className="photoDeck">
            {occasions.map((item, i) => {
              const offset = ((i - active + count * 1.5) % count) - count / 2;
              const distance = Math.abs(offset);
              const hidden = distance > 2;
              return (
                <motion.button
                  type="button"
                  key={item.id}
                  className="ideaPhoto"
                  aria-label={item.name + " design"}
                  aria-hidden={hidden}
                  data-active={distance === 0}
                  tabIndex={-1}
                  disabled={hidden || distance === 0}
                  onClick={() => select(i)}
                  initial={false}
                  animate={{
                    x: offset * 73 + "%",
                    rotateY: -offset * 12,
                    z: -distance * 95,
                    scale: 1 - distance * 0.09,
                    opacity: hidden ? 0 : 1,
                  }}
                  transition={{
                    duration: reduced ? 0 : 0.52,
                    ease: [0.2, 0.72, 0.22, 1],
                  }}
                  style={{ zIndex: 3 - distance }}
                >
                  <img
                    src={item.designs[0].photo}
                    alt=""
                    draggable="false"
                    loading="lazy"
                  />
                  {distance === 0 && <span>{item.name}</span>}
                </motion.button>
              );
            })}
          </div>
          <button
            className="occasionArrow"
            aria-label="Next occasion"
            onClick={() => step(1)}
          >
            <ChevronRight />
          </button>
        </div>
        <div className="occasionAction" aria-live="polite" aria-atomic="true">
          <p key={current.id}>{current.designs[0].idea}</p>
          <div className="occasionLinks">
            <Button href={"/occasions/" + current.id}>
              View details <ArrowRight size={18} />
            </Button>
            <Link className="outline" href={designLink(current)}>
              Customize this cake
            </Link>
          </div>
          <Link className="occasionAll" href="/occasions">
            Browse all occasions →
          </Link>
        </div>
      </div>
    </section>
  );
}
