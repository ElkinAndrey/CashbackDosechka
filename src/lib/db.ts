import { deleteDB, openDB, type DBSchema, type IDBPDatabase } from "idb";
import {
  SAMPLE_BANKS,
  SAMPLE_CASHBACKS,
  SAMPLE_CATEGORIES,
  type Cashback,
  type RefItem,
  type RefStore,
} from "@/types";

const DB_NAME = "cashback-dosechka";

/** Отметка о том, что экран первого запуска пройден. */
const ONBOARDED = "onboarded";

interface CashbackDB extends DBSchema {
  cashbacks: {
    key: string;
    value: Cashback;
  };
  banks: {
    key: string;
    value: RefItem;
  };
  categories: {
    key: string;
    value: RefItem;
  };
  flags: {
    key: typeof ONBOARDED;
    value: { key: typeof ONBOARDED; value: boolean };
  };
}

let dbPromise: Promise<IDBPDatabase<CashbackDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<CashbackDB>(DB_NAME, 3, {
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
        const flags = db.createObjectStore("flags", { keyPath: "key" });
        // В старых версиях экрана выбора не было, банки и категории заполнялись сами: такие базы уже настроены
        if (oldVersion > 0) {
          void flags.put({ key: ONBOARDED, value: true });
        }
      },
      // Иначе сброс или обновление базы в другой вкладке висит, пока эту вкладку не закроют
      blocking() {
        void dbPromise?.then((db) => {
          db.close();
        });
        dbPromise = null;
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

export async function loadRefs(store: RefStore): Promise<RefItem[]> {
  const db = await getDb();
  return db.getAll(store);
}

export async function saveRef(store: RefStore, item: RefItem): Promise<void> {
  const db = await getDb();
  await db.put(store, item);
}

export async function renameRef(store: RefStore, oldName: string, newName: string): Promise<void> {
  const db = await getDb();
  await db.put(store, { ...(await db.get(store, oldName)), name: newName });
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

export async function isOnboarded(): Promise<boolean> {
  const db = await getDb();
  return (await db.get("flags", ONBOARDED))?.value === true;
}

/** Завершает первый запуск: запоминает выбор и по желанию заполняет данные для примера. */
export async function completeOnboarding(withSample: boolean): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["banks", "categories", "cashbacks", "flags"], "readwrite");
  if (withSample) {
    const banks = tx.objectStore("banks");
    const categories = tx.objectStore("categories");
    const cashbacks = tx.objectStore("cashbacks");
    await Promise.all([
      ...SAMPLE_BANKS.map((name) => banks.put({ name })),
      ...SAMPLE_CATEGORIES.map((name) => categories.put({ name })),
      ...SAMPLE_CASHBACKS.map((cashback) =>
        cashbacks.put({ ...cashback, id: crypto.randomUUID() }),
      ),
    ]);
  }
  await tx.objectStore("flags").put({ key: ONBOARDED, value: true });
  await tx.done;
}

/** Удаляет базу целиком: следующее обращение создаёт её заново, и снова показывается экран первого запуска. */
export async function resetDatabase(): Promise<void> {
  (await dbPromise)?.close();
  dbPromise = null;
  await deleteDB(DB_NAME);
}
