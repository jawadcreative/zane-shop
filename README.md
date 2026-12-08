# Zane Shop

A modern, responsive goods storefront built with Next.js and React. Zane Shop showcases products from its API, lets customers search and browse products, and provides a persistent shopping cart.

**Live site:** https://zane-shop.vercel.app

## Screenshots

### Home

![Zane Shop home page](./public/screenshots/home.png)

### Products

![Zane Shop product catalog](./public/screenshots/products.png)

### Shopping cart

![Zane Shop shopping cart](./public/screenshots/cart.png)

## Features

- Animated home page with a bold storefront introduction
- Product catalog loaded from the configured API
- Product search and paginated browsing
- Responsive product and detail layouts
- Individual product pages with ratings, descriptions, pricing, and stock availability
- Add-to-cart notifications and live cart item counts
- Persistent cart state using browser `localStorage`
- Quantity controls, item removal, and cart clearing
- Order total calculation and a successful checkout confirmation
- GSAP page and product-grid animations
- SEO metadata, Open Graph images, JSON-LD product data, robots, and sitemap support
- Accessible navigation and responsive Tailwind CSS styling

## Tech stack

- [Next.js 16](https://nextjs.org/) - App Router framework
- [React 19](https://react.dev/) - UI components
- [Tailwind CSS 4](https://tailwindcss.com/) - Styling
- [GSAP](https://gsap.com/) - Animations
- Product API configured with `NEXT_PUBLIC_API_URL`
- [Vercel](https://vercel.com/) - Hosting and deployment

## Getting started

### Prerequisites

- Node.js 18.18 or newer
- npm

### Installation

```bash
git clone https://github.com/jawadcreative/zane-shop.git
cd zane-shop
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

Set `NEXT_PUBLIC_API_URL` in `.env.local` to the zane-api base URL, including its `/api` path. Server-only deployments can use `API_URL` instead; the frontend prefers `NEXT_PUBLIC_API_URL` when both are set. The product API retries one slow or temporarily unavailable request to allow a sleeping free-tier service to wake.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Production build

```bash
npm run build
npm run start
```

## Project structure

```text
app/
  page.js                 # Home page
  products/               # Catalog and product detail routes
  cart/                   # Shopping cart
  checkout/               # Checkout confirmation
  context/CartContext.js  # Cart state and localStorage persistence
components/               # Shared navigation, search, buttons, and animations
public/
  images/                 # Brand assets
  screenshots/            # README screenshots
```

## API

Product data is fetched from the API configured by `NEXT_PUBLIC_API_URL` or server-side `API_URL`:

- Catalog: `<API_BASE_URL>/products`
- Search and filters: `?q=...&category=...&minPrice=...&maxPrice=...`
- Sorting: `?sort=price_asc|price_desc|name_asc|name_desc|rating`
- Pagination: `?page=1&limit=16`
- Categories: `<API_BASE_URL>/categories`
- Product details: `<API_BASE_URL>/products/<id>`

## What I Learned
I learned a lot of new things in Next.js. I had heard about its automatic loading and error handling and custom "not found" pages, but this was the first time I actually implemented them, and it was amazing. I also learned how to fetch APIs on the server side, and how to add an item to a cart. One especially valuable thing was seeing how SEO works in practice. I had used Context before, but this time I understood it much better. 

## HOW TO RUN FRONTEND AND BACKEND LOCALLY.
To run your frontend and backend locally, open two separate terminals in VS Code. First, navigate to your backend folder, npm run dev to start the backend server. In the second terminal, navigate to your frontend folder, npm run dev to start the frontend. Keep both terminals running. Open the frontend URL http://localhost:3000 in your browser, and make sure your frontend API requests point to your backend URL http://localhost:3000 or Which port you use.