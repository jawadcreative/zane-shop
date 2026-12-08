"use client"

export default function ProductsError({ retry }) {
    return (
        <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
            <h1 className="text-2xl font-bold">Products are taking a while to load</h1>
            <p className="max-w-lg text-foreground/70">
                The product service may be waking up. Please try again in a moment.
            </p>
            <button
                type="button"
                onClick={() => retry()}
                className="border border-foreground bg-foreground px-5 py-2 text-background"
            >
                Try again
            </button>
        </main>
    )
}
