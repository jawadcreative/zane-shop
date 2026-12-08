import { fetchApiJson } from "@/lib/api";

const BASE = "https://zane-shop.vercel.app";

export default async function sitemap() {
    const limit = 50;
    let products = [];
    try {
        const firstPage = await fetchApiJson(`products?page=1&limit=${limit}`);
        const remainingPages = await Promise.all(
            Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, async (_, index) => {
                const page = index + 2;
                const { data = [] } = await fetchApiJson(`products?page=${page}&limit=${limit}`);
                return data;
            })
        );
        products = [...(firstPage.data ?? []), ...remainingPages.flat()];
    } catch (error) {
        console.error("Could not load product URLs for sitemap:", error);
    }

    return [
        { url: BASE, changeFrequency: "weekly", priority: 1 },
        { url: `${BASE}/products`, changeFrequency: "daily", priority: 0.8 },
        ...products.map((p) => ({
            url: `${BASE}/products/${p.id}`,
            changeFrequency: "weekly",
            priority: 0.7,
        })),
    ];
}
