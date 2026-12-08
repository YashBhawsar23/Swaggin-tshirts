import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Category from './models/categoryModel.js';
import Product from './models/productModel.js';

dotenv.config();

/**
 * Non-destructive migration helper for upgrading legacy ProShop documents
 * to Swaggin schema (integer paise, Category ObjectId, and variants array).
 *
 * Usage:
 *   node backend/migrate.js up
 *   node backend/migrate.js down
 */
const direction = process.argv[2] || 'up';

await connectDB();

async function migrateUp() {
  let defaultCategory = await Category.findOne({ slug: 'oversized-t-shirts' });
  if (!defaultCategory) {
    defaultCategory = await Category.create({
      name: 'Oversized T-shirts',
      slug: 'oversized-t-shirts',
      description: 'Heavyweight oversized streetwear T-shirts.',
      productType: 'apparel',
      isActive: true,
      displayOrder: 1,
    });
  }

  const rawCollection = mongoose.connection.collection('products');
  const legacyDocs = await rawCollection
    .find({ sellingPricePaise: { $exists: false } })
    .toArray();

  for (const doc of legacyDocs) {
    const legacyPricePaise = Math.round(Number(doc.price || 0) * 100);
    const slugBase = String(doc.name || 'product')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    await rawCollection.updateOne(
      { _id: doc._id },
      {
        $set: {
          slug: doc.slug || `${slugBase}-${doc._id.toString().slice(-4)}`,
          brand: 'Swaggin',
          category: defaultCategory._id,
          productType: 'apparel',
          images: doc.image
            ? [{ url: doc.image, alt: doc.name, isPrimary: true, sortOrder: 0 }]
            : [],
          sellingPricePaise: legacyPricePaise,
          mrpPaise: legacyPricePaise,
          currency: 'INR',
          variants: [
            {
              _id: new mongoose.Types.ObjectId(),
              sku: `MIG-${doc._id.toString().slice(-6).toUpperCase()}-M`,
              size: 'M',
              sizeSystem: 'APPAREL',
              colorName: 'Default',
              colorHex: '#171717',
              stock: Number(doc.countInStock || 0),
              isActive: true,
            },
          ],
          isActive: false, // Hold legacy migrated products inactive for admin review
          _migratedFromLegacy: true,
          _legacySnapshot: {
            price: doc.price,
            category: doc.category,
            image: doc.image,
            countInStock: doc.countInStock,
          },
        },
      }
    );
  }

  console.log(`Migration UP complete. Migrated ${legacyDocs.length} legacy products.`);
  process.exit(0);
}

async function migrateDown() {
  const rawCollection = mongoose.connection.collection('products');
  const migratedDocs = await rawCollection
    .find({ _migratedFromLegacy: true })
    .toArray();

  for (const doc of migratedDocs) {
    const snap = doc._legacySnapshot || {};
    await rawCollection.updateOne(
      { _id: doc._id },
      {
        $set: {
          price: snap.price ?? Math.round((doc.sellingPricePaise || 0) / 100),
          category: snap.category ?? 'Uncategorized',
          image: snap.image ?? '',
          countInStock: snap.countInStock ?? 0,
        },
        $unset: {
          _migratedFromLegacy: '',
          _legacySnapshot: '',
        },
      }
    );
  }

  console.log(`Migration DOWN complete. Reverted ${migratedDocs.length} products.`);
  process.exit(0);
}

if (direction === 'down') {
  await migrateDown();
} else {
  await migrateUp();
}
