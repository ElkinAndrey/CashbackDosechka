import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { DEFAULT_BANKS, DEFAULT_CATEGORIES, type Cashback, type RefStore } from "@/types";

interface CashbackDB extends DBSchema {
  cashbacks: {
    key: string;
    value: Cashback;
  };
  banks: {
    key: string;
    value: { name: string };
  };
  categories: {
    key: string;
    value: { name: string };
  };
}

let dbPromise: Promise<IDBPDatabase<CashbackDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<CashbackDB>("cashback-dosechka", 2, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore("cashbacks", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("banks")) {
          db.createObjectStore("banks", { keyPath: "name" });
        }
        if (!db.objectStoreNames.contains("categories")) {
          db.createObjectStore("categories", { keyPath: "name" });
        }
      },
    });
  }
  return dbPromise;
}

let seedPromise: Promise<void> | null = null;

function seedOnce() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const db = await getDb();
      for (const store of ["banks", "categories"] as const) {
        if ((await db.count(store)) === 0) {
          const defaults = store === "banks" ? DEFAULT_BANKS : DEFAULT_CATEGORIES;
          const tx = db.transaction(store, "readwrite");
          await Promise.all([...defaults.map((name) => tx.store.put({ name })), tx.done]);
        }
      }
    })();
  }
  return seedPromise;
}

export async function loadCashbacks(): Promise<Cashback[]> {
  const db = await getDb();
  return db.getAll("cashbacks");
}

export async function saveCashback(cashback: Cashback): Promise<void> {
  const db = await getDb();
  await db.put("cashbacks", cashback);
}

export async function removeCashback(id: string): Promise<void> {
  const db = await getDb();
  await db.delete("cashbacks", id);
}

export async function loadNames(store: RefStore): Promise<string[]> {
  await seedOnce();
  const db = await getDb();
  const rows = await db.getAll(store);
  return rows.map((row) => row.name);
}

export async function saveRef(store: RefStore, name: string): Promise<void> {
  const db = await getDb();
  await db.put(store, { name });
}

export async function renameRef(store: RefStore, oldName: string, newName: string): Promise<void> {
  const db = await getDb();
  await db.put(store, { name: newName });
  await db.delete(store, oldName);
  const field = store === "banks" ? "bank" : "category";
  for (const item of await db.getAll("cashbacks")) {
    if (item[field] === oldName) {
      await db.put("cashbacks", { ...item, [field]: newName });
    }
  }
}

export async function removeRef(store: RefStore, name: string): Promise<void> {
  const db = await getDb();
  await db.delete(store, name);
}
