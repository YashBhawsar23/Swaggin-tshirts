import dotenv from 'dotenv';
import colors from 'colors';
import { buildSeedUsers } from './data/users.js';
import categories from './data/categories.js';
import products from './data/products.js';
import User from './models/userModel.js';
import Category from './models/categoryModel.js';
import Product from './models/productModel.js';
import Order from './models/orderModel.js';
import connectDB from './config/db.js';

dotenv.config();

if (process.env.NODE_ENV === 'production') {
  console.error(
    'Refusing to run destructive database seeder in production mode. Use "npm run data:seed" for safe non-destructive seeding.'
      .red.bold
  );
  process.exit(1);
}

await connectDB();

const importData = async () => {
  try {
    const seedUsers = buildSeedUsers();

    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany(seedUsers);
    const adminUser = createdUsers[0]._id;

    const createdCategories = await Category.insertMany(categories);
    const oversizedTeeCategory = createdCategories[0]._id;

    const sampleProducts = products.map((product) => ({
      ...product,
      user: adminUser,
      category: oversizedTeeCategory,
      reviews: [],
      rating: 0,
      numReviews: 0,
    }));

    await Product.insertMany(sampleProducts);

    console.log(
      `Swaggin Data Imported! (${createdCategories.length} category, ${sampleProducts.length} oversized tees, ${createdUsers.length} users)`
        .green.inverse
    );
    process.exit(0);
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await User.deleteMany();

    console.log('Swaggin Data Destroyed!'.red.inverse);
    process.exit(0);
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
