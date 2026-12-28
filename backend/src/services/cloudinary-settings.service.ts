import { createHash, createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { getLiveDashboardCollection } from "./dashboard-data-source.service";

export type CloudinaryCredentials = { cloudName: string; apiKey: string; apiSecret: string };
const COLLECTION = "adminintegrations";
const DOC_ID = "cloudinary";
const encryptionKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required to protect integration credentials.");
  return createHash("sha256").update(secret).digest();
};
function encrypt(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return `${iv.toString("hex")}:${cipher.getAuthTag().toString("hex")}:${encrypted.toString("hex")}`;
}
function decrypt(value: string, secret = process.env.JWT_SECRET) {
  const [iv, tag, encrypted] = value.split(":");
  if (!secret) throw new Error("JWT_SECRET is required to decrypt integration credentials.");
  const key = createHash("sha256").update(secret).digest();
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "hex"));
  decipher.setAuthTag(Buffer.from(tag, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "hex")), decipher.final()]).toString("utf8");
}
const dbCollection = () => {
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database is not connected.");
  return db.collection(COLLECTION);
};
export function currentCloudinaryCredentials() {
  return {
    cloudName: activeCredentials?.cloudName || "",
    apiKey: activeCredentials?.apiKey || "",
    apiSecret: activeCredentials?.apiSecret || "",
  };
}
let activeCredentials: CloudinaryCredentials | null = null;
let previousCloudNames: string[] = [];
let deliveryRevision = "";

export function currentCloudinaryDelivery() {
  return { cloudName: activeCredentials?.cloudName || "", previousCloudNames, revision: deliveryRevision };
}
export async function initializeCloudinarySettings() {
  let doc = await dbCollection().findOne({ _id: DOC_ID as any });
  let decryptionSecret = process.env.JWT_SECRET;
  if (!doc && process.env.NODE_ENV === "development") {
    const liveCollection = getLiveDashboardCollection(COLLECTION);
    if (liveCollection) {
      doc = await liveCollection.findOne({ _id: DOC_ID as any });
      decryptionSecret = process.env.LIVE_DASHBOARD_JWT_SECRET || decryptionSecret;
    }
  }
  if (doc?.encryptedSecret) {
    try {
      activeCredentials = { cloudName: String(doc.cloudName), apiKey: String(doc.apiKey), apiSecret: decrypt(String(doc.encryptedSecret), decryptionSecret) };
      previousCloudNames = Array.isArray(doc.previousCloudNames) ? doc.previousCloudNames.filter((name: unknown) => typeof name === "string") : [];
      deliveryRevision = String(doc.updatedAt?.getTime() || activeCredentials.cloudName);
      cloudinary.config({ cloud_name: activeCredentials.cloudName, api_key: activeCredentials.apiKey, api_secret: activeCredentials.apiSecret, secure: true });
      console.log(`Cloudinary image uploads configured for cloud: ${activeCredentials.cloudName}`);
    } catch {
      console.error("Saved Cloudinary settings could not be decrypted; check the backend JWT_SECRET.");
    }
    return;
  }
  // Never fall back to frontend or Cloudinary ENV values.
  activeCredentials = null;
}
export async function saveCloudinarySettings(input: Partial<CloudinaryCredentials>) {
  const previous = currentCloudinaryCredentials();
  const next = {
    cloudName: String(input.cloudName ?? previous.cloudName).trim(),
    apiKey: String(input.apiKey ?? previous.apiKey).trim(),
    apiSecret: String(input.apiSecret ?? previous.apiSecret).trim(),
  };
  if (!next.cloudName || !next.apiKey || !next.apiSecret) throw new Error("Cloud name, API key and API secret are required.");
  if (!/^[a-z0-9_-]+$/i.test(next.cloudName)) throw new Error("Invalid Cloudinary cloud name.");
  try {
    await cloudinary.api.ping({ cloud_name: next.cloudName, api_key: next.apiKey, api_secret: next.apiSecret });
  } catch {
    throw new Error("Cloudinary could not verify these credentials. Check the cloud name, API key and API secret.");
  }
  const updatedAt = new Date();
  const clouds = previous.cloudName ? [previous.cloudName, next.cloudName] : [next.cloudName];
  const saved = await dbCollection().findOneAndUpdate(
    { _id: DOC_ID as any },
    {
      $set: { cloudName: next.cloudName, apiKey: next.apiKey, encryptedSecret: encrypt(next.apiSecret), updatedAt },
      $addToSet: { previousCloudNames: { $each: clouds } },
    },
    { upsert: true, returnDocument: "after" },
  );
  previousCloudNames = saved?.previousCloudNames ?? clouds;
  deliveryRevision = String(updatedAt.getTime());
  activeCredentials = next;
  return { cloudName: next.cloudName, apiKey: next.apiKey, secretConfigured: true };
}
