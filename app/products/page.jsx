import React, { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import SearchBar from '@/components/SearchBar'
import AnimatedGrid from '@/components/AnimatedGrid'
import { fetchApiJson } from '@/lib/api'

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

    const minPrice = typeof params.minPrice === 'string'
        ? params.minPrice.trim()
        : ''

    const maxPrice = typeof params.maxPrice === 'string'
        ? params.maxPrice.trim()
        : ''

    const sort = typeof params.sort === 'string'
        ? params.sort.trim()
        : ''

    const page = Math.max(1, Number(params.page) || 1)

    const query = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
    })
    if (search) query.set('q', search)
    if (category) query.set('category', category)
    if (minPrice) query.set('minPrice', minPrice)
    if (maxPrice) query.set('maxPrice', maxPrice)
    if (sort) query.set('sort', sort)

    const { data: products = [], totalPages = 1 } = await fetchApiJson(`products?${query}`)

    return (
        <>
            {products.length > 0 ? (
                <AnimatedGrid
                    key={`${search}-${category}-${minPrice}-${maxPrice}-${sort}-${page}`}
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
                                    unoptimized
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
                                {item.category?.name ?? item.category}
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
                        href={`/products?page=${page - 1}${search ? `&search=${encodeURIComponent(search)}` : ''}${category ? `&category=${encodeURIComponent(category)}` : ''}${minPrice ? `&minPrice=${encodeURIComponent(minPrice)}` : ''}${maxPrice ? `&maxPrice=${encodeURIComponent(maxPrice)}` : ''}${sort ? `&sort=${encodeURIComponent(sort)}` : ''}`}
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
                        href={`/products?page=${page + 1}${search ? `&search=${encodeURIComponent(search)}` : ''}${category ? `&category=${encodeURIComponent(category)}` : ''}${minPrice ? `&minPrice=${encodeURIComponent(minPrice)}` : ''}${maxPrice ? `&maxPrice=${encodeURIComponent(maxPrice)}` : ''}${sort ? `&sort=${encodeURIComponent(sort)}` : ''}`}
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

async function ProductSearchBar({
    initialSearch,
    initialCategory,
    initialMinPrice,
    initialMaxPrice,
    initialSort,
}) {
    let categories = []
    let categoryError = false

    try {
        const response = await fetchApiJson('categories')
        if (!Array.isArray(response)) {
            throw new Error('zane-api returned an invalid categories response')
        }
        categories = response
    } catch (error) {
        console.error('Failed to fetch categories from zane-api:', error)
        categoryError = true
    }

    return (
        <SearchBar
            initialSearch={initialSearch}
            initialCategory={initialCategory}
            initialMinPrice={initialMinPrice}
            initialMaxPrice={initialMaxPrice}
            initialSort={initialSort}
            categories={categories}
            categoryError={categoryError}
        />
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

    const initialMinPrice = typeof params.minPrice === 'string'
        ? params.minPrice
        : ''

    const initialMaxPrice = typeof params.maxPrice === 'string'
        ? params.maxPrice
        : ''

    const initialSort = typeof params.sort === 'string'
        ? params.sort
        : ''

    return (
        <>
            <div className="mb-8 flex flex-col items-stretch justify-between gap-4 sm:mb-10 sm:flex-row sm:items-center sm:gap-5">
                <h1 className="text-3xl font-bold">
                    All Products
                </h1>

                <Suspense fallback={<div className="h-10 w-full animate-pulse bg-foreground/10 sm:w-96" />}>
                    <ProductSearchBar
                        key={`${initialSearch}-${initialCategory}-${initialMinPrice}-${initialMaxPrice}-${initialSort}`}
                        initialSearch={initialSearch}
                        initialCategory={initialCategory}
                        initialMinPrice={initialMinPrice}
                        initialMaxPrice={initialMaxPrice}
                        initialSort={initialSort}
                    />
                </Suspense>
            </div>

            <Suspense fallback={<ProductSkeleton />}>
                <ProductList searchParams={searchParams} />
            </Suspense>
        </>
    )
}
