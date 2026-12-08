import { getApiUrl } from "@/lib/api";

const BASE = "https://zane-shop.vercel.app";

export default async function sitemap() {
    const limit = 50;
    const firstResponse = await fetch(getApiUrl(`products?page=1&limit=${limit}`));
    if (!firstResponse.ok) {
        throw new Error(`Failed to fetch sitemap products: ${firstResponse.status}`);
    }

    const firstPage = await firstResponse.json();
    const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, async (_, index) => {
            const page = index + 2;
            const response = await fetch(getApiUrl(`products?page=${page}&limit=${limit}`));
            if (!response.ok) {
                throw new Error(`Failed to fetch sitemap products: ${response.status}`);
            }
            const { data } = await response.json();
            return data;
        })
    );
    const products = [...firstPage.data, ...remainingPages.flat()];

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