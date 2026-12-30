"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Cake,
  CakeSlice,
  Award,
  Truck,
  Heart,
  ArrowRight,
  Cherry,
  Candy,
  Leaf,
  ShieldCheck,
  Smile,
  Palette,
  CalendarDays,
  Utensils,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { Button, useStore } from "./store";
import { testimonials } from "./data";
import { Cards } from "./catalog";
import Occasions from "./occasions";
import { designLink } from "./celebrations";
function Reveal({ children, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.42, delay: index * 0.07 }}
    >
      {children}
    </motion.div>
  );
}
function Hero() {
  const { groups } = useStore();
  return (
    <section
      className="hero"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--x",
          ((e.clientX - rect.left) / rect.width - 0.5) * 9 + "px",
        );
      }}
    >
      <div className="art">
        <img
          fetchPriority="high"
          src="/hero.webp"
          width="1659"
          height="948"
          srcSet="/hero-small.webp 900w, /hero.webp 1659w"
          sizes="(max-width:720px) 110vw,62vw"
          alt="Lavender drip cake topped with berries and swirls of buttercream"
        />
        <i />
        <i />
        <i />
      </div>
      <div className="copy">
        <span className="introLabel">Sweet Affairs · Handmade to order</span>
        <h1>
          Every Cake
          <br />
          Tells a <em>Sweet Story</em>
        </h1>
        <p>
          Thoughtfully designed, freshly baked and finished by hand.
          Choose a cake you love or create something personal for your celebration.
        </p>
        <div className="actions">
          <Button href={groups.length ? "/#collection" : "/cakes"}>
            Explore Cakes
          </Button>
          <Link className="outline" href="/custom-cake">
            Custom Cake
          </Link>
        </div>
        <div className="perks">
          {[Cake, Award, Truck, Heart].map((Icon, i) => (
            <div key={i}>
              <Icon />
              {["Freshly Baked", "Premium", "On Time", "Made With"][i]}
              <br />
              {["Every Day", "Quality", "Delivery", "Love"][i]}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Category({ index, title, photo }) {
  const { products, occasions } = useStore();
  const hasCakes = products.some((c) => c.category === title);
  const occasion = occasions.find((o) => o.name + " Cakes" === title);
  const custom = occasion
    ? designLink(occasion)
    : "/custom-cake?category=" + encodeURIComponent(title);
  const Icon =
    [Cake, Cherry, Candy, CakeSlice][
      ["/0.webp", "/1.webp", "/2.webp", "/3.webp"].indexOf(photo)
    ] || Cake;
  return (
    <Reveal index={index}>
      <Link
        className="category"
        href={
          hasCakes ? "/cakes?category=" + encodeURIComponent(title) : custom
        }
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const box = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--rx",
            (0.5 - (e.clientY - box.top) / box.height) * 9 + "deg",
          );
          e.currentTarget.style.setProperty(
            "--ry",
            ((e.clientX - box.left) / box.width - 0.5) * 10 + "deg",
          );
        }}
      >
        <img src={photo || "/hero-small.webp"} alt="" loading="lazy" />
        <span>
          <Icon />
        </span>
        <b>{title}</b>
        {hasCakes ? "Shop Now" : "Customize"} <ArrowRight />
      </Link>
    </Reveal>
  );
}
function Testimonials() {
  const [index, change] = useState(0);
  const review = testimonials[index];
  return (
    <section className="stories">
      <h2>Sweet Words From Our Customers</h2>
      {review ? (
        <div className="row">
          <button
            aria-label="Previous"
            onClick={() =>
              change((index + testimonials.length - 1) % testimonials.length)
            }
          >
            <ChevronLeft />
          </button>
          <blockquote key={index}>
            {review.review}
            <p>{review.name}</p>
          </blockquote>
          <button
            aria-label="Next"
            onClick={() => change((index + 1) % testimonials.length)}
          >
            <ChevronRight />
          </button>
        </div>
      ) : (
        <p>Customer reviews will appear here.</p>
      )}
    </section>
  );
}
export default function Home() {
  const { products, config, business } = useStore();
  const categories = config.groups.filter((g) => g.active);
  const featured = products.filter((c) => c.bestSeller);
  const gallery = config.gallery.filter((g) => g.featured);
  return (
    <>
      <Hero />
      <div className="wrap">
        {categories.length > 0 && (
          <section id="collection">
            <h2>Explore Our Delicious Collection</h2>
            <div className="ornament">
              <img src="/fruit.webp" alt="" />
            </div>
            <div className="grid">
              {categories.map(({ name: title, photo }, index) => (
                <Category
                  key={title}
                  photo={photo}
                  title={title}
                  index={index}
                />
              ))}
            </div>
          </section>
        )}
      </div>
      <Occasions />
      <div className="wrap">
        <Reveal>
          {featured.length ? (
            <section className="best">
              <div>
                <h2>Our Best Sellers</h2>
                <Cards
                  items={featured}
                  empty="Best sellers will appear here once available."
                />
              </div>
              <aside>
                <h3>Want Something Unique?</h3>
                <p>Design your own custom cake just the way you like!</p>
                <Button href="/custom-cake">Start Designing</Button>
              </aside>
            </section>
          ) : (
            <section className="bakerStory">
              <img
                loading="lazy"
                src="/process.webp"
                width="1200"
                height="800"
                alt="Piping lavender buttercream by hand"
              />
              <div>
                <h2>From My Kitchen to Your Celebration</h2>
                <p>
                  Welcome to {business.brand}, my independent cake studio.
                  I personally bake and decorate every order, working with you
                  to choose the flavour, size and details that make it yours.
                  From a small family gathering to a milestone celebration,
                  your cake starts with a conversation.
                </p>
                <Button href="/custom-cake">Plan a cake with me</Button>
              </div>
            </section>
          )}
        </Reveal>
      </div>
      <section className="strip">
        <div className="wrap">
          {[Leaf, ShieldCheck, Truck, Smile].map((Icon, i) => (
            <div key={i}>
              <Icon />
              <b>
                {
                  [
                    "Fresh Ingredients",
                    "Hygienic Kitchen",
                    "Timely Delivery",
                    "Customer Satisfaction",
                  ][i]
                }
              </b>
            </div>
          ))}
        </div>
      </section>
      <div className="wrap">
        <Reveal>
          <section className="process">
            <aside>
              <h3>
                Custom Cake
                <br />
                Made Easy
              </h3>
              <p>Choose your size, flavour and design.</p>
              <Button href="/custom-cake">Create Your Cake</Button>
            </aside>
            <div>
              <h3>How It Works</h3>
              <ol>
                {[Cake, Palette, CalendarDays, Utensils, Truck].map(
                  (Icon, i) => (
                    <li key={i}>
                      <Icon />
                      {i + 1}.{" "}
                      {
                        [
                          "Choose",
                          "Customize",
                          "Confirm",
                          "I Bake",
                          "Delivered",
                        ][i]
                      }
                    </li>
                  ),
                )}
              </ol>
            </div>
          </section>
        </Reveal>
      </div>
      {gallery.length > 0 && (
        <section className="wrap showcase">
          <h2>From Our Studio</h2>
          <div className="grid">
            {gallery.map((g) => (
              <figure key={g.id}>
                <img loading="lazy" src={g.photo} alt={g.description} />
                <figcaption>{g.description}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      {testimonials.length > 0 && <Testimonials />}
    </>
  );
}
