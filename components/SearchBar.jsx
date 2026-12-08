"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getApiUrl } from "@/lib/api"

const SearchBar = ({ initialSearch = '', initialCategory = '' }) => {
    const [search, setSearch] = useState(initialSearch)
    const [category, setCategory] = useState(initialCategory)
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

        const query = params.toString()
        router.push(query ? `/products?${query}` : '/products')
    }

    return (
        <form onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto pt-16">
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

            <button type="submit" className="shrink-0 cursor-pointer border border-foreground bg-foreground px-4 py-2 text-background sm:px-6">Search</button>
        </form>
    )
}

export default SearchBar