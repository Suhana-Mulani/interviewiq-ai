import { connectToDatabase, isDatabaseConnected } from "../config/db.js";
import { AppError } from "./errors.js";

export async function requireDatabase(_request, _response, next) {
  try {
    if (!process.env.MONGODB_URI) {
      throw new AppError(503, "MongoDB is not configured. Set MONGODB_URI in server/.env.", "DATABASE_UNAVAILABLE");
    }
    if (!isDatabaseConnected()) await connectToDatabase();
    return next();
  } catch (error) {
    return next(error);
  }
}
