"use client";
import { useEffect, useState } from "react";
import { getApiUrl } from "@/lib/api";

const STATUSES = ["PENDING", "PAID", "SHIPPED"];

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadOrders() {
            try {
                const res = await fetch(getApiUrl("/admin/orders"), { credentials: "include", cache: "no-store" });
                if (!res.ok) throw new Error("Could not load orders");
                const data = await res.json();
                setOrders(data.orders);
            } catch (err) {
                setError(err.message);
            }
        }
        loadOrders();
    }, []);

    async function changeStatus(id, status) {
        setError("");
        try {
            const res = await fetch(getApiUrl(`/admin/orders/${id}/status`), {
                method: "PATCH",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error("Could not update status");
            setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div>
            {error && <p className="mb-4 text-red-500">{error}</p>}
            {!error && !orders && <p>Loading orders...</p>}
            {orders?.length === 0 && <p>No orders yet.</p>}

            <div className="flex flex-col gap-3">
                {orders?.map((order) => (
                    <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
                        <div>
                            <p className="font-semibold">Order #{order.id}: ${Number(order.total).toFixed(2)}</p>
                            <p className="text-sm text-gray-500">{order.user.name} ({order.user.email})</p>
                        </div>
                        <select
                            value={order.status}
                            onChange={(e) => changeStatus(order.id, e.target.value)}
                            aria-label={`Status of order ${order.id}`}
                            className="rounded border bg-background p-2"
                        >
                            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                ))}
            </div>
        </div>
    );
}