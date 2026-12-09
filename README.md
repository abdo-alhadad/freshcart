# FreshCart

A grocery storefront: browse 27 lines by department, search the shelves, build a basket that survives a refresh, apply a promo code and check out.

**Live:** https://abdo-alhadad.github.io/freshcart/

## What it does
- Department filters, search and four sort orders
- Basket with quantity steppers, saved to `localStorage`
- Free delivery over $35, promo codes (`FRESH10`), and an order confirmation step
- Product data taken from the public DummyJSON API and kept in `src/products.json`, so the page needs no backend at runtime

## Tech
- React 18 + Vite
- Plain CSS with custom properties, no UI framework
