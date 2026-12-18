# Zane Shop

A responsive e-commerce storefront built with Next.js and React. Customers can browse products, create an account, place orders and view their order history. Admins can manage products and update order statuses.

**Live site:** https://zane-shop.vercel.app
**Backend repo:** [zane-api-neon](https://github.com/jawadcreative/zane-api-neon)

## Screenshots

### Home

![Zane Shop home page](./public/screenshots/home.png)

### Products

![Zane Shop product catalog](./public/screenshots/products.png)

### Shopping cart

![Zane Shop shopping cart](./public/screenshots/cart.png)

## Features

**Customers**

- Register and log in
- Search, filter, sort and paginate products
- Product detail pages
- Persistent cart using `localStorage`
- Shipping and validated demo-payment checkout, order history and order details

**Admins**

- Create and edit products
- Manage orders and change their status

**UI and SEO**

- Responsive design with Tailwind CSS
- GSAP animations
- Loading, error and not-found states
- Metadata, Open Graph images, JSON-LD, robots and sitemap

## Tech stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- GSAP
- Deployed on Vercel

## Run locally

You need Node.js 20.9 or newer for the frontend (the backend needs 22.12 or newer).

1. **Start the backend first.** Follow the [zane-api README](https://github.com/jawadcreative/zane-api-neon#readme). It should be running at `http://localhost:3000`.

2. **Clone and install the frontend** in a second terminal:

   ```bash
   git clone https://github.com/jawadcreative/zane-shop.git
   cd zane-shop
   npm install
   ```

3. **Create a `.env.local` file** in the project root:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   ```

4. **Start the frontend on port 3001:**

   ```bash
   npm run dev -- -p 3001
   ```

   Port 3001 matters: the backend's CORS settings allow `http://localhost:3001`. To use another port, set `FRONTEND_URL` in the backend's `.env` to that origin and restart the backend.

5. **Open** http://localhost:3001 in your browser.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Zane API, including `/api` |
| `API_URL` | No | Server-side fallback, used only if `NEXT_PUBLIC_API_URL` is not set |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Project structure

```text
app/
  (auth)/       # Login and register
  products/     # Catalog and product details
  cart/         # Shopping cart
  checkout/     # Checkout
  orders/       # Order history and order details
  admin/        # Admin products and orders
  context/      # Cart and toast state
components/     # Shared UI components
lib/            # API helpers
public/         # Images and screenshots
```

## What I learned

I learned a lot of new things in Next.js. I had heard about its automatic loading and error handling and custom "not found" pages, but this was the first time I actually implemented them, and it was amazing. I also learned how to fetch APIs on the server side, and how to add an item to a cart. One especially valuable thing was seeing how SEO works in practice. I had used Context before, but this time I understood it much better.