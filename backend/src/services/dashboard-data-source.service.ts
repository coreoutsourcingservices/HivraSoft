import mongoose, { type Connection, type Model } from "mongoose";
import User from "../models/User.model";
import Product from "../models/Product.model";
import Category from "../models/Category.model";
import Banner from "../models/Banner.model";
import Order from "../models/Order.model";

let liveConnection: Connection | null = null;

/** Connects a dedicated read-only-by-use data source for the local dashboard only. */
export async function initializeLiveDashboardDataSource(): Promise<void> {
  if (process.env.NODE_ENV !== "development") return;
  const uri = process.env.LIVE_DASHBOARD_MONGODB_URI?.trim();
  if (!uri || !uri.startsWith("mongodb+srv://")) return;

  const connection = mongoose.createConnection(uri, {
    serverSelectionTimeoutMS: 8_000,
    connectTimeoutMS: 8_000,
    readPreference: "secondaryPreferred",
    readConcern: { level: "majority" },
  });
  try {
    await connection.asPromise();
    for (const model of [User, Product, Category, Banner, Order]) {
      if (!connection.models[model.modelName]) {
        connection.model(model.modelName, model.schema);
      }
    }
    liveConnection = connection;
    console.log("✅ Local admin dashboard connected to live data in read-only mode.");
  } catch (error) {
    await connection.close().catch(() => {});
    console.warn("⚠️ Live dashboard data is unavailable; keeping the local database active.", error instanceof Error ? error.message : "Connection failed");
  }
}

function connectionModel<T>(model: Model<T>): Model<T> {
  if (!liveConnection || liveConnection.readyState !== 1) return model;
  return liveConnection.models[model.modelName] as Model<T> || liveConnection.model<T>(model.modelName, model.schema);
}

export function getDashboardDataModels() {
  return {
    User: connectionModel(User),
    Product: connectionModel(Product),
    Category: connectionModel(Category),
    Banner: connectionModel(Banner),
    Order: connectionModel(Order),
    source: liveConnection?.readyState === 1 ? "live-read-only" : "local",
  };
}

export function getLiveDashboardCollection(name: string) {
  if (!liveConnection || liveConnection.readyState !== 1) return null;
  return liveConnection.db?.collection(name) || null;
}
