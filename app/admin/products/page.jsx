"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/app/context/ToastContext";
import { getApiErrorMessage, getApiUrl } from "@/lib/api";

const PAGE_LIMIT = 10;

export default function AdminProductsPage() {
  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        });
        if (query) params.set("q", query);

        const res = await fetch(getApiUrl(`/products?${params.toString()}`), {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(await getApiErrorMessage(res, "Failed to load products"));
        }

        const payload = await res.json();
        setProducts(payload.data ?? []);
        setTotalPages(Math.max(1, Number(payload.totalPages) || 1));
        setTotal(Number(payload.total) || 0);
      } catch (err) {
        if (err.name !== "AbortError") {
          showError(err.message || "Failed to load products");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [page, query, reloadKey, showError]);

  async function handleConfirmDelete() {
    if (!productToDelete) return;
    setDeleting(true);

    try {
      const res = await fetch(getApiUrl(`/products/${productToDelete.id}`), {
        method: "DELETE",
        credentials: "include",
      });

      if (res.status === 401 || res.status === 403) {
        showError("Admin session expired. Please log in again.");
        router.replace("/login");
        return;
      }

      if (!res.ok) {
        throw new Error(await getApiErrorMessage(res, "Failed to delete product"));
      }

      showSuccess(`Deleted "${productToDelete.title}"`);
      setProductToDelete(null);

      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        setReloadKey((k) => k + 1);
      }
    } catch (err) {
      showError(err.message || "Could not delete product");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex w-full max-w-sm items-center gap-2">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products by title or description..."
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Add Product
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-foreground/10">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-foreground/10 bg-foreground/5 text-xs uppercase text-foreground/70">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-foreground/10">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-foreground/60">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-foreground/60">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-foreground/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="h-10 w-10 rounded-lg border border-foreground/10 object-cover"
                      />
                      <div>
                        <p className="font-medium">{product.title}</p>
                        <p className="text-xs text-foreground/50">ID: {product.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-foreground/80">
                    {product.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    ${Number(product.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="rounded-lg border border-foreground/15 px-3 py-1.5 text-xs font-medium hover:bg-foreground/5"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setProductToDelete(product)}
                        className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
        <p className="text-foreground/60">
          Page {page} of {totalPages} ({total} total)
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-foreground/15 px-3 py-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-foreground/15 px-3 py-1.5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-foreground/15 bg-background p-6 shadow-2xl">
            <h2 className="text-lg font-semibold">Delete product?</h2>
            <p className="mt-2 text-sm text-foreground/70">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {productToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setProductToDelete(null)}
                className="rounded-xl border border-foreground/15 px-4 py-2 text-sm font-medium hover:bg-foreground/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}