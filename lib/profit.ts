/**
 * Money maths for «سود فروش». Pure functions, no database — so the rules are
 * easy to read and to test (tests/profit.test.ts).
 *
 * All amounts are whole tomans.
 *
 * Profit of an order  =  what the customer paid  −  what the shop paid for the goods
 *                     =  Σ(price × qty)  −  discount  −  Σ(costPrice × qty)
 *
 * "What the customer paid" is taken from the order lines (OrderItem.price),
 * not from the product's current price: on an in-person invoice the salesperson
 * may have lowered the unit price, and an online order may have used a
 * discount code. Shipping is پس‌کرایه (paid to the carrier) and is never part
 * of the shop's revenue or profit.
 */

export type ProfitLine = {
  /** Unit price the customer actually paid. */
  price: number;
  /** Unit purchase price at the time of sale (0 = not recorded). */
  costPrice: number;
  quantity: number;
};

export type ProfitOrder = {
  /** Order-level discount, e.g. a discount code (Order.discountAmount). */
  discountAmount: number;
  items: ProfitLine[];
};

export type OrderProfit = {
  /** Money received for the goods: lines minus the order-level discount. */
  revenue: number;
  /** What the shop paid for the goods sold. */
  cost: number;
  /** revenue − cost. Negative when the shop sold below cost. */
  profit: number;
  /** Units sold. */
  units: number;
  /** Units whose purchase price was never recorded (counted at 0 cost). */
  unitsWithoutCost: number;
};

export function orderProfit(order: ProfitOrder): OrderProfit {
  let lines = 0;
  let cost = 0;
  let units = 0;
  let unitsWithoutCost = 0;
  for (const item of order.items) {
    lines += item.price * item.quantity;
    cost += item.costPrice * item.quantity;
    units += item.quantity;
    if (item.costPrice <= 0) unitsWithoutCost += item.quantity;
  }
  // Summed from the lines themselves (not Order.subtotal) so the result can
  // never disagree with the items shown next to it.
  const revenue = lines - order.discountAmount;
  return { revenue, cost, profit: revenue - cost, units, unitsWithoutCost };
}

export type ProfitSummary = OrderProfit & {
  orders: number;
  /** Profit as a share of revenue, in percent; null when there is no revenue. */
  marginPercent: number | null;
  /** Orders that contain at least one unit without a recorded purchase price. */
  ordersWithoutCost: number;
};

export function summarizeProfit(orders: ProfitOrder[]): ProfitSummary {
  const total: ProfitSummary = {
    revenue: 0,
    cost: 0,
    profit: 0,
    units: 0,
    unitsWithoutCost: 0,
    orders: orders.length,
    marginPercent: null,
    ordersWithoutCost: 0,
  };
  for (const order of orders) {
    const p = orderProfit(order);
    total.revenue += p.revenue;
    total.cost += p.cost;
    total.profit += p.profit;
    total.units += p.units;
    total.unitsWithoutCost += p.unitsWithoutCost;
    if (p.unitsWithoutCost > 0) total.ordersWithoutCost++;
  }
  total.marginPercent =
    total.revenue > 0 ? Math.round((total.profit / total.revenue) * 1000) / 10 : null;
  return total;
}
