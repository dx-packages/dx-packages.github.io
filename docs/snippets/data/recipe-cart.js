import DATAX from 'dx-data-js';

const prices = { coffee: 8.5, mug: 12 };
const stock = { coffee: 3, mug: 10 };

DATAX.cart = {};

// One rule for the whole app: whoever changes the cart, stock is checked.
DATAX.on('cart', (sku, quantity) => {
  if (quantity > stock[sku]) {
    console.log(`only ${stock[sku]} ${sku} left`);
    return false;
  }
  queueMicrotask(render); // the handler runs before the change is applied
});

function render() {
  const skus = Object.keys(DATAX.cart);
  const total = skus.reduce((sum, sku) => sum + prices[sku] * DATAX.cart[sku], 0);
  console.log(skus.map((sku) => `${DATAX.cart[sku]} × ${sku}`).join(', '), '| total', total);
}

DATAX.cart.coffee = 2;
await null;
// → 2 × coffee | total 17
DATAX.cart.coffee = 5;
// → only 3 coffee left
DATAX.cart.mug = 1;
await null;
// → 2 × coffee, 1 × mug | total 29
delete DATAX.cart.coffee;
await null;
// → 1 × mug | total 12
