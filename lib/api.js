export function getApiUrl(path) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, '')

    if (!baseUrl) {
        throw new Error('NEXT_PUBLIC_API_URL must be set')
    }

    return `${baseUrl}/${path.replace(/^\/+/, '')}`
}
