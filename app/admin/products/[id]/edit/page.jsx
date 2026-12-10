"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/app/context/ToastContext";
import ProductForm from "@/components/admin/ProductForm";
import { getApiErrorMessage, getApiUrl } from "@/lib/api";

export default function EditProductPage() {
  const { id } = useParams();
  const { showError } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProduct() {
      setLoading(true);
      setNotFoundError("");

      try {
        const res = await fetch(getApiUrl(`/products/${id}`), {
          cache: "no-store",
          signal: controller.signal,
        });

        if (res.status === 404) {
          setNotFoundError("Product not found");
          return;
        }

        if (!res.ok) {
          throw new Error(await getApiErrorMessage(res, "Failed to load product"));
        }

        const data = await res.json();
        setProduct(data?.product ?? data);
      } catch (err) {
        if (err.name !== "AbortError") {
          const msg = err.message || "Could not load product";
          setNotFoundError(msg);
          showError(msg);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (id) loadProduct();
    return () => controller.abort();
  }, [id, showError]);

  if (loading) {
    return <p className="text-sm text-foreground/60">Loading product...</p>;
  }

  if (notFoundError || !product) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-500">{notFoundError || "Product not found"}</p>
        <Link
          href="/admin/products"
          className="inline-block rounded-xl border border-foreground/15 px-4 py-2 text-sm"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Edit Product #{product.id}</h2>
      <ProductForm mode="edit" initialData={product} />
    </section>
  );
}