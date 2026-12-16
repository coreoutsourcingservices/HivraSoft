const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { MongoClient, BSON } = require("mongodb");
const cloudinary = require("cloudinary").v2;
const dotenv = require("dotenv");

const backendDirectory = path.resolve(__dirname, "..");
const sourceCloud = "stj8sk92";
const sourceUrlPattern = /https?:\/\/res\.cloudinary\.com\/stj8sk92\/[^\s"'<>\\]+/g;

function rewriteUrl(original, assets, targetCloud) {
  const url = new URL(original);
  const parts = decodeURIComponent(url.pathname).split("/");
  const resourceType = parts[2];
  const deliveryType = parts[3];
  const remaining = parts.slice(4).join("/");
  const withoutExtension = remaining.replace(/\.[a-zA-Z0-9]+$/, "");
  const asset = assets.find(item => {
    const suffix = resourceType === "raw" ? remaining : withoutExtension;
    return item.resource_type === resourceType && item.type === deliveryType &&
      (suffix === item.public_id || suffix.endsWith(`/${item.public_id}`));
  });

  if (!asset) return null;

  const extension = resourceType === "raw" ? "" : remaining.slice(withoutExtension.length);
  const tail = asset.public_id + extension;
  const transformations = remaining.slice(0, -tail.length).replace(/v\d+\/$/, "");
  const canonicalPath = new URL(asset.secure_url).pathname.split("/").slice(5).join("/");
  const encodedTail = resourceType === "raw" ? canonicalPath : canonicalPath.replace(/\.[a-zA-Z0-9]+$/, "") + extension;
  url.pathname = `/${targetCloud}/${resourceType}/${deliveryType}/${transformations}v${asset.version}/${encodedTail}`;
  return url.toString();
}

function collectChanges(value, field, before, after, rewrite) {
  if (typeof value === "string") {
    const updated = value.replace(sourceUrlPattern, rewrite);
    if (updated !== value) {
      before[field] = value;
      after[field] = updated;
    }
    return;
  }

  if (!Array.isArray(value) && (!value || Object.getPrototypeOf(value) !== Object.prototype)) return;
  for (const [key, child] of Object.entries(value)) {
    if (key === "_id" || key.startsWith("$") || key.includes(".")) continue;
    collectChanges(child, field ? `${field}.${key}` : key, before, after, rewrite);
  }
}

async function listTargetAssets(config) {
  const assets = [];
  for (const resource_type of ["image", "video", "raw"]) {
    let next_cursor;
    do {
      const page = await cloudinary.api.resources({
        ...config, resource_type, max_results: 500, next_cursor,
      });
      assets.push(...page.resources);
      next_cursor = page.next_cursor;
    } while (next_cursor);
  }
  return assets.sort((first, second) => second.public_id.length - first.public_id.length);
}

async function clearHomepageCache(env) {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return;
  const endpoints = ["/banners/active", "/on-trend-picks", "/always-in-it", "/products/new-launches", "/products/active"];
  const response = await fetch(env.UPSTASH_REDIS_REST_URL.replace(/\/$/, ""), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["DEL", ...endpoints.map(endpoint => `hivrasoft:home:v1:${endpoint}`)]),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  if (!response.ok || result.error) throw new Error("URL migration completed, but homepage cache clearing failed.");
  console.log("Homepage cache cleared.");
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== "--apply")) throw new Error("Usage: node scripts/migrate-cloudinary-urls.cjs [--apply]");
  const apply = args.includes("--apply");
  const env = { ...dotenv.parse(fs.readFileSync(path.join(backendDirectory, ".env"))), ...process.env };
  const config = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  };
  if (!config.cloud_name || config.cloud_name === sourceCloud || !config.api_key || !config.api_secret) {
    throw new Error("Configure the new Cloudinary account in backend/.env first.");
  }
  if (!env.MONGODB_URI) throw new Error("MONGODB_URI is missing.");

  const assets = await listTargetAssets(config);
  const missing = new Map();
  const rewrite = original => {
    const updated = rewriteUrl(original, assets, config.cloud_name);
    if (updated) return updated;
    missing.set(original, (missing.get(original) || 0) + 1);
    return original;
  };

  const client = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 20000 });
  await client.connect();
  try {
    const db = client.db();
    const plan = [];
    const collections = await db.listCollections({ type: "collection" }).toArray();
    for (const collection of collections) {
      if (collection.name.startsWith("system.")) continue;
      for await (const document of db.collection(collection.name).find({})) {
        const before = {};
        const after = {};
        collectChanges(document, "", before, after, rewrite);
        if (Object.keys(after).length) plan.push({ collection: collection.name, id: document._id, before, after });
      }
    }

    const summary = {
      targetCloud: config.cloud_name,
      targetAssets: assets.length,
      documents: plan.length,
      fields: plan.reduce((total, item) => total + Object.keys(item.after).length, 0),
      unmatchedUrls: missing.size,
      collections: [...new Set(plan.map(item => item.collection))],
    };
    console.log(JSON.stringify(summary, null, 2));

    const backupDirectory = path.join(os.homedir(), ".hivrasoft", "cloudinary-url-backups");
    fs.mkdirSync(backupDirectory, { recursive: true, mode: 0o700 });
    const reportPath = path.join(backupDirectory, `preview-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify({ ...summary, missing: [...missing.keys()] }, null, 2), { mode: 0o600 });
    console.log(`Report: ${reportPath}`);

    if (!apply) {
      console.log("Preview complete. Run again with --apply to update the configured database.");
      return;
    }

    if (plan.length) {
      const backupPath = path.join(backupDirectory, `backup-${Date.now()}.json`);
      const descriptor = fs.openSync(backupPath, "wx", 0o600);
      try {
        fs.writeFileSync(descriptor, BSON.EJSON.stringify(plan));
        fs.fsyncSync(descriptor);
      } finally {
        fs.closeSync(descriptor);
      }
      console.log(`Backup: ${backupPath}`);

      for (const item of plan) {
        const result = await db.collection(item.collection).updateOne(
          { _id: item.id, ...item.before }, { $set: item.after },
        );
        if (result.matchedCount !== 1) throw new Error(`Concurrent update in ${item.collection}. Backup saved. Run preview again before retrying.`);
      }
    }

    // Clear again on a retry even when all database updates already succeeded.
    await clearHomepageCache(env);
    console.log("Cloudinary URL migration complete.");
    if (missing.size) console.log("Unmatched URLs are listed in the report and retain their original values.");
  } finally {
    await client.close();
  }
}

module.exports = { rewriteUrl, collectChanges };
if (require.main === module) {
  main().catch(error => {
    const message = String(error.message || "Migration failed").replace(/mongodb(?:\+srv)?:\/\/\S+/g, "[database connection]");
    console.error(message);
    process.exitCode = 1;
  });
}
