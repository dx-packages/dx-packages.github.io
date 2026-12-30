import { $Central, $Register } from 'dx-central-js';

// core.js — registers first, so nothing can override it
$Register({ routes: { home: '/' }, roles: { admin: ['*'] } });

// plugin-shop.js
$Register({ routes: { shop: '/shop', home: '/shop-home' } }); // "home" is ignored

// plugin-blog.js
$Register({ routes: { blog: '/blog' }, roles: { admin: [], editor: ['posts'] } });

// main.js
const app = $Central();
console.log(Object.entries(app.routes));
// → [ [ 'home', '/' ], [ 'shop', '/shop' ], [ 'blog', '/blog' ] ]
console.log(JSON.stringify(app.roles));
// → {"admin":["*"],"editor":["posts"]}
