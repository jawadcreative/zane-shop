"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getApiErrorMessage, getApiUrl } from "@/lib/api";

export default function OrderDetailsPage() {
    const { id } = useParams();
    const router = useRouter();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) return;

        async function loadOrder() {
            try {
                const response = await fetch(getApiUrl(`/orders/${id}`), {
                    credentials: "include",
                    cache: "no-store",
                });

                if (response.status === 401) {
                    router.replace("/login");
                    return;
                }
                if (!response.ok) {
                    throw new Error(await getApiErrorMessage(response, "Could not load order"));
                }

                const data = await response.json();
                setOrder(data.order);
            } catch (err) {
                setError(err.message);
            }
        }

        loadOrder();
    }, [id, router]);

    return (
        <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-10">
            <Link href="/orders" className="text-sm text-foreground/60 hover:text-foreground">
                ← Back to my orders
            </Link>

            <h1 className="mt-4 mb-6 text-3xl font-bold">Order #{id}</h1>

            {error && <p className="text-red-500">{error}</p>}
            {!error && !order && <p>Loading order...</p>}

            {order && (
                <section className="rounded-lg border p-5">
                    <div className="flex flex-wrap justify-between gap-2 border-b pb-4">
                        <div>
                            <p className="text-sm text-foreground/60">Status</p>
                            <p className="font-semibold">{order.status}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-foreground/60">Placed</p>
                            <p className="font-semibold">{new Date(order.createdAt).toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {order.items?.map((item) => (
                            <div key={item.id} className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="font-semibold">{item.product.title}</p>
                                    <p className="text-sm text-foreground/60">
                                        Quantity: {item.quantity} × ${Number(item.unitPrice).toFixed(2)}
                                    </p>
                                </div>
                                <p className="font-semibold">
                                    ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="mt-6 border-t pt-4 text-right text-xl font-bold">
                        Total: ${Number(order.total).toFixed(2)}
                    </p>
                </section>
            )}
        </main>
    );
}