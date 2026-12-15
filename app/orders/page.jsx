"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getApiUrl } from "@/lib/api";

export default function MyOrdersPage() {
    const router = useRouter();
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadOrders() {
            try {
                const res = await fetch(getApiUrl("/orders/mine"), { credentials: "include", cache: "no-store" });
                if (res.status === 401) return router.replace("/login");
                if (!res.ok) throw new Error("Could not load orders");
                const data = await res.json();
                setOrders(data.orders);
            } catch (err) {
                setError(err.message);
            }
        }
        loadOrders();
    }, [router]);

    return (
        <main className="mx-auto w-full max-w-3xl px-4 pt-24 pb-10">
            <h1 className="mb-6 text-3xl font-bold">My Orders</h1>
            {error && <p className="text-red-500">{error}</p>}
            {!error && !orders && <p>Loading orders...</p>}
            {orders?.length === 0 && <p>You have no orders yet.</p>}

            <div className="flex flex-col gap-4">
                {orders?.map((order) => (
                    <Link
                        key={order.id}
                        href={`/orders/${order.id}`}
                        className="rounded-lg border p-4 transition-colors hover:bg-foreground/5"
                    >
                        <div className="flex justify-between font-semibold">
                            <span>Order #{order.id}</span>
                            <span>{order.status}</span>
                        </div>
                        <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                        <ul className="my-3">
                            {order.items.map((item) => (
                                <li key={item.id}>
                                    {item.product.title} × {item.quantity} (${Number(item.unitPrice).toFixed(2)} each)
                                </li>
                            ))}
                        </ul>
                        <p className="font-bold">Total: ${Number(order.total).toFixed(2)}</p>
                    </Link>
                ))}
            </div>
        </main>
    );
}