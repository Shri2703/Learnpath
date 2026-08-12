import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.mongodbUri);
  // eslint-disable-next-line no-console
  console.log(`[mongo] connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
