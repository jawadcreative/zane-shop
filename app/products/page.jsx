import React, { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import SearchBar from '@/components/SearchBar'
import AnimatedGrid from '@/components/AnimatedGrid'

const LIMIT = 16

function ProductSkeleton() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                    <div className="h-56 bg-foreground/10 rounded-lg" />
                    <div className="h-5 w-3/4 bg-foreground/10 rounded" />
                    <div className="h-4 w-1/4 bg-foreground/10 rounded" />
                </div>
            ))}
        </div>
    )
}

async function ProductList({ searchParams }) {
    // Access searchParams inside Suspense
    const params = await searchParams

    const search = typeof params.search === 'string'
        ? params.search.trim()
        : ''

    const category = typeof params.category === 'string'
        ? params.category.trim()
        : ''

    const page = Math.max(1, Number(params.page) || 1)

    let url

    if (category) {
        url = `https://dummyjson.com/products/category/${encodeURIComponent(category)}?limit=${LIMIT}&skip=${(page - 1) * LIMIT}`
    } else if (search) {
        url = `https://dummyjson.com/products/search?q=${encodeURIComponent(search)}&limit=${LIMIT}&skip=${(page - 1) * LIMIT}`
    } else {
        url = `https://dummyjson.com/products?limit=${LIMIT}&skip=${(page - 1) * LIMIT}`
    }

    const response = await fetch(url)

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`)
    }

    const { products, total } = await response.json()

    const totalPages = Math.ceil(total / LIMIT)

    return (
        <>
            {products.length > 0 ? (
                <AnimatedGrid
                    key={`${search}-${category}-${page}`}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
                >
                    {products.map((item) => (
                        <Link
                            href={`/products/${item.id}`}
                            key={item.id}
                            className="group product-card"
                        >
                            <div className="relative h-64 bg-foreground/5 rounded-lg overflow-hidden">
                                <Image
                                    src={item.thumbnail}
                                    alt={item.title}
                                    fill
                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>

                            <h2 className="font-semibold mt-3">
                                {item.title}
                            </h2>

                            <p className="text-foreground/60 text-sm capitalize">
                                {item.category}
                            </p>

                            <div className="flex items-center justify-between">
                                <p className="font-bold mt-2">
                                    ${item.price}
                                </p>
                                <p>⭐ {item.rating}</p>
                            </div>
                        </Link>
                    ))}
                </AnimatedGrid>
            ) : (
                <div className="py-20 text-center">
                    <h2 className="text-2xl font-bold">
                        No products found
                    </h2>
                    <p className="text-foreground/60 mt-2">
                        Try searching for another product.
                    </p>
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-12">
                    <Link
                        href={`/products?page=${page - 1}${search ? `&search=${encodeURIComponent(search)}` : ''}${category ? `&category=${encodeURIComponent(category)}` : ''}`}
                        className={`px-4 py-2 border rounded ${page === 1
                            ? 'pointer-events-none opacity-40'
                            : ''
                            }`}
                        aria-disabled={page === 1}
                    >
                        Previous
                    </Link>

                    <span>
                        Page {page} of {totalPages}
                    </span>

                    <Link
                        href={`/products?page=${page + 1}${search ? `&search=${encodeURIComponent(search)}` : ''}${category ? `&category=${encodeURIComponent(category)}` : ''}`}
                        className={`px-4 py-2 border rounded ${page >= totalPages
                            ? 'pointer-events-none opacity-40'
                            : ''
                            }`}
                        aria-disabled={page >= totalPages}
                    >
                        Next
                    </Link>
                </div>
            )}
        </>
    )
}

export default function ProductsPage({ searchParams }) {
    return (
        <main className="px-4 pb-10 pt-8 sm:px-6 sm:pt-10">

            <Suspense fallback={<ProductSkeleton />}>
                <ProductsContent searchParams={searchParams} />
            </Suspense>

        </main>
    )
}

async function ProductsContent({ searchParams }) {
    // This component is inside Suspense
    const params = await searchParams

    const initialSearch = typeof params.search === 'string'
        ? params.search
        : ''

    const initialCategory = typeof params.category === 'string'
        ? params.category
        : ''

    return (
        <>
            <div className="mb-8 flex flex-col items-stretch justify-between gap-4 sm:mb-10 sm:flex-row sm:items-center sm:gap-5">
                <h1 className="text-3xl font-bold">
                    All Products
                </h1>

                <SearchBar
                    key={`${initialSearch}-${initialCategory}`}
                    initialSearch={initialSearch}
                    initialCategory={initialCategory}
                />
            </div>

            <Suspense fallback={<ProductSkeleton />}>
                <ProductList searchParams={searchParams} />
            </Suspense>
        </>
    )
}
