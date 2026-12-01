"use client";
import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function NavLinkIsi({ href, children }) {
  const pathname = usePathname();
  // "/barang" aktif di /barang dan /barang/12, tetapi "/kasir" TIDAK aktif di /kasirr
  const aktif = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      aria-current={aktif ? "page" : undefined}
      className={
        aktif
          ? "rounded-lg bg-teal-700 px-3 py-1.5 text-sm font-medium text-white"
          : "rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
      }
    >
      {children}
    </Link>
  );
}

export default function NavLink({ href, children }) {
  return (
    <Suspense
      fallback={
        <Link
          href={href}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          {children}
        </Link>
      }
    >
      <NavLinkIsi href={href}>{children}</NavLinkIsi>
    </Suspense>
  );
}