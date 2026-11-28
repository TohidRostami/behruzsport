import { describe, expect, it } from "vitest";
import { orderProfit, summarizeProfit } from "../lib/profit";

describe("orderProfit", () => {
  it("is price minus purchase price, times quantity", () => {
    const p = orderProfit({
      discountAmount: 0,
      items: [
        { price: 1_000_000, costPrice: 700_000, quantity: 2 }, // +600k
        { price: 500_000, costPrice: 300_000, quantity: 1 }, //   +200k
      ],
    });
    expect(p.revenue).toBe(2_500_000);
    expect(p.cost).toBe(1_700_000);
    expect(p.profit).toBe(800_000);
    expect(p.units).toBe(3);
    expect(p.unitsWithoutCost).toBe(0);
  });

  it("uses the price the customer actually paid, so a salesperson's in-person discount lowers the profit", () => {
    const listPrice = 1_000_000;
    const online = orderProfit({ discountAmount: 0, items: [{ price: listPrice, costPrice: 700_000, quantity: 1 }] });
    const inPerson = orderProfit({ discountAmount: 0, items: [{ price: 850_000, costPrice: 700_000, quantity: 1 }] });
    expect(online.profit).toBe(300_000);
    expect(inPerson.profit).toBe(150_000);
  });

  it("subtracts an order-level discount code from the profit", () => {
    const p = orderProfit({
      discountAmount: 100_000,
      items: [{ price: 1_000_000, costPrice: 700_000, quantity: 1 }],
    });
    expect(p.revenue).toBe(900_000);
    expect(p.profit).toBe(200_000);
  });

  it("can be negative when sold below cost", () => {
    const p = orderProfit({ discountAmount: 0, items: [{ price: 600_000, costPrice: 700_000, quantity: 3 }] });
    expect(p.profit).toBe(-300_000);
  });

  it("counts units whose purchase price was never recorded, instead of hiding them", () => {
    const p = orderProfit({
      discountAmount: 0,
      items: [
        { price: 100, costPrice: 0, quantity: 2 },
        { price: 100, costPrice: 40, quantity: 1 },
      ],
    });
    expect(p.unitsWithoutCost).toBe(2);
    expect(p.profit).toBe(300 - 40);
  });
});

describe("summarizeProfit", () => {
  const orders = [
    { discountAmount: 0, items: [{ price: 1_000, costPrice: 600, quantity: 1 }] }, // +400
    { discountAmount: 100, items: [{ price: 2_000, costPrice: 1_500, quantity: 1 }] }, // +400
    { discountAmount: 0, items: [{ price: 500, costPrice: 0, quantity: 1 }] }, // +500 (cost unknown)
  ];

  it("adds orders up and works out the margin on revenue", () => {
    const s = summarizeProfit(orders);
    expect(s.orders).toBe(3);
    expect(s.revenue).toBe(1_000 + 1_900 + 500);
    expect(s.cost).toBe(600 + 1_500);
    expect(s.profit).toBe(1_300);
    expect(s.marginPercent).toBe(38.2); // 1300 / 3400
    expect(s.ordersWithoutCost).toBe(1);
  });

  it("has no margin (not 0 or NaN) when there is nothing sold", () => {
    const s = summarizeProfit([]);
    expect(s.profit).toBe(0);
    expect(s.marginPercent).toBeNull();
  });

  it("filtering to a subset changes the totals — the report follows the list", () => {
    const all = summarizeProfit(orders);
    const firstOnly = summarizeProfit(orders.slice(0, 1));
    expect(firstOnly.profit).toBe(400);
    expect(firstOnly.profit).toBeLessThan(all.profit);
  });
});
