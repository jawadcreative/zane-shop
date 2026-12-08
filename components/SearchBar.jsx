"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getApiUrl } from "@/lib/api"

const SearchBar = ({
    initialSearch = '',
    initialCategory = '',
    initialMinPrice = '',
    initialMaxPrice = '',
    initialSort = ''
}) => {
    const [search, setSearch] = useState(initialSearch)
    const [category, setCategory] = useState(initialCategory)
    const [minPrice, setMinPrice] = useState(initialMinPrice)
    const [maxPrice, setMaxPrice] = useState(initialMaxPrice)
    const [sort, setSort] = useState(initialSort)
    const [categories, setCategories] = useState([])
    const router = useRouter()

    useEffect(() => {
        async function fetchCategories() {
            try {
                const response = await fetch(getApiUrl('categories'))

                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`)
                }

                const data = await response.json()
                setCategories(data)
            } catch (error) {
                console.error('Failed to fetch categories:', error)
            }
        }

        fetchCategories()
    }, [])

    function handleSearch(e) {
        e.preventDefault()

        const params = new URLSearchParams()

        if (search.trim()) {
            params.set('search', search.trim())
        }

        if (category) {
            params.set('category', category)
        }

        if (minPrice !== '') {
            params.set('minPrice', minPrice)
        }

        if (maxPrice !== '') {
            params.set('maxPrice', maxPrice)
        }

        if (sort) {
            params.set('sort', sort)
        }

        const query = params.toString()
        router.push(query ? `/products?${query}` : '/products')
    }

    return (
        <form onSubmit={handleSearch} className="flex w-full flex-wrap gap-2 pt-16 lg:w-auto">
            <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="min-w-0 flex-1 border border-foreground/40 p-2 outline-none sm:w-64 sm:flex-none"
            />

            <select
                name="category"
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="shrink-0 cursor-pointer border border-foreground/40 bg-background p-2 outline-none sm:w-48"
            >
                <option value="">All Categories</option>
                {categories.map((item) => {
                    const value = typeof item === 'string' ? item : item.slug
                    const label = typeof item === 'string'
                        ? item.replaceAll('-', ' ')
                        : item.name

                    return (
                        <option key={value} value={value} className="capitalize">
                            {label}
                        </option>
                    )
                })}
            </select>

            <input
                type="number"
                name="minPrice"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                min="0"
                step="0.01"
                placeholder="Min price"
                aria-label="Minimum price"
                className="w-28 border border-foreground/40 bg-background p-2 outline-none"
            />

            <input
                type="number"
                name="maxPrice"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min="0"
                step="0.01"
                placeholder="Max price"
                aria-label="Maximum price"
                className="w-28 border border-foreground/40 bg-background p-2 outline-none"
            />

            <select
                name="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="shrink-0 cursor-pointer border border-foreground/40 bg-background p-2 outline-none"
                aria-label="Sort products"
            >
                <option value="">Default</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
                <option value="rating">Highest Rated</option>
            </select>

            <button type="submit" className="shrink-0 cursor-pointer border border-foreground bg-foreground px-4 py-2 text-background sm:px-6">Search</button>
        </form>
    )
}

export default SearchBar