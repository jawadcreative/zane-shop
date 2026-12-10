"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useToast } from "@/app/context/ToastContext";
import { getApiErrorMessage, getApiUrl } from "@/lib/api";

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function ProductForm({ mode = "create", initialData = null }) {
  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [form, setForm] = useState({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    price: initialData?.price !== undefined ? String(initialData.price) : "",
    discountPercentage:
      initialData?.discountPercentage !== undefined
        ? String(initialData.discountPercentage)
        : "0",
    rating: initialData?.rating !== undefined ? String(initialData.rating) : "0",
    stock: initialData?.stock !== undefined ? String(initialData.stock) : "0",
    categoryId:
      initialData?.categoryId !== undefined
        ? String(initialData.categoryId)
        : initialData?.category?.id !== undefined
          ? String(initialData.category.id)
          : "",
    thumbnail: initialData?.thumbnail ?? "",
    imagesText: Array.isArray(initialData?.images)
      ? initialData.images.join("\n")
      : "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const res = await fetch(getApiUrl("/categories"), {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(await getApiErrorMessage(res, "Failed to load categories"));
        }
        const data = await res.json();
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") {
          showError(err.message || "Could not load categories");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingCategories(false);
        }
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [showError]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  function validate() {
    const nextErrors = {};

    const title = form.title.trim();
    const description = form.description.trim();
    const thumbnail = form.thumbnail.trim();
    const price = Number(form.price);
    const discount = form.discountPercentage === "" ? 0 : Number(form.discountPercentage);
    const rating = form.rating === "" ? 0 : Number(form.rating);
    const stock = form.stock === "" ? 0 : Number(form.stock);

    if (!title) nextErrors.title = "Title is required";
    if (!description) nextErrors.description = "Description is required";
    if (!form.categoryId) nextErrors.categoryId = "Please select a category";

    if (form.price === "" || !Number.isFinite(price) || price <= 0) {
      nextErrors.price = "Price must be greater than 0";
    }
    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      nextErrors.discountPercentage = "Discount must be between 0 and 100";
    }
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      nextErrors.rating = "Rating must be between 0 and 5";
    }
    if (!Number.isInteger(stock) || stock < 0) {
      nextErrors.stock = "Stock must be a whole number (0 or more)";
    }

    if (!thumbnail) {
      nextErrors.thumbnail = "Thumbnail URL is required";
    } else if (!isValidHttpUrl(thumbnail)) {
      nextErrors.thumbnail = "Enter a valid http:// or https:// URL";
    }

    const parsedImages = form.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsedImages.some((url) => !isValidHttpUrl(url))) {
      nextErrors.imagesText = "Every image URL must start with http:// or https://";
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, parsedImages };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const { valid, parsedImages } = validate();
    if (!valid) {
      showError("Please fix the highlighted form errors");
      return;
    }

    setSubmitting(true);

    try {
      const isEdit = mode === "edit" && initialData?.id;
      const endpoint = isEdit ? `/products/${initialData.id}` : "/products";

      const res = await fetch(getApiUrl(endpoint), {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          discountPercentage: form.discountPercentage === "" ? 0 : Number(form.discountPercentage),
          rating: form.rating === "" ? 0 : Number(form.rating),
          stock: form.stock === "" ? 0 : Number(form.stock),
          categoryId: Number(form.categoryId),
          thumbnail: form.thumbnail.trim(),
          images: parsedImages.length > 0 ? parsedImages : [form.thumbnail.trim()],
        }),
      });

      if (res.status === 401 || res.status === 403) {
        showError("Admin session expired. Please log in again.");
        router.replace("/login");
        return;
      }

      if (res.status === 400) {
        const payload = await res.json().catch(() => ({}));
        if (payload?.errors && typeof payload.errors === "object") {
          setErrors(payload.errors);
        }
        showError(payload?.error || "Validation failed");
        return;
      }

      if (!res.ok) {
        throw new Error(await getApiErrorMessage(res, "Could not save product"));
      }

      showSuccess(isEdit ? "Product updated successfully" : "Product created successfully");
      router.push("/admin/products");
    } catch (err) {
      showError(err.message || "Could not save product");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-2xl space-y-5 rounded-2xl border border-foreground/10 p-6 sm:p-8"
    >
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={(e) => updateField("title", e.target.value)}
          className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
        {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-500">{errors.description}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium">
            Category
          </label>
          <select
            id="categoryId"
            value={form.categoryId}
            disabled={loadingCategories}
            onChange={(e) => updateField("categoryId", e.target.value)}
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">
              {loadingCategories ? "Loading categories..." : "Select a category"}
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-xs text-red-500">{errors.categoryId}</p>
          )}
        </div>

        <div>
          <label htmlFor="price" className="mb-1.5 block text-sm font-medium">
            Price ($)
          </label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="stock" className="mb-1.5 block text-sm font-medium">
            Stock
          </label>
          <input
            id="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={(e) => updateField("stock", e.target.value)}
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.stock && <p className="mt-1 text-xs text-red-500">{errors.stock}</p>}
        </div>

        <div>
          <label htmlFor="discountPercentage" className="mb-1.5 block text-sm font-medium">
            Discount (%)
          </label>
          <input
            id="discountPercentage"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={form.discountPercentage}
            onChange={(e) => updateField("discountPercentage", e.target.value)}
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.discountPercentage && (
            <p className="mt-1 text-xs text-red-500">{errors.discountPercentage}</p>
          )}
        </div>

        <div>
          <label htmlFor="rating" className="mb-1.5 block text-sm font-medium">
            Rating (0–5)
          </label>
          <input
            id="rating"
            type="number"
            min="0"
            max="5"
            step="0.1"
            value={form.rating}
            onChange={(e) => updateField("rating", e.target.value)}
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          {errors.rating && <p className="mt-1 text-xs text-red-500">{errors.rating}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="thumbnail" className="mb-1.5 block text-sm font-medium">
          Thumbnail URL
        </label>
        <input
          id="thumbnail"
          type="url"
          value={form.thumbnail}
          onChange={(e) => updateField("thumbnail", e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
        {errors.thumbnail && (
          <p className="mt-1 text-xs text-red-500">{errors.thumbnail}</p>
        )}
      </div>

      <div>
        <label htmlFor="imagesText" className="mb-1.5 block text-sm font-medium">
          Gallery Image URLs <span className="text-foreground/50">(optional, one per line)</span>
        </label>
        <textarea
          id="imagesText"
          rows={3}
          value={form.imagesText}
          onChange={(e) => updateField("imagesText", e.target.value)}
          placeholder="https://example.com/side.jpg"
          className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
        />
        {errors.imagesText && (
          <p className="mt-1 text-xs text-red-500">{errors.imagesText}</p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
        >
          {submitting
            ? "Saving..."
            : mode === "edit"
              ? "Save Changes"
              : "Create Product"}
        </button>

        <Link
          href="/admin/products"
          className="rounded-xl border border-foreground/15 px-5 py-2.5 text-sm font-medium hover:bg-foreground/5"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}