"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState("checking"); // "checking" | "authorized"

  useEffect(() => {
    let controller;

    async function verifyAdmin() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;

      try {
        const res = await fetch(getApiUrl("/auth/me"), {
          cache: "no-store",
          credentials: "include",
          signal,
        });

        if (!res.ok) {
          router.replace("/login");
          return;
        }

        const payload = await res.json();
        if (payload?.user?.role !== "ADMIN") {
          router.replace("/login");
          return;
        }

        if (!signal.aborted) {
          setStatus("authorized");
        }
      } catch (err) {
        if (err.name !== "AbortError" && !signal.aborted) {
          router.replace("/login");
        }
      }
    }

    verifyAdmin();
    window.addEventListener("auth-state-changed", verifyAdmin);

    return () => {
      window.removeEventListener("auth-state-changed", verifyAdmin);
      controller?.abort();
    };
  }, [router]);

  if (status !== "authorized") {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 pt-20">
        <p className="text-sm text-foreground/60">Checking admin access...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen px-4 pt-24 pb-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-foreground/10 pb-4">
          <div className="flex items-end gap-4">
            <h1 className="text-2xl font-bold tracking-tight leading-none">Admin</h1>
            <nav className="flex items-center gap-3 text-sm">
              <Link
                href="/admin/products"
                className={
                  pathname === "/admin/products"
                    ? "font-semibold text-blue-500"
                    : "text-foreground/70 hover:text-foreground leading-none"
                }
              >
                Products
              </Link>
              <Link
                href="/admin/products/new"
                className={
                  pathname === "/admin/products/new"
                    ? "font-semibold text-blue-500"
                    : "text-foreground/70 hover:text-foreground leading-none"
                }
              >
                New Product
              </Link>
              <Link href="/admin/orders" className={pathname === "/admin/orders" ? "font-semibold text-blue-500" : "text-foreground/70 hover:text-foreground leading-none"}>
                Orders
              </Link>
            </nav>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}