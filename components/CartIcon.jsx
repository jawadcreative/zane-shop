"use client";

import Link from "next/link";
import { useCart } from "@/app/context/CartContext";
import { useEffect } from "react";
import gsap from "gsap";

export default function CartIcon() {
    const { totalItems, loaded } = useCart();
    useEffect(() => {
        gsap.from(".bubble", {
            top: 0,
            duration: 2,
            ease: "elastic.out(1.2,0.1)",
        })
    }, [totalItems])

    return (
        <Link href="/cart" className="relative inline-block ">
            <span className="rotate-y-180 inline-block">🛒</span>
            {loaded && totalItems > 0 && (
                <span className="bubble absolute -top-2 -right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] text-background">
                    {totalItems > 99 ? "99+" : totalItems}
                </span>
            )}
        </Link>
    );
}