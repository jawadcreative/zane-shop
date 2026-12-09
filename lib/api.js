const REQUEST_TIMEOUT_MS = 120_000
const RETRY_DELAY_MS = 1_500
const MAX_ATTEMPTS = 2

function getNetworkErrorCode(error) {
    const visited = new Set()
    let current = error

    while (current && typeof current === 'object' && !visited.has(current)) {
        if (typeof current.code === 'string') return current.code
        visited.add(current)
        current = current.cause
    }

    return ''
}

export function getApiUrl(path) {
    const baseUrl = [process.env.NEXT_PUBLIC_API_URL, process.env.API_URL]
        .map((value) => value?.trim())
        .find(Boolean)
        ?.replace(/\/+$/, '')

    if (!baseUrl) {
        throw new Error('Set NEXT_PUBLIC_API_URL or API_URL to the zane-api base URL')
    }

    return `${baseUrl}/${path.replace(/^\/+/, '')}`
}

export async function getApiErrorMessage(response, fallback) {
    const body = await response.text()
    let data

    try {
        data = JSON.parse(body)
    } catch (error) {
        if (error instanceof SyntaxError) return fallback
        throw error
    }

    const error = data?.error
    if (typeof error === 'string' && error.trim()) return error

    if (typeof error?.message === 'string' && error.message.trim()) {
        return error.message
    }

    return fallback
}

/** Fetch JSON from zane-api, allowing time for a sleeping free-tier service to wake. */
export async function fetchApiJson(path) {
    const url = getApiUrl(path)
    let lastError

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
        try {
            const response = await fetch(url, {
                cache: 'no-store',
                signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
            })

            if (response.ok) return await response.json()

            const error = new Error(`zane-api returned ${response.status}`)
            if (response.status < 500 && response.status !== 429) throw error
            lastError = error
        } catch (error) {
            if (getNetworkErrorCode(error) === 'ENOTFOUND') {
                throw new Error(
                    'Could not resolve the zane-api hostname. Check that NEXT_PUBLIC_API_URL or API_URL is set to the deployed zane-api base URL, including its /api path.',
                    { cause: error }
                )
            }

            lastError = error
            if (error?.message?.startsWith('zane-api returned ') &&
                !/returned (429|5\d\d)$/.test(error.message)) {
                throw error
            }
        }

        if (attempt < MAX_ATTEMPTS) {
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
        }
    }

    throw new Error(
        'The product service is taking longer than expected to wake up. Please try again in a moment.',
        { cause: lastError }
    )
}

export async function getProductById(id) {
    const requestedId = Number(id)
    if (!Number.isInteger(requestedId) || requestedId < 1) return null

    try {
        const payload = await fetchApiJson(`products/${requestedId}`)
        const product = payload?.data ?? payload?.product ?? payload
        if (Number(product?.id) === requestedId) return product
    } catch (error) {
        if (error?.message !== 'zane-api returned 404') throw error
    }

    // Some deployed API versions expose the catalog before the detail route.
    // Fall back to the paginated catalog so valid product IDs still resolve.
    const firstPage = await fetchApiJson('products?page=1&limit=50')
    const firstMatch = (firstPage?.data ?? []).find((product) => Number(product.id) === requestedId)
    if (firstMatch) return firstMatch

    const totalPages = Math.max(1, Number(firstPage.totalPages) || 1)
    for (let page = 2; page <= totalPages; page += 1) {
        const payload = await fetchApiJson(`products?page=${page}&limit=50`)
        const product = (payload?.data ?? []).find((item) => Number(item.id) === requestedId)
        if (product) return product
    }

    return null
}
