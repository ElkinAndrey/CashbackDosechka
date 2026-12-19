import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Cashback } from "@/types";

interface CashbackDB extends DBSchema {
  cashbacks: {
    key: string;
    value: Cashback;
  };
}

let dbPromise: Promise<IDBPDatabase<CashbackDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<CashbackDB>("cashback-dosechka", 1, {
      upgrade(db) {
        db.createObjectStore("cashbacks", { keyPath: "id" });
      },
    });
  }
  return dbPromise;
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
