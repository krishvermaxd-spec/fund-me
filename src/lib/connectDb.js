import mongoose from "mongoose";

export default async function connectDb() {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/fundme"
  );
}