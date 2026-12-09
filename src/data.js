import products from './products.json';

export { products };

export const DEPARTMENTS = ['All', ...new Set(products.map((item) => item.dept))];
export const FREE_DELIVERY_OVER = 35;
export const DELIVERY_FEE = 3.99;
export const PROMO_CODES = { FRESH10: 0.1 };

export const money = (value) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
