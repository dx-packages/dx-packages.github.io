import { DXObject, toRaw } from 'dx-object-js';

interface Order {
  customer?: { name?: string; address?: { city?: string } };
  lines?: { sku: string; qty: number }[];
}

const order = DXObject<Order>({});

// Optional objects and arrays can be written through: no "?." and no "!".
order.customer.address.city = 'Madrid';
order.lines.push({ sku: 'A-1', qty: 1 });

// Leaf values keep their declared type.
const city: string | undefined = order.customer.address.city;

// @ts-expect-error a city is a string
order.customer.address.city = 42;

// The raw object, typed as your data.
const data: Order = toRaw(order);

console.log(city, data);
