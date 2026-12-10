import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

export const connectMongo = () => mongoose.connect(process.env.MONGO_URI);

export const disconnectMongo = () => mongoose.disconnect();

export default mongoose;
