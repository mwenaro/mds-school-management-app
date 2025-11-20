import Datastore from "nedb-promises";
import path from "path";

// Use loose typing for the in-memory DB handles (nedb-promises types vary).
const dbs: Record<string, any> = {};

export function initOfflineDB(dbName: string): any {
  if (dbs[dbName]) return dbs[dbName];

  const filename = process.env.NODE_ENV === "production" ? path.join(process.cwd(), "offline", `${dbName}.db`) : undefined;
  const db = Datastore.create({ filename, autoload: true });
  dbs[dbName] = db;
  return db;
}

export async function queueChange(collection: string, change: Record<string, unknown>): Promise<any> {
  const db = initOfflineDB(`pending_${collection}`);
  return db.insert({ ...change, _queuedAt: new Date().toISOString() });
}

export async function getPending(collection: string): Promise<any[]> {
  const db = initOfflineDB(`pending_${collection}`);
  return db.find({}).sort({ _queuedAt: 1 });
}

export async function clearPending(collection: string): Promise<any> {
  const db = initOfflineDB(`pending_${collection}`);
  return db.remove({}, { multi: true });
}

export async function syncWithServer(apiBaseUrl: string, collection: string): Promise<{ pushed: number }> {
  const pending = await getPending(collection);
  if (!pending || pending.length === 0) return { pushed: 0 };

  // naive push implementation: POST each pending to /api/{collection}
  let pushed = 0;
  for (const item of pending) {
    try {
      const res = await fetch(`${apiBaseUrl}/api/${collection}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      if (res.ok) {
        pushed++;
      }
    } catch (err) {
      // stop on first error to retry later
      break;
    }
  }

  if (pushed > 0) {
    await clearPending(collection);
  }

  return { pushed };
}
