// Used only when the demo catalogue API cannot be reached during seeding.
const img = (seed) => [`https://picsum.photos/seed/${seed}/800/800`];

export const fallbackProducts = [
  { name: 'Aurora Wireless Headphones', category: 'mobile-accessories', brand: 'Aurora', price: 129.99, compareAtPrice: 159.99, stock: 25, rating: 4.7, numReviews: 3, featured: true, images: img('headphones'), description: 'Over-ear wireless headphones with active noise cancellation, 40-hour battery life and fast USB-C charging.' },
  { name: 'Nimbus 14 Laptop', category: 'laptops', brand: 'Nimbus', price: 899, compareAtPrice: 999, stock: 10, rating: 4.6, numReviews: 3, featured: true, images: img('laptop'), description: 'A 14-inch ultralight laptop with a 2.8K display, 16 GB RAM and 512 GB SSD for work on the go.' },
  { name: 'Pulse X Smartphone', category: 'smartphones', brand: 'Pulse', price: 649, stock: 18, rating: 4.5, numReviews: 3, featured: true, images: img('phone'), description: '6.5-inch OLED smartphone with a triple camera, 5G and an all-day battery.' },
  { name: 'Slate 11 Tablet', category: 'tablets', brand: 'Slate', price: 429, stock: 14, rating: 4.4, numReviews: 2, images: img('tablet'), description: 'An 11-inch tablet with stylus support, ideal for notes, sketching and streaming.' },
  { name: 'Chrono Steel Watch', category: 'mens-watches', brand: 'Chrono', price: 219, compareAtPrice: 259, stock: 9, rating: 4.8, numReviews: 3, featured: true, images: img('watch'), description: 'Stainless steel automatic watch with sapphire glass and 100 m water resistance.' },
  { name: 'Terra Leather Tote', category: 'womens-bags', brand: 'Terra', price: 149, stock: 12, rating: 4.3, numReviews: 2, images: img('bag'), description: 'Full-grain leather tote with a padded laptop sleeve and magnetic closure.' },
  { name: 'Horizon Polarized Sunglasses', category: 'sunglasses', brand: 'Horizon', price: 79, stock: 30, rating: 4.2, numReviews: 2, images: img('sunglasses'), description: 'Lightweight polarized sunglasses with UV400 protection.' },
  { name: 'Cedar & Amber Eau de Parfum', category: 'fragrances', brand: 'Maison Vale', price: 95, stock: 20, rating: 4.6, numReviews: 3, featured: true, images: img('perfume'), description: 'A warm woody fragrance with notes of cedar, amber and bergamot. 100 ml.' },
  { name: 'Stride Running Shoes', category: 'mens-shoes', brand: 'Stride', price: 119, compareAtPrice: 139, stock: 22, rating: 4.5, numReviews: 3, images: img('shoes'), description: 'Breathable running shoes with responsive foam cushioning.' },
  { name: 'Lumen Ceramic Table Lamp', category: 'home-decoration', brand: 'Lumen', price: 59, stock: 16, rating: 4.4, numReviews: 2, images: img('lamp'), description: 'Hand-glazed ceramic table lamp with a linen shade and warm LED bulb.' },
  { name: 'Volt 20K Power Bank', category: 'mobile-accessories', brand: 'Volt', price: 39, stock: 40, rating: 4.3, numReviews: 2, images: img('powerbank'), description: '20,000 mAh power bank with 65 W USB-C PD, charges a laptop and phone together.' },
  { name: 'Nimbus 16 Pro Laptop', category: 'laptops', brand: 'Nimbus', price: 1499, stock: 6, rating: 4.7, numReviews: 3, featured: true, images: img('laptop-pro'), description: '16-inch creator laptop with a dedicated GPU, 32 GB RAM and 1 TB SSD.' },
];
