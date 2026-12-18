import Link from "next/link";

export default async function CheckoutSuccessPage({ params }) {
    const { id } = await params;

    return (
        <main className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-4 py-12 text-center">
            <span aria-hidden="true" className="text-5xl">✅</span>
            <h1 className="mt-5 text-3xl font-bold sm:text-5xl">Payment successful</h1>
            <p className="mt-3 max-w-lg text-foreground/60">
                Your demo payment is complete and order #{id} has been placed.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href={`/orders/${id}`} className="rounded-lg bg-foreground px-5 py-3 font-semibold text-background">
                    View your order
                </Link>
                <Link href="/products" className="rounded-lg border border-foreground/20 px-5 py-3 font-semibold">
                    Continue shopping
                </Link>
            </div>
        </main>
    );
}
