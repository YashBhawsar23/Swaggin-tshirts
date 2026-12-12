import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import categories from './data/categories.js';
import products from './data/products.js';
import User from './models/userModel.js';
import Category from './models/categoryModel.js';
import Product from './models/productModel.js';

dotenv.config();

/**
 * Non-destructive production-safe database seed script (`npm run data:seed`).
 * - Never deletes existing Orders, Users, Categories, Reviews, or Products.
 * - Creates default category if missing.
 * - Inserts missing products by slug without overwriting existing inventory or prices.
 * - Creates initial admin user ONLY if ADMIN_EMAIL & ADMIN_PASSWORD (>= 12 chars)
 *   are supplied and no user exists with that email yet.
 */
async function seedSafe() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required to run data:seed');
  }

  await connectDB();

  // 1. Ensure primary category exists
  const categorySeed = categories[0];
  let categoryDoc = await Category.findOne({ slug: categorySeed.slug });
  if (!categoryDoc) {
    categoryDoc = await Category.create(categorySeed);
    console.log(`Created category: ${categoryDoc.slug}`);
  } else {
    console.log(`Category already exists: ${categoryDoc.slug}`);
  }

  // 2. Ensure admin owner exists when ADMIN_EMAIL / ADMIN_PASSWORD are provided
  let ownerUser = await User.findOne({ isAdmin: true }).select('_id email');
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    if (adminPassword.length < 12) {
      throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
    }
    const existingAdmin = await User.findOne({ email: adminEmail }).select('_id');
    if (!existingAdmin) {
      ownerUser = await User.create({
        name: process.env.ADMIN_NAME?.trim() || 'Swaggin Admin',
        email: adminEmail,
        password: adminPassword,
        isAdmin: true,
      });
      console.log(`Created admin account: ${adminEmail}`);
    } else {
      ownerUser = existingAdmin;
      console.log(`Admin account already present: ${adminEmail}`);
    }
  } else if (!ownerUser) {
    throw new Error(
      'No admin user found in database. Set ADMIN_EMAIL and ADMIN_PASSWORD (>= 12 chars) when running initial data:seed.'
    );
  }

  // 3. Upsert missing Drop 001 products without altering existing live stock/orders/reviews
  let insertedCount = 0;
  let skippedCount = 0;

  for (const item of products) {
    const exists = await Product.exists({ slug: item.slug });
    if (exists) {
      skippedCount += 1;
      continue;
    }

    await Product.create({
      ...item,
      user: ownerUser._id,
      category: categoryDoc._id,
      reviews: [],
      rating: 0,
      numReviews: 0,
    });
    insertedCount += 1;
    console.log(`Inserted product: ${item.name} (${item.slug})`);
  }

  console.log(
    `Safe seed complete: ${insertedCount} product(s) inserted, ${skippedCount} existing product(s) preserved.`
  );
  await mongoose.connection.close();
}

seedSafe()
  .then(() => process.exit(0))
  .catch(async (err) => {
    console.error(`Safe seed failed: ${err.message}`);
    try {
      await mongoose.connection.close();
    } catch {
      // ignore close error
    }
    process.exit(1);
  });
