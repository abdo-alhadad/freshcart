import { useEffect, useMemo, useState } from 'react';
import {
  DEPARTMENTS,
  DELIVERY_FEE,
  FREE_DELIVERY_OVER,
  PROMO_CODES,
  money,
  products,
} from './data.js';

const STORAGE_KEY = 'freshcart.basket';
const SORTS = [
  { id: 'shelf', label: 'Shelf order' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'rating', label: 'Top rated' },
];

function readBasket() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function Stepper({ qty, onAdd, onRemove, label }) {
  return (
    <div className="stepper">
      <button type="button" onClick={onRemove} aria-label={`Remove one ${label}`}>−</button>
      <span>{qty}</span>
      <button type="button" onClick={onAdd} aria-label={`Add one ${label}`}>+</button>
    </div>
  );
}

function ProductCard({ product, qty, onAdd, onRemove }) {
  const soldOut = product.stock === 0;
  return (
    <article className={`product ${soldOut ? 'is-out' : ''}`}>
      <div className="product__media">
        <img src={product.image} alt={product.title} loading="lazy" />
        {product.was ? <span className="tag tag--sale">Save {Math.round((1 - product.price / product.was) * 100)}%</span> : null}
        {soldOut ? <span className="tag tag--out">Sold out</span> : null}
      </div>
      <div className="product__body">
        <span className="product__unit">{product.unit}</span>
        <h3>{product.title}</h3>
        <p className="product__desc">{product.description}</p>
        <div className="product__meta">
          <span className="rating">★ {product.rating}</span>
          <span className="stock">{soldOut ? 'Back soon' : `${product.stock} in stock`}</span>
        </div>
        <div className="product__foot">
          <span className="price">
            {money(product.price)}
            {product.was ? <s>{money(product.was)}</s> : null}
          </span>
          {qty > 0 && !soldOut ? (
            <Stepper qty={qty} onAdd={onAdd} onRemove={onRemove} label={product.title} />
          ) : (
            <button type="button" className="add" onClick={onAdd} disabled={soldOut}>
              {soldOut ? 'Unavailable' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function Basket({ lines, open, onClose, onChange, onCheckout, placed }) {
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const [promo, setPromo] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const discount = appliedPromo ? subtotal * PROMO_CODES[appliedPromo] : 0;
  const delivery = subtotal === 0 || subtotal - discount >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
  const total = Math.max(0, subtotal - discount + delivery);
  const items = lines.reduce((sum, line) => sum + line.qty, 0);

  function applyPromo(event) {
    event.preventDefault();
    const code = promo.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError('That code is not valid.');
    }
  }

  if (!open) return null;

  return (
    <div className="basket-backdrop" onClick={onClose}>
      <aside className="basket" onClick={(event) => event.stopPropagation()} aria-label="Basket">
        <header className="basket__head">
          <div>
            <span className="eyebrow">Your basket</span>
            <h2>{items} {items === 1 ? 'item' : 'items'}</h2>
          </div>
          <button type="button" className="basket__close" onClick={onClose} aria-label="Close basket">×</button>
        </header>

        {placed ? (
          <div className="placed">
            <span className="placed__check" aria-hidden="true">✓</span>
            <h3>Order {placed} is in.</h3>
            <p>We would pick this basket now and deliver it in the next slot. This is a demo storefront, so no payment was taken.</p>
            <button type="button" className="primary" onClick={onClose}>Keep shopping</button>
          </div>
        ) : lines.length === 0 ? (
          <p className="basket__empty">Nothing in the basket yet. Add something from the shelves.</p>
        ) : (
          <>
            <ul className="basket__list">
              {lines.map(({ product, qty }) => (
                <li key={product.id}>
                  <img src={product.image} alt="" />
                  <div className="basket__line">
                    <span className="basket__name">{product.title}</span>
                    <span className="basket__unit">{product.unit} · {money(product.price)}</span>
                    <Stepper
                      qty={qty}
                      onAdd={() => onChange(product.id, 1)}
                      onRemove={() => onChange(product.id, -1)}
                      label={product.title}
                    />
                  </div>
                  <span className="basket__lineTotal">{money(product.price * qty)}</span>
                </li>
              ))}
            </ul>

            <form className="promo" onSubmit={applyPromo}>
              <input
                value={promo}
                onChange={(event) => setPromo(event.target.value)}
                placeholder="Promo code (try FRESH10)"
                aria-label="Promo code"
              />
              <button type="submit">Apply</button>
            </form>
            {promoError ? <p className="promo__error">{promoError}</p> : null}

            <dl className="totals">
              <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
              {discount > 0 ? <div><dt>Discount ({appliedPromo})</dt><dd>−{money(discount)}</dd></div> : null}
              <div><dt>Delivery</dt><dd>{delivery === 0 ? 'Free' : money(delivery)}</dd></div>
              <div className="totals__grand"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
            {delivery > 0 ? (
              <p className="basket__hint">Add {money(FREE_DELIVERY_OVER - (subtotal - discount))} more for free delivery.</p>
            ) : null}
            <button type="button" className="primary primary--wide" onClick={onCheckout}>
              Checkout · {money(total)}
            </button>
          </>
        )}
      </aside>
    </div>
  );
}

export default function App() {
  const [basket, setBasket] = useState(readBasket);
  const [dept, setDept] = useState('All');
  const [sort, setSort] = useState('shelf');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(basket));
  }, [basket]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  function changeQty(id, delta) {
    setBasket((current) => {
      const next = { ...current };
      const value = (next[id] ?? 0) + delta;
      if (value <= 0) delete next[id];
      else next[id] = value;
      return next;
    });
  }

  function addToBasket(product) {
    changeQty(product.id, 1);
    setToast(`${product.title} added`);
  }

  const lines = useMemo(
    () => Object.entries(basket)
      .map(([id, qty]) => ({ product: products.find((item) => item.id === Number(id)), qty }))
      .filter((line) => line.product),
    [basket],
  );

  const items = lines.reduce((sum, line) => sum + line.qty, 0);

  const shelf = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (dept !== 'All' && product.dept !== dept) return false;
      if (needle && !`${product.title} ${product.dept}`.toLowerCase().includes(needle)) return false;
      return true;
    });
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [dept, sort, query]);

  const cheapest = Math.min(...products.map((product) => product.price));

  return (
    <div className="app">
      <header className="header">
        <div className="shell header__inner">
          <a className="logo" href="#top">
            <span className="logo__mark" aria-hidden="true">F</span>
            FreshCart
          </a>
          <div className="search">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search milk, eggs, coffee…"
              aria-label="Search the shelves"
            />
          </div>
          <button type="button" className="basketBtn" onClick={() => setOpen(true)}>
            Basket <span>{items}</span>
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="shell hero__inner">
          <div className="hero__copy">
            <span className="eyebrow">Next slot today · 6–9 pm</span>
            <h1>Groceries that arrive while the kettle boils.</h1>
            <p>
              {products.length} lines on the shelf today, from {money(cheapest)}. Free delivery over{' '}
              {money(FREE_DELIVERY_OVER)}, and a real basket that remembers what you picked.
            </p>
          </div>
          <div className="hero__panel">
            <span className="eyebrow">Today only</span>
            <p className="hero__panelBig">10% off with <code>FRESH10</code></p>
            <p className="hero__panelSmall">Applies to the whole basket at checkout.</p>
          </div>
        </div>
      </section>

      <main className="shell">
        <div className="toolbar">
          <div className="chips">
            {DEPARTMENTS.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${dept === item ? 'is-active' : ''}`}
                onClick={() => setDept(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {SORTS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>

        {shelf.length === 0 ? (
          <p className="empty">Nothing on the shelf matches that. Try another department.</p>
        ) : (
          <div className="grid">
            {shelf.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                qty={basket[product.id] ?? 0}
                onAdd={() => addToBasket(product)}
                onRemove={() => changeQty(product.id, -1)}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="shell footer__inner">
          <span>FreshCart — a React storefront. Product data from the public DummyJSON API.</span>
          <a href="https://github.com/abdo-alhadad/freshcart">Source on GitHub</a>
        </div>
      </footer>

      {toast ? <div className="toast">{toast}</div> : null}

      <Basket
        lines={lines}
        open={open}
        onClose={() => { setOpen(false); setPlaced(null); }}
        onChange={changeQty}
        placed={placed}
        onCheckout={() => setPlaced(`FC-${Math.floor(1000 + Math.random() * 9000)}`)}
      />
    </div>
  );
}
