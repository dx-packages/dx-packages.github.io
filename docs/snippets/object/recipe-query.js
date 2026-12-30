import { DXObject, toRaw } from 'dx-object-js';

// Build a search request from optional filters, without "if (!query.filter) …".
function buildQuery({ text, minPrice, maxPrice, tags = [] }) {
  const query = DXObject({ limit: 20 });

  if (text) query.filter.name.$regex = text;
  if (minPrice !== undefined) query.filter.price.$gte = minPrice;
  if (maxPrice !== undefined) query.filter.price.$lte = maxPrice;
  for (const tag of tags) query.filter.tags.$all.push(tag);

  return toRaw(query); // a plain object for fetch() or your database
}

console.log(buildQuery({ minPrice: 10, tags: ['eco'] }));
// → { limit: 20, filter: { price: { $gte: 10 }, tags: { $all: [ 'eco' ] } } }
console.log(buildQuery({}));
// → { limit: 20 }
