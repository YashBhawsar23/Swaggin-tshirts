import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { validateEnv } from './config/env.js';
import { createApp } from './app.js';

dotenv.config();

validateEnv();
await connectDB();

const port = process.env.PORT || 5000;
const app = createApp();

app.listen(port, () =>
  console.log(
    `Swaggin Server running in ${process.env.NODE_ENV} mode on port ${port}`
  )
);
