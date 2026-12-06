require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const { connectDatabase } = require('../src/config/database');
const { bootstrapAdmin, hasFirebaseCredentials } = require('../src/config/firebaseAdmin');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const User = require('../src/models/User');

const image = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Smart tech for everyday momentum.', image: image('photo-1505740420928-5e560c06d30e'), accent: '#D7E8D3', sortOrder: 1 },
  { name: 'Beauty & Cosmetics', slug: 'beauty-cosmetics', description: 'Small rituals with a polished finish.', image: image('photo-1556228720-195a672e8a03'), accent: '#F0E0E0', sortOrder: 2 },
  { name: 'Toys & Games', slug: 'toys-games', description: 'Bright ideas for off-screen fun.', image: image('photo-1587654780291-39c9404d746b'), accent: '#F2E7B4', sortOrder: 3 },
  { name: 'Everyday Essentials', slug: 'everyday-essentials', description: 'The useful stuff, made more considered.', image: image('photo-1602143407151-7111542de6e8'), accent: '#DDE6EB', sortOrder: 4 },
  { name: 'Home Decor', slug: 'home-decor', description: 'Thoughtful layers for home.', image: image('photo-1507473885765-e6ed057f782c'), accent: '#E8DDCF', sortOrder: 5 },
  { name: 'Kitchen & Dining', slug: 'kitchen-dining', description: 'For slow breakfasts and busy dinners.', image: image('photo-1495474472287-4d71bcdd2085'), accent: '#DFE7D1', sortOrder: 6 },
  { name: 'Fashion & Accessories', slug: 'fashion-accessories', description: 'The finishing pieces you reach for.', image: image('photo-1553062407-98eeb64c6a62'), accent: '#E5D9CA', sortOrder: 7 }
];

