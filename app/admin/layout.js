"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Cake,
  PlusCircle,
  Layers,
  Cherry,
  Tags,
  CalendarDays,
  PartyPopper,
  Images,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Brand, useStore } from "../store";
import "./admin.css";

const menu = [
  ["", "Overview", LayoutDashboard],
  ["/cakes", "Manage Cakes", Cake],
  ["/cakes/new", "Add New Cake", PlusCircle],
  ["/categories", "Categories", Layers],
  ["/occasions", "Occasions", PartyPopper],
  ["/flavours", "Flavours", Cherry],
  ["/pricing", "Pricing", Tags],
  ["/availability", "Availability", CalendarDays],
  ["/gallery", "Gallery", Images],
  ["/settings", "Settings", Settings],
];
export default function AdminLayout({ children }) {
  const path = usePathname();
  const router = useRouter();
  const { ready } = useStore();
  const [shown, show] = useState(false);
  const [access, allow] = useState(false);
  const login = path === "/admin/login";
  useEffect(() => {
    if (login) return;
    try {
      if (sessionStorage.getItem("studio-demo") === "open") {
        allow(true);
        return;
      }
    } catch {}
    router.replace("/admin/login?next=" + encodeURIComponent(path));
  }, [path, login, router]);
  function logout() {
    sessionStorage.removeItem("studio-demo");
    allow(false);
    router.replace("/admin/login");
  }
  if (login) return children;
  if (!ready || !access)
    return <div role="status" className="loader" aria-label="Opening studio" />;
  const active = path === "/admin/dashboard" ? "/admin" : path;
  const title =
    menu.find(([url]) => "/admin" + url === active)?.[1] || "Edit Cake";
  return (
    <div className="studio">
      <div className="studioNav">
        <div className="heading">
          <Brand />
          <button
            className="toggle"
            aria-label="Toggle navigation"
            aria-expanded={shown}
            onClick={() => show(!shown)}
          >
            {shown ? <X /> : <Menu />}
          </button>
        </div>
        <div
          className={shown ? "routes shown" : "routes"}
          onClick={() => show(false)}
        >
          {menu.map(([url, label, Icon]) => (
            <Link
              key={label}
              href={"/admin" + url}
              aria-current={active === "/admin" + url ? "page" : undefined}
            >
              <Icon />
              {label}
            </Link>
          ))}
          <hr />
          <Link href="/">
            <ExternalLink />
            View Website
          </Link>
          <button onClick={logout}>
            <LogOut />
            Logout
          </button>
        </div>
      </div>
      <section className="workspace">
        <div className="heading top">
          <h1>{title}</h1>
          <span className="local">Local demo</span>
        </div>
        <div className="workspaceBody">{children}</div>
        <small>
          Changes apply only in this browser. Export a backup in Settings.
          Customers send orders through WhatsApp.
        </small>
      </section>
    </div>
  );
}
