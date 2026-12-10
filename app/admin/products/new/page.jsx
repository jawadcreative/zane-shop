"use client";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Add New Product</h2>
      <ProductForm mode="create" />
    </section>
  );
}