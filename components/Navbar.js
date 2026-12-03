import Link from "next/link";
import { Store } from "lucide-react";
import { MENU } from "@/lib/toko";
import NavLink from "./NavLink";

export default function Navbar({ namaToko }) {
  return (
    <header className="bg-slate-900 text-white">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"
        aria-label="Menu utama"
      >
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Store aria-hidden="true" /> {namaToko}
        </Link>
        <ul className="flex gap-2 text-sm">
          {MENU.map((m) => (
            <li key={m.href}>
              <NavLink href={m.href}>{m.label}</NavLink>
            </li>
          ))}
          <li>
            <NavLink href="/admin">Admin</NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}