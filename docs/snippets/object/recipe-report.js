import { DXObject, toRaw } from 'dx-object-js';

const orders = [
  { country: 'ES', month: 'jan', total: 30 },
  { country: 'MX', month: 'jan', total: 12 },
  { country: 'ES', month: 'feb', total: 8 },
  { country: 'ES', month: 'jan', total: 5 },
];

const report = DXObject({});

for (const order of orders) {
  const bucket = report[order.country][order.month];
  bucket.orders.push(order.total); // creates the array on first use
  bucket.total = (toRaw(bucket.total) ?? 0) + order.total; // count from zero
}

console.log(JSON.stringify(report.ES));
// → {"jan":{"orders":[30,5],"total":35},"feb":{"orders":[8],"total":8}}
console.log(report.MX.jan.total);
// → 12
