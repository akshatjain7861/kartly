export const FREE_SHIPPING_OVER = 100;
export const SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.05;

const round2 = (n) => Math.round(n * 100) / 100;

/** Server-side price calculation; the client's numbers are never trusted. */
export function calcTotals(items) {
  const itemsPrice = round2(items.reduce((sum, i) => sum + i.price * i.qty, 0));
  const shippingPrice = itemsPrice === 0 || itemsPrice >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const taxPrice = round2(itemsPrice * TAX_RATE);
  const totalPrice = round2(itemsPrice + shippingPrice + taxPrice);
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
}
