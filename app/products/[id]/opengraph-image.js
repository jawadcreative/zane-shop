import { ImageResponse } from "next/og";
import { getProductById } from "@/lib/api";

export const alt = "Product preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }) {
  const { id } = await params;
  let product;
  try {
    product = await getProductById(id);
  } catch (error) {
    console.error("Could not load product preview:", error);
  }

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "white" }}>
        {product?.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse uses Satori's supported img element.
          <img src={product.thumbnail} alt={product.title} width={630} height={630} style={{ objectFit: "cover" }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 48 }}>
          <div style={{ fontSize: 28, color: "#666" }}>{product?.category?.name ?? product?.category ?? "Zane Shop"}</div>
          <div style={{ fontSize: 56, fontWeight: 700 }}>{product?.title ?? "Shop products at Zane Shop"}</div>
          {product && <div style={{ fontSize: 48, marginTop: 24 }}>${product.price}</div>}
        </div>
      </div>
    ),
    size
  );
}
