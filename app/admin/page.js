"use client";
import { useStore, Button } from "../store";
import {
  Cake,
  CheckCircle2,
  Clock,
  Layers,
  Star,
  Plus,
  Images,
  Settings,
  PartyPopper,
} from "lucide-react";
import Link from "next/link";
import { CakeTable } from "./products";

export default function Overview() {
  const { config, products } = useStore();
  const { cakes, groups } = config;
  const cards = [
    ["Total cakes", cakes.length, Cake],
    ["Available", products.length, CheckCircle2],
    ["Unavailable", cakes.length - products.length, Clock],
    ["Categories", groups.length, Layers],
    ["Featured", cakes.filter((c) => c.bestSeller).length, Star],
  ];
  return (
    <>
      <div className="stats">
        {cards.map(([label, value, Icon], i) => (
          <Link
            href={
              i === 3
                ? "/admin/categories"
                : i === 1 || i === 2
                  ? "/admin/availability"
                  : "/admin/cakes"
            }
            key={label}
            style={{ animationDelay: i * 45 + "ms" }}
          >
            <Icon />
            <b>{value}</b>
            {label}
          </Link>
        ))}
      </div>
      <div className="adminPair">
        <section className="panel">
          <h2>Quick actions</h2>
          <div className="quick">
            <Button href="/admin/cakes/new">
              <Plus />
              Add new cake
            </Button>
            <Link href="/admin/occasions">
              <PartyPopper />
              Manage occasions
            </Link>
            <Link href="/admin/gallery">
              <Images />
              Manage gallery
            </Link>
            <Link href="/admin/settings">
              <Settings />
              Business settings
            </Link>
          </div>
        </section>
        <section className="panel">
          <h2>Storefront availability</h2>
          <strong>
            {products.length} of {cakes.length} visible
          </strong>
          <progress max={cakes.length || 1} value={products.length} />
          <Link href="/admin/availability">Manage availability →</Link>
        </section>
      </div>
      <section className="panel">
        <div className="heading">
          <h2>Recently added cakes</h2>
          <Link href="/admin/cakes">View all →</Link>
        </div>
        <CakeTable items={cakes.slice(0, 4)} compact />
      </section>
    </>
  );
}
