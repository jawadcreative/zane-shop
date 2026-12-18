"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/app/context/CartContext";
import { getApiErrorMessage, getApiUrl } from "@/lib/api";

const fieldClassName =
    "w-full rounded-lg border border-foreground/15 bg-background px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

function hasValidCardNumberFormat(value) {
    const digits = value.replace(/\D/g, "");
    return /^\d{13,19}$/.test(digits);
}

function isValidExpiry(value) {
    const match = value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!match) return false;

    const monthIndex = Number(match[2]) * 12 + Number(match[1]) - 1;
    const now = new Date();
    const currentMonthIndex = (now.getFullYear() % 100) * 12 + now.getMonth();
    return monthIndex >= currentMonthIndex;
}

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, loaded, clearCart, totalPrice } = useCart();
    const [shipping, setShipping] = useState({
        name: "",
        phone: "",
        address: "",
        city: "",
        postalCode: "",
        country: "",
    });
    const [payment, setPayment] = useState({
        cardholder: "",
        cardNumber: "",
        expiry: "",
        cvc: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    function updateShipping(event) {
        setShipping((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    function updatePayment(event) {
        const { name, value } = event.target;
        setPayment((current) => ({
            ...current,
            [name]: name === "cardNumber" ? value.replace(/[^\d ]/g, "").slice(0, 23) : value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!hasValidCardNumberFormat(payment.cardNumber)) {
            setError("Enter a card number with 13 to 19 digits.");
            return;
        }
        if (!isValidExpiry(payment.expiry)) {
            setError("Enter a valid future expiry date in MM/YY format.");
            return;
        }
        if (!/^\d{3,4}$/.test(payment.cvc)) {
            setError("Enter a valid 3 or 4 digit security code.");
            return;
        }

        setSubmitting(true);
        try {
            const response = await fetch(getApiUrl("/orders"), {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: cart.map((item) => ({ productId: item.id, quantity: item.quantity })),
                }),
            });

            if (response.status === 401) {
                router.push("/login?next=%2Fcheckout");
                return;
            }
            if (!response.ok) {
                throw new Error(await getApiErrorMessage(response, "Could not complete checkout."));
            }

            const { order } = await response.json();
            clearCart();
            setShipping({ name: "", phone: "", address: "", city: "", postalCode: "", country: "" });
            setPayment({ cardholder: "", cardNumber: "", expiry: "", cvc: "" });
            router.push(`/checkout/success/${order.id}`);
        } catch (requestError) {
            setError(requestError.message || "Could not complete checkout.");
        } finally {
            setSubmitting(false);
        }
    }

    if (!loaded) {
        return <div className="flex min-h-[60vh] items-center justify-center">Loading checkout...</div>;
    }

    if (cart.length === 0) {
        return (
            <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-4 px-4">
                <h1 className="text-2xl font-bold">Your cart is empty</h1>
                <Link href="/products" className="underline">Browse products</Link>
            </main>
        );
    }

    return (
        <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-16">
            <Link href="/cart" className="text-sm text-foreground/60 hover:text-foreground">← Back to cart</Link>
            <h1 className="mt-3 text-3xl font-bold">Checkout</h1>
            <p className="mt-2 text-foreground/60">Fill out the demo form to complete your payment. None of these details are sent or saved.</p>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-7">
                    <section className="rounded-xl border border-foreground/10 p-5 sm:p-7">
                        <h2 className="text-xl font-semibold">1. Shipping details</h2>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <label className="text-sm font-medium">
                                Full name
                                <input name="name" autoComplete="off" value={shipping.name} onChange={updateShipping} required minLength={2} maxLength={100} className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium">
                                Phone number
                                <input name="phone" type="tel" autoComplete="off" value={shipping.phone} onChange={updateShipping} required minLength={7} maxLength={30} className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium sm:col-span-2">
                                Street address
                                <input name="address" autoComplete="off" value={shipping.address} onChange={updateShipping} required minLength={5} maxLength={200} className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium">
                                City
                                <input name="city" autoComplete="off" value={shipping.city} onChange={updateShipping} required minLength={2} maxLength={100} className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium">
                                Postal code
                                <input name="postalCode" autoComplete="off" value={shipping.postalCode} onChange={updateShipping} required minLength={3} maxLength={20} className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium sm:col-span-2">
                                Country
                                <input name="country" autoComplete="off" value={shipping.country} onChange={updateShipping} required minLength={2} maxLength={100} className={`${fieldClassName} mt-2`} />
                            </label>
                        </div>
                    </section>

                    <section className="rounded-xl border border-foreground/10 p-5 sm:p-7">
                        <h2 className="text-xl font-semibold">2. Payment details</h2>
                        <p className="mt-2 rounded-lg bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
                            Demo payment only. No real payment is processed, and card details are never sent or saved.
                        </p>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <label className="text-sm font-medium sm:col-span-2">
                                Name on card
                                <input name="cardholder" autoComplete="off" value={payment.cardholder} onChange={updatePayment} required minLength={2} maxLength={100} className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium sm:col-span-2">
                                Card number
                                <input name="cardNumber" inputMode="numeric" autoComplete="off" value={payment.cardNumber} onChange={updatePayment} required placeholder="Any 13–19 digits" className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium">
                                Expiry (MM/YY)
                                <input name="expiry" autoComplete="off" inputMode="numeric" value={payment.expiry} onChange={updatePayment} required pattern="(0[1-9]|1[0-2])\/[0-9]{2}" placeholder="MM/YY" className={`${fieldClassName} mt-2`} />
                            </label>
                            <label className="text-sm font-medium">
                                Security code
                                <input name="cvc" autoComplete="off" inputMode="numeric" value={payment.cvc} onChange={updatePayment} required pattern="[0-9]{3,4}" maxLength={4} className={`${fieldClassName} mt-2`} />
                            </label>
                        </div>
                    </section>
                </div>

                <aside className="h-fit rounded-xl border border-foreground/10 p-5 sm:p-6">
                    <h2 className="text-xl font-semibold">Order summary</h2>
                    <div className="mt-5 space-y-4">
                        {cart.map((item) => (
                            <div key={item.id} className="flex items-center gap-3">
                                <Image src={item.image} alt="" width={56} height={56} className="h-14 w-14 rounded object-cover" />
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-sm font-medium">{item.name}</p>
                                    <p className="text-sm text-foreground/60">Qty {item.quantity}</p>
                                </div>
                                <p className="text-sm font-semibold">${(Number(item.price) * item.quantity).toFixed(2)}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-5 flex justify-between border-t border-foreground/10 pt-4 font-bold">
                        <span>Total</span>
                        <span>${totalPrice.toFixed(2)}</span>
                    </div>
                    {error && <p role="alert" className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</p>}
                    <button type="submit" disabled={submitting} className="mt-5 w-full cursor-pointer rounded-lg bg-foreground px-4 py-3 font-semibold text-background transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50">
                        {submitting ? "Processing demo payment..." : `Pay $${totalPrice.toFixed(2)}`}
                    </button>
                </aside>
            </form>
        </main>
    );
}