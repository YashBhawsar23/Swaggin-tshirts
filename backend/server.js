import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import { validateEnv } from './config/env.js';
import { createApp } from './app.js';

dotenv.config();

validateEnv();
await connectDB();

const port = Number(process.env.PORT) || 5000;
const app = createApp();

const server = app.listen(port, '0.0.0.0', () =>
  console.log(
    `Swaggin Server running in ${process.env.NODE_ENV || 'development'} mode on 0.0.0.0:${port}`
  )
);

const gracefulShutdown = (signal) => {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