const products = [
  { name: 'SonicFold Wireless Headphones', slug: 'sonicfold-wireless-headphones', sku: 'OSM-EL-001', category: 'Electronics', description: 'Comfort-first over-ear headphones with a clean foldable silhouette and soft noise isolation.', price: 2499, compareAtPrice: 2999, image: image('photo-1505740420928-5e560c06d30e'), imageAlt: 'White wireless headphones', stock: 18, rating: 4.8, reviewCount: 128, featured: true, badges: ['Bestseller'] },
  { name: 'Arc Mini Smart Watch', slug: 'arc-mini-smart-watch', sku: 'OSM-EL-002', category: 'Electronics', description: 'A compact everyday smart watch with activity tracking, message alerts and a lively OLED face.', price: 3299, compareAtPrice: 3799, image: image('photo-1523275335684-37898b6baf30'), imageAlt: 'Minimal smart watch on wrist', stock: 11, rating: 4.7, reviewCount: 86, featured: true, badges: ['New'] },
  { name: 'PocketBeat Bluetooth Speaker', slug: 'pocketbeat-bluetooth-speaker', sku: 'OSM-EL-003', category: 'Electronics', description: 'Small, weighty and surprisingly loud. A desk-to-picnic speaker with an eight-hour battery.', price: 1499, image: image('photo-1608043152269-423dbba4e7e1'), imageAlt: 'Portable Bluetooth speaker', stock: 24, rating: 4.5, reviewCount: 54, badges: ['Popular'] },
  { name: 'Cloud Veil Face Serum', slug: 'cloud-veil-face-serum', sku: 'OSM-BE-001', category: 'Beauty & Cosmetics', description: 'A light daily serum with a soft dewy finish and a simple, skin-friendly formula.', price: 799, image: image('photo-1556228720-195a672e8a03'), imageAlt: 'Skincare serum bottles', stock: 29, rating: 4.7, reviewCount: 105, featured: true, badges: ['Trending'] },
  { name: 'Amber Bloom Eau de Parfum', slug: 'amber-bloom-eau-de-parfum', sku: 'OSM-BE-002', category: 'Beauty & Cosmetics', description: 'A warm floral fragrance in a gift-ready glass bottle, balanced with cedar and citrus.', price: 1399, compareAtPrice: 1599, image: image('photo-1541643600914-78b084683601'), imageAlt: 'Perfume bottle on a table', stock: 14, rating: 4.6, reviewCount: 71, badges: ['Gift pick'] },
  { name: 'Soft Matte Lip Colour', slug: 'soft-matte-lip-colour', sku: 'OSM-BE-003', category: 'Beauty & Cosmetics', description: 'Comfortable pigment that stays soft, with a wearable rosewood tone for every day.', price: 499, image: image('photo-1586495777744-4413f21062fa'), imageAlt: 'Cosmetic lip color product', stock: 37, rating: 4.5, reviewCount: 49, badges: [] },
  { name: 'Build & Bloom Blocks', slug: 'build-and-bloom-blocks', sku: 'OSM-TY-001', category: 'Toys & Games', description: 'A 42-piece wooden building set in cheerful shapes for open-ended tabletop play.', price: 999, image: image('photo-1587654780291-39c9404d746b'), imageAlt: 'Colourful wooden building blocks', stock: 19, rating: 4.8, reviewCount: 63, featured: true, badges: ['Parent pick'] },
  { name: 'Sunday Strategy Board Game', slug: 'sunday-strategy-board-game', sku: 'OSM-TY-002', category: 'Toys & Games', description: 'A fresh strategy game for two to four players, designed for a bright Sunday table.', price: 1199, image: image('photo-1610890716171-6b1bb98ffd09'), imageAlt: 'Board game on table', stock: 10, rating: 4.6, reviewCount: 39, badges: [] },
  { name: 'Woodland Memory Cards', slug: 'woodland-memory-cards', sku: 'OSM-TY-003', category: 'Toys & Games', description: 'A cheerful matching game with illustrated woodland friends for rainy-day play.', price: 649, image: image('photo-1714618888538-8d15a9228236'), imageAlt: 'Wooden toy animals', stock: 22, rating: 4.5, reviewCount: 48, badges: ['Family favorite'] },
  { name: 'SteelSip Travel Bottle', slug: 'steelsip-travel-bottle', sku: 'OSM-ES-001', category: 'Everyday Essentials', description: 'Leak-resistant insulated steel bottle that keeps drinks cool through the longest commute.', price: 699, compareAtPrice: 849, image: image('photo-1602143407151-7111542de6e8'), imageAlt: 'Reusable steel water bottle', stock: 31, rating: 4.7, reviewCount: 168, featured: true, badges: ['Top rated'] },
  { name: 'Market Pantry Tote', slug: 'market-pantry-tote', sku: 'OSM-ES-002', category: 'Everyday Essentials', description: 'A sturdy woven grocery tote with room for a market run, a library stack or both.', price: 549, image: image('photo-1542838132-92c53300491e'), imageAlt: 'Fresh produce in a grocery tote', stock: 25, rating: 4.5, reviewCount: 42, badges: ['Everyday'] },
  { name: 'Citrus Home Refill Kit', slug: 'citrus-home-refill-kit', sku: 'OSM-ES-003', category: 'Everyday Essentials', description: 'Plant-based home cleaning essentials in refillable bottles with a fresh citrus finish.', price: 799, image: image('photo-1649073005971-37babef31983'), imageAlt: 'Eco-friendly cleaning products', stock: 27, rating: 4.6, reviewCount: 52, badges: ['Refillable'] },
  { name: 'Halo Table Lamp', slug: 'halo-table-lamp', sku: 'OSM-HD-001', category: 'Home Decor', description: 'A sculptural table lamp that adds a warm pool of light to a nightstand or reading nook.', price: 1899, image: image('photo-1507473885765-e6ed057f782c'), imageAlt: 'Warm table lamp in home interior', stock: 9, rating: 4.8, reviewCount: 57, featured: true, badges: ['Editor pick'] },
  { name: 'Stone Stem Vase', slug: 'stone-stem-vase', sku: 'OSM-HD-002', category: 'Home Decor', description: 'Matte stoneware vase with an organic neck for a single stem or a small gathered bunch.', price: 849, image: image('photo-1610701596007-11502861dcfa'), imageAlt: 'Ceramic vase with flowers', stock: 16, rating: 4.6, reviewCount: 33, badges: [] },
  { name: 'Quiet Evening Candle Duo', slug: 'quiet-evening-candle-duo', sku: 'OSM-HD-003', category: 'Home Decor', description: 'Two calm, clean-burning candles for a softer room and an unhurried evening.', price: 549, image: image('photo-1654524438022-bd79018661c1'), imageAlt: 'White candles on a table', stock: 18, rating: 4.7, reviewCount: 64, badges: ['Slow living'] },
  { name: 'Brewday Coffee Press', slug: 'brewday-coffee-press', sku: 'OSM-KD-001', category: 'Kitchen & Dining', description: 'A clean-lined coffee press for slow mornings, complete with a heat-safe glass carafe.', price: 1099, image: image('photo-1495474472287-4d71bcdd2085'), imageAlt: 'Fresh coffee setup', stock: 13, rating: 4.7, reviewCount: 66, badges: ['Morning ritual'] },
  { name: 'Cast Iron Skillet', slug: 'cast-iron-skillet', sku: 'OSM-KD-002', category: 'Kitchen & Dining', description: 'A reliable pre-seasoned skillet made for crisp edges, one-pan dinners and years of use.', price: 1699, compareAtPrice: 1999, image: image('photo-1584990347449-a34f2e4ab7c5'), imageAlt: 'Cast iron skillet in kitchen', stock: 12, rating: 4.8, reviewCount: 88, featured: true, badges: ['Kitchen fave'] },
  { name: 'Everyday Serving Spoon Set', slug: 'everyday-serving-spoon-set', sku: 'OSM-KD-003', category: 'Kitchen & Dining', description: 'A warm wooden utensil set that earns its place at the center of a busy kitchen.', price: 899, image: image('photo-1665768976778-22ab017f915a'), imageAlt: 'Wooden kitchen utensils', stock: 20, rating: 4.5, reviewCount: 41, badges: [] },
  { name: 'Daytrip Canvas Backpack', slug: 'daytrip-canvas-backpack', sku: 'OSM-FA-001', category: 'Fashion & Accessories', description: 'A structured canvas backpack for laptop days, short trips and everything in between.', price: 1499, image: image('photo-1553062407-98eeb64c6a62'), imageAlt: 'Canvas backpack', stock: 21, rating: 4.6, reviewCount: 90, featured: true, badges: ['Just in'] },
  { name: 'Quiet Sun Sunglasses', slug: 'quiet-sun-sunglasses', sku: 'OSM-FA-002', category: 'Fashion & Accessories', description: 'Classic square frames with comfortable lightweight arms and UV-protective lenses.', price: 899, image: image('photo-1511499767150-a48a237f0083'), imageAlt: 'Black sunglasses on a surface', stock: 23, rating: 4.5, reviewCount: 47, badges: [] },
  { name: 'Daylight Canvas Tote', slug: 'daylight-canvas-tote', sku: 'OSM-FA-003', category: 'Fashion & Accessories', description: 'A generous natural-canvas tote for market lists, office days and everyday carrying.', price: 749, image: image('photo-1548863227-3af567fc3b27'), imageAlt: 'Canvas market tote', stock: 30, rating: 4.7, reviewCount: 76, badges: ['Everyday'] }
];

async function seedCatalog() {
  await connectDatabase();
  await Promise.all([Category.deleteMany({}), Product.deleteMany({})]);
  await Category.insertMany(categories);
  await Product.insertMany(products);
  if (hasFirebaseCredentials()) {
    const firebaseAdmin = await bootstrapAdmin();
    if (firebaseAdmin) {
      await User.findOneAndUpdate(
        { firebaseUid: firebaseAdmin.uid },
        { firebaseUid: firebaseAdmin.uid, name: firebaseAdmin.displayName || process.env.ADMIN_NAME || 'OneStop Mart Admin', email: firebaseAdmin.email.toLowerCase(), role: 'admin' },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
  }
  console.log(`OneStop Mart seeded with ${categories.length} categories and ${products.length} products.`);
  await mongoose.disconnect();
}

seedCatalog().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exit(1); });
